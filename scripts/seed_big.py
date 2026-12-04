"""Seed a LARGE disposable HERMES_HOME for load measurements (PERF.md): tens of thousands of sessions, ~1M messages.

    <hermes python> scripts/seed_big.py --home /path/to/big-home --sessions 50000 --per 20

The schema comes from the public hermes_state.SessionDB (so it is whatever this Hermes creates, indexes and
triggers included); the rows are then written in bulk with plain sqlite3, because a million append_message
calls take hours. Skills and memories come from seed_home.py. Everything is invented; no real data is read.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import random
import sqlite3
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--home", required=True)
    ap.add_argument("--sessions", type=int, default=50_000)
    ap.add_argument("--per", type=int, default=20, help="messages per session (average)")
    ap.add_argument("--skills", type=int, default=250)
    ap.add_argument("--seed", type=int, default=11)
    a = ap.parse_args()
    home = Path(a.home)
    if (home / "state.db").exists():
        raise SystemExit(f"{home} already has a state.db; seed only an empty, disposable home")
    home.mkdir(parents=True, exist_ok=True)
    os.environ["HERMES_HOME"] = str(home)
    spec = importlib.util.spec_from_file_location("seed_home", HERE / "seed_home.py")
    small = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(small)
    rng = random.Random(a.seed)
    skills = small.seed_skills(home, rng, a.skills)
    small.seed_memories(home, rng, 120, skills)

    from hermes_state import SessionDB  # public plugin API: creates the schema
    db = SessionDB(db_path=home / "state.db")
    db.create_session("schema-probe", "cli", model="probe")
    db.close()

    con = sqlite3.connect(home / "state.db")
    con.execute("PRAGMA journal_mode = OFF")
    con.execute("PRAGMA synchronous = OFF")
    con.execute("PRAGMA cache_size = -400000")
    con.execute("DELETE FROM sessions WHERE id = 'schema-probe'")
    # The store's full-text triggers skip rows between these two marks (its own rebuild protocol): the map never
    # reads the full-text tables, and indexing a million synthetic rows would only slow the seeding.
    if con.execute("SELECT 1 FROM sqlite_master WHERE name = 'state_meta'").fetchone():
        con.execute("INSERT OR REPLACE INTO state_meta(key, value) VALUES ('fts_rebuild_high_water', '9000000000000')")
        con.execute("INSERT OR REPLACE INTO state_meta(key, value) VALUES ('fts_rebuild_progress', '-1')")
    scols = {r[1] for r in con.execute("PRAGMA table_info(sessions)")}
    mcols = {r[1] for r in con.execute("PRAGMA table_info(messages)")}
    s_fields = [c for c in ("id", "source", "model", "started_at", "ended_at", "title", "message_count", "tool_call_count", "input_tokens", "output_tokens",
                            "estimated_cost_usd", "parent_session_id", "hidden", "last_activity_at", "tool_names") if c in scols]
    m_fields = [c for c in ("session_id", "role", "content", "tool_call_id", "tool_calls", "tool_name", "timestamp", "token_count", "message_uid", "display_order") if c in mcols]
    s_sql = f"INSERT INTO sessions ({', '.join(s_fields)}) VALUES ({', '.join('?' * len(s_fields))})"
    m_sql = f"INSERT INTO messages ({', '.join(m_fields)}) VALUES ({', '.join('?' * len(m_fields))})"
    sources, weights = [s for s, _ in small.SOURCES], [w for _, w in small.SOURCES]
    tools = small.TOOLS + [f"mcp_srv{i}_op{j}" for i in range(6) for j in range(8)]
    filler = " ".join(small.TOPICS)
    now, t0 = time.time(), time.time()
    srows, mrows, total, uid = [], [], 0, 0

    def flush() -> None:
        con.executemany(s_sql, srows)
        con.executemany(m_sql, mrows)
        con.commit()
        srows.clear()
        mrows.clear()

    for i in range(a.sessions):
        sid, source = f"big-{i:06d}", rng.choices(sources, weights)[0]
        started = now - rng.uniform(0.01, 720) * 86400
        t, n_tools, used, target, n = started, 0, set(), max(2, int(rng.gauss(a.per, a.per / 3))), 0

        def add(role, content, call_id=None, calls=None, tool=None, tokens=None):
            nonlocal uid, n
            uid += 1
            n += 1
            row = {"session_id": sid, "role": role, "content": content, "tool_call_id": call_id, "tool_calls": calls, "tool_name": tool,
                   "timestamp": t, "token_count": tokens, "message_uid": f"u{uid:012x}", "display_order": uid}
            mrows.append([row[c] for c in m_fields])

        while n < target:
            t += rng.uniform(5, 90)
            add("user", f"{rng.choice(small.TOPICS)} (synthetic request {i})")
            for _ in range(rng.randint(0, 6)):
                tool, cid = rng.choice(tools), f"call_{i}_{n}"
                used.add(tool)
                t += rng.uniform(1, 20)
                add("assistant", "", calls=json.dumps([{"id": cid, "type": "function", "function": {"name": tool, "arguments": json.dumps({"query": rng.choice(small.TOPICS).lower(), "n": n})}}]))
                t += rng.uniform(0.2, 30)
                roll = rng.random()
                body = {"error": "synthetic failure: file not found"} if roll < 0.08 else {"success": False, "error": "blocked: approval required"} if roll < 0.1 \
                    else {"success": True, "output": (filler * rng.choice([1, 1, 2, 4, 12, 40]))[: rng.randint(200, 24_000)]}
                add("tool", json.dumps(body), call_id=cid, tool=tool)
                n_tools += 1
            t += rng.uniform(2, 40)
            add("assistant", f"Done: {rng.choice(small.TOPICS).lower()} (synthetic reply). " + filler[: rng.randint(0, 600)], tokens=rng.randint(40, 900))
        srow = {"id": sid, "source": source, "model": rng.choice(small.MODELS), "started_at": started, "ended_at": t, "title": f"{rng.choice(small.TOPICS)} #{i}",
                "message_count": n, "tool_call_count": n_tools, "input_tokens": rng.randint(2_000, 400_000), "output_tokens": rng.randint(200, 20_000),
                "estimated_cost_usd": round(rng.uniform(0.001, 2.5), 4) if rng.random() < 0.8 else None,
                "parent_session_id": f"big-{rng.randrange(i):06d}" if source == "subagent" and i else None, "hidden": 1 if rng.random() < 0.04 else 0,
                "last_activity_at": t, "tool_names": json.dumps(sorted(used)[:8])}
        srows.append([srow[c] for c in s_fields])
        total += n
        if len(mrows) >= 40_000:
            flush()
    flush()
    con.execute("PRAGMA optimize")
    con.close()
    size = (home / "state.db").stat().st_size
    print(json.dumps({"home": str(home), "sessions": a.sessions, "messages": total, "db_mb": round(size / 1e6), "seconds": round(time.time() - t0)}))


if __name__ == "__main__":
    main()
