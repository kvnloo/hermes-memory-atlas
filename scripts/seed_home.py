"""Seed a disposable HERMES_HOME with synthetic data: skills, memories, sessions, tool calls.

Run with a Hermes python (the session store is created through the public hermes_state.SessionDB):

    HERMES_HOME=/tmp/atlas-home <hermes python> scripts/seed_home.py --sessions 300

Everything is invented from the word lists below and a fixed seed; no real data is read.
"""
from __future__ import annotations

import argparse
import json
import os
import random
import sqlite3
import time
from pathlib import Path

AREAS = {
    "software-development": ["code-review", "test-runner", "git-rebase", "refactor-pass", "bug-triage", "release-notes", "lint-fix", "type-check"],
    "research": ["paper-digest", "source-check", "survey-notes", "benchmark-read", "citation-trace", "dataset-scan"],
    "creative": ["image-prompt", "video-storyboard", "music-sketch", "design-critique", "svg-icon", "color-palette"],
    "devops": ["backup-verify", "disk-cleanup", "service-restart", "ssh-run", "deploy-static", "cron-audit"],
    "productivity": ["email-triage", "calendar-plan", "meeting-notes", "docs-outline", "pdf-extract", "inbox-zero"],
    "autonomous-ai-agents": ["agent-handoff", "model-routing", "subagent-brief", "prompt-check", "memory-recall", "skill-audit"],
    "principles": ["think-first", "decide-small", "plan-then-act", "explain-plainly", "reason-aloud"],
}
VARIANTS = ["", "-fast", "-deep", "-v2", "-lite", "-strict"]
TOOLS = ["terminal", "read_file", "write_file", "patch", "search_files", "web_search", "web_extract", "browser_navigate", "browser_click",
         "browser_snapshot", "execute_code", "skill_view", "skills_list", "memory", "todo", "delegate_task", "vision_analyze", "image_generate",
         "mcp_notes_search", "mcp_notes_create", "clarify", "session_search"]
SOURCES = [("cli", 0.34), ("desktop", 0.3), ("telegram", 0.14), ("discord", 0.06), ("cron", 0.08), ("subagent", 0.08)]
MODELS = ["sonnet-large", "sonnet-large", "opus-max", "haiku-mini", "open-model-70b", "gpt-general"]
TOPICS = ["Fix the flaky upload test", "Summarise three papers on caching", "Draft the release notes", "Plan next week's tasks", "Refactor the parser module",
          "Find why the build is slow", "Storyboard a product demo", "Tidy the docs folder", "Compare two JSON libraries", "Write a CSV importer",
          "Review the open pull request", "Sketch a landing page", "Check the nightly backup", "Explain the retry logic", "Trim the dependency list"]
MEMORIES = ["Prefers short answers with the result first", "Project notes live in the docs folder", "Run tests before every commit", "Use the staging server for demos",
            "Weekly review happens on Friday", "Dark theme everywhere", "Tabs are two spaces wide", "The parser module owns all date handling",
            "Ask before deleting files", "Benchmarks belong in the bench folder"]


def seed_skills(home: Path, rng: random.Random, n: int) -> list[str]:
    names, root, now = [], home / "skills", time.time()
    pool = [(cat, base + var) for cat, bases in AREAS.items() for base in bases for var in VARIANTS]
    rng.shuffle(pool)
    usage = {}
    for cat, name in pool[:n]:
        d = root / cat / name
        d.mkdir(parents=True, exist_ok=True)
        words = name.replace("-", " ")
        (d / "SKILL.md").write_text(f"---\nname: {name}\ndescription: Use when you need {words}. Synthetic demo skill.\n---\n\n# {name}\n\n"
                                    f"1. Understand the request about {words}.\n2. Do the work in small steps.\n3. Verify and report.\n", encoding="utf-8")
        born = now - rng.uniform(1, 160) * 86400
        last = min(now, born + rng.uniform(0, 120) * 86400)
        os.utime(d / "SKILL.md", (last, last))
        uses = rng.choice([0, 0, 1, 2, 3, 5, 8, 13, 21, 40])
        usage[name] = {"created_at": born, "last_used_at": last if uses else None, "use_count": uses, "created_by": rng.choice(["agent", "agent", "learn", None]), "state": "active", "pinned": rng.random() < 0.05}
        names.append(name)
    (root / ".usage.json").write_text(json.dumps(usage), encoding="utf-8")
    return names


def seed_memories(home: Path, rng: random.Random, n: int, skills: list[str]) -> None:
    d = home / "memories"
    d.mkdir(parents=True, exist_ok=True)
    entries = [f"{rng.choice(MEMORIES)} ({rng.choice(skills) if skills else 'general'} #{i})" for i in range(n)]
    cut = max(1, int(n * 0.7))
    (d / "MEMORY.md").write_text("\n§\n".join(entries[:cut]) + "\n", encoding="utf-8")
    (d / "USER.md").write_text("\n§\n".join(entries[cut:]) + "\n", encoding="utf-8")


