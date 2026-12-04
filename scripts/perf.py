"""Time the backend's route functions against $HERMES_HOME, and print the query plans (the numbers in PERF.md).

    HERMES_HOME=<home> PYTHONPATH=<hermes checkout> <hermes python> scripts/perf.py [module path] [--profile N] [--explain]

Each route is called once in this fresh process ("first": connection, imports and file reads included), then three
more times ("again": the best of three, the work itself). For the current backend the served path is timed too
("served": what a request costs once the answer is cached, the change check included). --profile N prints the N
most expensive functions of the first call. Read-only.
"""
from __future__ import annotations

import cProfile
import importlib.util
import io
import pstats
import sqlite3
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith("--")]
path = Path(args[0]) if args and not args[0].isdigit() else ROOT / "dashboard" / "plugin_api.py"
top = int(sys.argv[sys.argv.index("--profile") + 1]) if "--profile" in sys.argv else 0
spec = importlib.util.spec_from_file_location("atlas_perf_target", path)
assert spec and spec.loader
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

ROUTES = [
    ("status", ("status",), ("db", "skills"), lambda: m._status()),
    ("graph", ("graph",), ("skills",), lambda: m._graph()),
    ("sessions", ("sessions", 0, "", 5000, 0), ("db",), lambda: m._sessions(0, "", 5000, 0)),
    ("tools", ("tools", 0, "", 400, False, 8), ("db",), lambda: m._tools(0, "", 400, False, 8)),
    ("traces", ("traces", "", 12, 0, "", False, 400, False), ("db",), lambda: m._traces("", 12, 0, "", False, 400)),
]
ms = lambda t: f"{(time.perf_counter() - t) * 1000:8.1f}"
print(f"{path.name} on {m.get_hermes_home()}")
print(f"{'route':10}{'first ms':>10}{'again ms':>10}{'served ms':>11}")
for name, key, deps, fn in ROUTES:
    pr = cProfile.Profile() if top else None
    t = time.perf_counter()
    if pr:
        pr.enable()
    fn()
    if pr:
        pr.disable()
    first, again = ms(t), []
    for _ in range(3):
        t = time.perf_counter()
        fn()
        again.append(ms(t))
    served = ""
    if hasattr(m, "_entry"):
        m._entry(key, deps, fn)
        t = time.perf_counter()
        for _ in range(20):
            m._entry(key, deps, fn)
        served = f"{(time.perf_counter() - t) * 50:10.2f}"
    print(f"{name:10}{first:>10}{min(again, key=float):>10}{served:>11}")
    if pr:
        s = io.StringIO()
        pstats.Stats(pr, stream=s).sort_stats("cumulative").print_stats(top)
        print("\n".join(line[:170] for line in s.getvalue().splitlines()[4:] if line.strip()))

if "--explain" in sys.argv:
    con = sqlite3.connect(f"file:{m.get_hermes_home() / 'state.db'}?mode=ro", uri=True)
    ids = [r[0] for r in con.execute("SELECT id FROM sessions ORDER BY started_at DESC LIMIT 3")]
    marks = ",".join("?" * len(ids))
    plans = {
        "status: count, first, last": ("SELECT COUNT(*), MIN(started_at), MAX(started_at) FROM sessions", []),
        "sessions: newest page": ("SELECT id, title FROM sessions WHERE parent_session_id IS NULL ORDER BY started_at DESC LIMIT 5000", []),
        "sessions: 30-day window": ("SELECT COUNT(*), MIN(started_at) FROM sessions WHERE started_at >= ? AND parent_session_id IS NULL", [time.time() - 30 * 86400]),
        "tools: calls and results of a chunk of sessions": (f"SELECT session_id, role, tool_name FROM messages WHERE session_id IN ({marks}) AND (role = 'tool' OR tool_calls IS NOT NULL) ORDER BY session_id, id LIMIT 120000", ids),
        "traces: one session's rows": ("SELECT id, role, substr(content, 1, 400) FROM messages WHERE session_id = ? ORDER BY id LIMIT 401", ids[:1]),
        "traces: children of the shown sessions": (f"SELECT parent_session_id, id FROM sessions WHERE parent_session_id IN ({marks}) ORDER BY started_at", ids),
    }
    for label, (q, a) in plans.items():
        print(f"\n{label}\n  {q}")
        for r in con.execute("EXPLAIN QUERY PLAN " + q, a):
            print("    " + r[3])
    con.close()
