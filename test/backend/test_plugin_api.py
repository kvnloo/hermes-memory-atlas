"""Backend tests: plugin_api.py against a temp HERMES_HOME seeded through the public SessionDB.

    <hermes python> -m pytest test/backend -q        (or: <hermes python> test/backend/test_plugin_api.py)
"""
from __future__ import annotations

import hashlib
import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
_STATE: dict = {}


def _digest(home: Path) -> str:
    h = hashlib.sha256()
    for p in sorted(home.rglob("*")):
        if p.is_file() and not p.name.endswith(("-wal", "-shm")):
            h.update(p.relative_to(home).as_posix().encode())
            h.update(p.read_bytes())
    return h.hexdigest()


def api():
    """Seed once per process, import the plugin backend against that home."""
    if _STATE:
        return _STATE["mod"]
    home = Path(tempfile.mkdtemp(prefix="matlas-home-"))
    os.environ["HERMES_HOME"] = str(home)
    out = subprocess.run([sys.executable, str(ROOT / "scripts" / "seed_home.py"), "--home", str(home), "--sessions", "300"],
                         capture_output=True, text=True, env={**os.environ, "HERMES_HOME": str(home)})
    assert out.returncode == 0, out.stderr[-2000:]
    _STATE["seed"] = json.loads(out.stdout.strip().splitlines()[-1])
    import sqlite3
    con = sqlite3.connect(home / "state.db")
    con.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    con.close()
    spec = importlib.util.spec_from_file_location("memory_atlas_plugin_api", ROOT / "dashboard" / "plugin_api.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    _STATE.update(mod=mod, home=home, before=_digest(home))
    return mod


def test_routes_are_get_only_and_named():
    m = api()
    routes = {r.path: r.methods for r in m.router.routes}
    assert set(routes) == {"/status", "/graph", "/node", "/sessions", "/tools", "/traces"}
    assert all(methods == {"GET"} for methods in routes.values())


def test_status_counts_the_store():
    s = api()._status()
    assert s["ok"] and s["hasStore"] and s["sessions"] == 300 and s["hasSkills"] and s["hasMemories"]


def test_graph_has_skills_and_memories_with_descriptions():
    g = api()._graph()
    kinds = [n["kind"] for n in g["nodes"]]
    assert g["source"] in ("core", "scan")
    assert kinds.count("skill") >= 100 and kinds.count("memory") >= 30
    skill = next(n for n in g["nodes"] if n["kind"] == "skill")
    assert skill["description"].startswith("Use when") and skill.get("createdAt")


def test_node_returns_skill_text_and_memory_text_and_404s():
    m = api()
    g = m._graph()
    skill = next(n for n in g["nodes"] if n["kind"] == "skill")
    mem = next(n for n in g["nodes"] if n["kind"] == "memory")
    assert "# " + skill["id"] in m._node(skill["id"])["content"]
    assert m._node(mem["id"])["content"]
    for bad in ("no-such-skill", "../../etc/passwd", "memory:memory:99999"):
        try:
            m._node(bad)
            raise AssertionError("expected 404 for " + bad)
        except m.HTTPException as e:
            assert e.status_code == 404


def test_sessions_window_filters_and_bounds():
    m = api()
    everything = m._sessions(0, "subagent,cron,hidden", 5000, 0)
    assert everything["total"] == 300 and len(everything["sessions"]) == 300
    default = m._sessions(0, "", 5000, 0)
    assert 0 < default["total"] < 300
    assert all(s["source"] not in ("cron", "subagent") and not s["hidden"] for s in default["sessions"])
    week = m._sessions(7, "subagent,cron,hidden", 5000, 0)
    assert 0 < week["total"] < 300 and all(s["started"] >= time.time() - 7 * 86400 - 5 for s in week["sessions"])
    page = m._sessions(0, "subagent,cron,hidden", 25, 25)
    assert len(page["sessions"]) == 25 and page["sessions"][0]["id"] == everything["sessions"][25]["id"]
    s = everything["sessions"][0]
    assert {"id", "title", "source", "model", "started", "messages", "toolCalls", "tokensIn", "tokensOut", "cost", "tools"} <= set(s)
    starts = [x["started"] for x in everything["sessions"]]
    assert starts == sorted(starts, reverse=True)


def test_route_parameters_are_clamped():
    m = api()
    assert m._clamp(10**9, 1, m.MAX_SESSIONS, 1000) == m.MAX_SESSIONS
    assert m._clamp("x", 1, 10, 5) == 5 and m._clamp(-4, 1, 10, 5) == 1


def test_tools_aggregate_with_outcomes_and_private_args_by_default():
    m = api()
    seed = _STATE["seed"]
    t = m._tools(0, "subagent,cron,hidden", 2000, False, 8)
    assert t["sessionsScanned"] == 300 and not t["rowsScanned"] > m.MAX_SCAN_ROWS
    assert sum(x["calls"] for x in t["tools"]) == seed["toolCalls"]
    top = t["tools"][0]
    assert top["toolset"] and top["sessions"] > 0 and top["last"] and len(top["recent"]) <= 8
    assert sum(x["errors"] for x in t["tools"]) > 0 and sum(x["refused"] for x in t["tools"]) > 0
    assert all("text" not in r["args"] for x in t["tools"] for r in x["recent"])
    assert any(r["args"]["keys"] for x in t["tools"] for r in x["recent"])
    withp = m._tools(0, "subagent,cron,hidden", 2000, True, 8)
    assert any("text" in r["args"] and len(r["args"]["text"]) <= m.ARG_CHARS for x in withp["tools"] for r in x["recent"])
    capped = m._tools(0, "subagent,cron,hidden", 10, False, 8)
    assert capped["sessionsScanned"] == 10 and capped["truncated"]


def test_traces_are_ordered_turns_without_text_by_default():
    m = api()
    t = m._traces("", 12, 0, "subagent,cron,hidden", False, 400)
    assert 0 < len(t["sessions"]) <= 12 and t["events"] <= m.MAX_TRACE_EVENTS
    s = next(x for x in t["sessions"] if any(e["kind"] == "call" for e in x["events"]))
    kinds = [e["kind"] for e in s["events"]]
    assert kinds[0] == "user" and {"user", "assistant", "call", "result"} >= set(kinds)
    assert [e["turn"] for e in s["events"]] == sorted(e["turn"] for e in s["events"])
    assert all("preview" not in e and "text" not in e.get("args", {}) for x in t["sessions"] for e in x["events"])
    call = next(e for e in s["events"] if e["kind"] == "call")
    result = next(e for e in s["events"] if e["kind"] == "result" and e["call"] == call["call"])
    assert result["name"] == call["name"] and result["outcome"] in ("ok", "error", "refused")
    one = m._traces(s["id"], 12, 0, "", True, 400)
    assert len(one["sessions"]) == 1 and any(len(e.get("preview", "")) > 0 for e in one["sessions"][0]["events"])
    assert all(len(e.get("preview", "")) <= m.PREVIEW_CHARS for e in one["sessions"][0]["events"])
    short = m._traces(s["id"], 12, 0, "", False, 10)
    assert len(short["sessions"][0]["events"]) <= 10
    try:
        m._traces("no-such-session", 12, 0, "", False, 400)
        raise AssertionError("expected 404")
    except m.HTTPException as e:
        assert e.status_code == 404


def test_store_is_opened_read_only():
    m = api()
    con = m._connect()
    try:
        con.execute("UPDATE sessions SET title = 'x'")
        raise AssertionError("write went through")
    except Exception as e:
        assert "readonly" in str(e).lower() or "read-only" in str(e).lower() or "query_only" in str(e).lower(), e
    finally:
        con.close()


def test_missing_store_is_an_empty_answer_not_an_error():
    m = api()
    old, empty = os.environ["HERMES_HOME"], tempfile.mkdtemp(prefix="matlas-empty-")
    os.environ["HERMES_HOME"] = empty
    try:
        assert m._status()["hasStore"] is False
        assert m._sessions(30, "", 10, 0)["sessions"] == [] and m._tools(30, "", 10, False, 8)["tools"] == []
        assert m._traces("", 5, 30, "", False, 50)["sessions"] == [] and m._graph()["nodes"] == []
    finally:
        os.environ["HERMES_HOME"] = old


def test_fast_enough_on_the_seed():
    m = api()
    t0 = time.time()
    m._sessions(0, "subagent,cron,hidden", 5000, 0); m._tools(0, "subagent,cron,hidden", 2000, False, 8); m._traces("", 40, 0, "subagent,cron,hidden", False, 400)
    assert time.time() - t0 < 5


def test_zz_home_is_unchanged_after_every_route():
    api()
    assert _digest(_STATE["home"]) == _STATE["before"]


if __name__ == "__main__":
    fails = 0
    for name, fn in sorted((k, v) for k, v in globals().items() if k.startswith("test_") and callable(v)):
        try:
            fn(); print("ok  ", name)
        except Exception as e:  # noqa: BLE001
            fails += 1; print("FAIL", name, repr(e)[:400])
    print(f"{'FAILED' if fails else 'passed'}: {fails} failures")
    sys.exit(1 if fails else 0)