def seed_sessions(home: Path, rng: random.Random, n: int) -> dict[str, int]:
    from hermes_state import SessionDB  # public plugin API

    db = SessionDB(db_path=home / "state.db")
    now, meta, messages, calls = time.time(), [], 0, 0
    try:
        for i in range(n):
            source = rng.choices([s for s, _ in SOURCES], [w for _, w in SOURCES])[0]
            sid, model = f"synth-{i:04d}", rng.choice(MODELS)
            started = now - rng.uniform(0.01, 120) * 86400
            db.create_session(sid, source, model=model)
            t, turns, tool_n = started, rng.randint(1, 6), 0
            for _ in range(turns):
                t += rng.uniform(5, 90)
                db.append_message(sid, "user", f"{rng.choice(TOPICS)} (synthetic request {i})", timestamp=t)
                messages += 1
                for _ in range(rng.randint(0, 5)):
                    tool, cid = rng.choice(TOOLS), f"call_{i}_{messages}"
                    t += rng.uniform(1, 20)
                    args = {"path": f"src/module_{rng.randint(1, 9)}.py"} if "file" in tool or tool == "patch" else {"query": rng.choice(TOPICS).lower()}
                    db.append_message(sid, "assistant", "", tool_calls=[{"id": cid, "type": "function", "function": {"name": tool, "arguments": json.dumps(args)}}], timestamp=t)
                    t += rng.uniform(0.2, 30)
                    roll = rng.random()
                    body = {"error": "synthetic failure: file not found"} if roll < 0.08 else {"success": False, "error": "blocked: approval required"} if roll < 0.1 else {"success": True, "output": f"synthetic result {messages}"}
                    db.append_message(sid, "tool", json.dumps(body), tool_name=tool, tool_call_id=cid, timestamp=t)
                    messages += 2
                    tool_n += 1
                t += rng.uniform(2, 40)
                db.append_message(sid, "assistant", f"Done: {rng.choice(TOPICS).lower()} (synthetic reply).", timestamp=t, token_count=rng.randint(40, 900))
                messages += 1
            calls += tool_n
            meta.append((sid, started, t, f"{rng.choice(TOPICS)} #{i}", rng.randint(2_000, 400_000), rng.randint(200, 20_000), round(rng.uniform(0.001, 2.5), 4) if rng.random() < 0.8 else None,
                         f"synth-{rng.randrange(max(1, i)):04d}" if source == "subagent" and i else None, 1 if rng.random() < 0.04 else 0, tool_n))
        # One stuck run, the newest session: the same tool error six times in a row under a long title. It is what
        # the trace timeline folds into one "failed x6" row and what the map must label without clipping.
        # (No rng here: the sessions above stay what they were.)
        sid, t = "synth-stuck", now - 400
        db.create_session(sid, "cli", model=MODELS[0])
        db.append_message(sid, "user", "Take the lock and run the job (synthetic request, stuck)", timestamp=t)
        for k in range(6):
            tool, cid = TOOLS[k % 3], f"call_stuck_{k}"
            db.append_message(sid, "assistant", "", tool_calls=[{"id": cid, "type": "function", "function": {"name": tool, "arguments": json.dumps({"query": "lock"})}}], timestamp=t + 10 * k + 1)
            db.append_message(sid, "tool", json.dumps({"error": "synthetic failure: the lock is still held"}), tool_name=tool, tool_call_id=cid, timestamp=t + 10 * k + 5)
        db.append_message(sid, "assistant", "The lock never came free (synthetic reply).", timestamp=t + 70, token_count=120)
        messages, calls = messages + 14, calls + 6
        meta.append((sid, t, t + 70, "Synthetic stuck run: the same lock error, again and again and again", 9_000, 400, 0.02, None, 0, 6))
    finally:
        db.close()
    # Backdate and fill the columns a live agent sets over time. This is the seed's own fresh file.
    con = sqlite3.connect(home / "state.db")
    cols = {r[1] for r in con.execute("PRAGMA table_info(sessions)")}
    for sid, started, ended, title, tin, tout, cost, parent, hidden, tool_n in meta:
        sets = {"started_at": started, "ended_at": ended, "title": title, "input_tokens": tin, "output_tokens": tout, "estimated_cost_usd": cost,
                "parent_session_id": parent, "hidden": hidden, "tool_call_count": tool_n, "last_activity_at": ended}
        sets = {k: v for k, v in sets.items() if k in cols}
        con.execute(f"UPDATE sessions SET {', '.join(k + ' = ?' for k in sets)} WHERE id = ?", [*sets.values(), sid])
    con.commit()
    con.close()
    return {"sessions": n + 1, "messages": messages, "toolCalls": calls}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--home", default=os.environ.get("HERMES_HOME"))
    ap.add_argument("--sessions", type=int, default=300)
    ap.add_argument("--skills", type=int, default=150)
    ap.add_argument("--memories", type=int, default=40)
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    if not a.home:
        raise SystemExit("set HERMES_HOME or pass --home")
    home = Path(a.home)
    if (home / "state.db").exists():
        raise SystemExit(f"{home} already has a state.db; seed only an empty, disposable home")
    home.mkdir(parents=True, exist_ok=True)
    os.environ["HERMES_HOME"] = str(home)
    rng = random.Random(a.seed)
    skills = seed_skills(home, rng, a.skills)
    seed_memories(home, rng, a.memories, skills)
    print(json.dumps({"home": str(home), "skills": len(skills), "memories": a.memories, **seed_sessions(home, rng, a.sessions)}))


if __name__ == "__main__":
    main()
