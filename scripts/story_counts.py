#!/usr/bin/env python3
"""Counts the story tour films, taken from a Hermes home's session store. Read-only (sqlite mode=ro).

    python scripts/story_counts.py --home /path/to/HERMES_HOME [--day 2026-12-01]

Prints one JSON object:
  repeated_task   the task title with the most runs on --day (local time): its sessions, oldest first
  timeouts        tool results that say a pre_tool_call plugin callback timed out: total, and per session
  approval_header tool results refused for a missing approval header: blocks, sessions, first and last day
  top_skill       the most-used skill in skills/.usage.json
  flagged_titles  session titles that carry a host or profile label (for a person to check before publishing)
Nothing here is an estimate: every number is a COUNT over stored rows.
"""
from __future__ import annotations

import argparse
import json
import re
import sqlite3
from pathlib import Path

TIMEOUT = "%pre_tool_call plugin callback timed out%"
HEADER = "%BLOCKED: Add the # owner/WHY/RISK/UNDO header first%"
LABELS = re.compile(r"agent-[a-z]\b|devbox|~/\.hermes", re.I)
task = lambda title: re.sub(r"\s+#\d+$", "", str(title or "")).strip()  # noqa: E731  ("… #2" is the same task queued again)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--home", required=True)
    ap.add_argument("--day", default="2026-12-01")
    a = ap.parse_args()
    home = Path(a.home)
    con = sqlite3.connect(f"file:{home / 'state.db'}?mode=ro", uri=True)
    q = lambda sql, *args: con.execute(sql, args).fetchall()  # noqa: E731

    day = q("SELECT id, title, message_count, started_at FROM sessions WHERE date(started_at, 'unixepoch', 'localtime') = ? ORDER BY started_at", a.day)
    runs: dict[str, list] = {}
    for sid, title, n, t in day:
        if task(title):
            runs.setdefault(task(title), []).append({"id": sid, "messages": n, "started": t})
    top = max(runs.items(), key=lambda kv: len(kv[1]), default=("", []))

    per = q("SELECT session_id, COUNT(*) FROM messages WHERE role = 'tool' AND content LIKE ? GROUP BY 1 ORDER BY 2 DESC, 1", TIMEOUT)
    blocks = q("SELECT m.session_id, COUNT(*), MIN(date(s.started_at, 'unixepoch', 'localtime')) FROM messages m JOIN sessions s ON s.id = m.session_id "
               "WHERE m.role = 'tool' AND m.content LIKE ? GROUP BY 1 ORDER BY 3, 1", HEADER)
    by_tool = q("SELECT tool_name, COUNT(*) FROM messages WHERE role = 'tool' AND content LIKE ? GROUP BY 1 ORDER BY 2 DESC", HEADER)

    usage = {}
    try:
        usage = json.loads((home / "skills" / ".usage.json").read_text())
    except (OSError, ValueError):
        pass
    best = max(usage.items(), key=lambda kv: (kv[1] or {}).get("use_count", 0), default=(None, {}))

    titles = [r[0] for r in q("SELECT DISTINCT title FROM sessions WHERE title IS NOT NULL")]
    print(json.dumps({
        "home": str(home), "sessions": q("SELECT COUNT(*) FROM sessions")[0][0], "day": a.day, "sessions_that_day": len(day),
        "repeated_task": {"title": top[0], "runs": len(top[1]), "sessions": top[1]},
        "timeouts": {"results": sum(n for _, n in per), "sessions": len(per), "per_session": [{"id": s, "results": n} for s, n in per]},
        "approval_header": {"blocks": sum(n for _, n, _ in blocks), "sessions": len(blocks), "first_day": blocks[0][2] if blocks else None, "last_day": blocks[-1][2] if blocks else None,
                            "by_tool": dict(by_tool), "session_ids": [s for s, _, _ in blocks]},
        "top_skill": {"name": best[0], "uses": (best[1] or {}).get("use_count", 0), "skills_with_a_record": len(usage),
                      "skill_files": sum(1 for _ in (home / "skills").rglob("SKILL.md")) if (home / "skills").is_dir() else 0},
        "flagged_titles": sorted(t for t in titles if LABELS.search(t)),
    }, indent=2))


if __name__ == "__main__":
    main()
