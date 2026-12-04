"""The rewritten backend against the one it replaced (legacy_plugin_api.py, the file as it was before PERF.md):
same home, same requests, same answers.

    <hermes python> test/backend/test_parity.py               a freshly seeded temp home
    ATLAS_PARITY_HOME=/path/to/home <hermes python> test/backend/test_parity.py     any home, read-only

Everything must be identical except, on /tools, which calls are listed as a tool's "recent" ones when several share
the newest timestamps (the old code kept the first eight it met, the new one keeps the newest eight), so for tools
the totals are compared exactly and the recent lists by length.
"""
from __future__ import annotations

import importlib.util
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
_MODS: dict = {}


def mods():
    if not _MODS:
        home = os.environ.get("ATLAS_PARITY_HOME")
        if home:
            os.environ["HERMES_HOME"] = home
        else:
            import test_plugin_api
            test_plugin_api.api()  # seeds a temp home and points HERMES_HOME at it
        for name, path in (("new", ROOT / "dashboard" / "plugin_api.py"), ("old", ROOT / "test" / "backend" / "legacy_plugin_api.py")):
            spec = importlib.util.spec_from_file_location("atlas_parity_" + name, path)
            assert spec and spec.loader
            _MODS[name] = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(_MODS[name])
    return _MODS["new"], _MODS["old"]


WINDOWS = [(0, ""), (30, ""), (7, "subagent"), (90, "cron,hidden,subagent")]


def test_status_matches():
    new, old = mods()
    a, b = new._status(), old._status()
    for k in ("ok", "version", "sessions", "hasStore", "hasSkills", "hasMemories"):
        assert a[k] == b[k], k


def test_graph_matches():
    new, old = mods()
    a, b = new._graph(), old._graph()
    assert a["source"] == b["source"]
    assert sorted(a["nodes"], key=lambda n: str(n["id"])) == sorted(b["nodes"], key=lambda n: str(n["id"]))
    assert a.get("edges") == b.get("edges")
    assert a.get("memory") == b.get("memory")


def test_node_matches():
    new, old = mods()
    for n in new._graph()["nodes"][:60]:
        assert new._node(n["id"]) == old._node(n["id"]), n["id"]


def test_sessions_match():
    new, old = mods()
    for days, inc in WINDOWS:
        assert new._sessions(days, inc, 5000, 0) == old._sessions(days, inc, 5000, 0), (days, inc)
    assert new._sessions(0, "", 50, 25) == old._sessions(0, "", 50, 25)


def test_tool_totals_match():
    new, old = mods()
    for days, inc in WINDOWS:
        for previews in (False, True):
            a, b = new._tools(days, inc, 400, previews, 8), old._tools(days, inc, 400, previews, 8)
            assert (a["sessionsScanned"], a["rowsScanned"], a["truncated"]) == (b["sessionsScanned"], b["rowsScanned"], b["truncated"]), (days, inc)
            strip = lambda t: {k: v for k, v in t.items() if k != "recent"}
            ta, tb = {t["name"]: t for t in a["tools"]}, {t["name"]: t for t in b["tools"]}
            assert sorted(ta) == sorted(tb)
            for name in ta:
                assert strip(ta[name]) == strip(tb[name]), (days, inc, name)
                assert len(ta[name]["recent"]) == len(tb[name]["recent"]), name
                # the new list is the newest calls, newest first
                ts = [r["t"] or 0 for r in ta[name]["recent"]]
                assert ts == sorted(ts, reverse=True), name
                assert min(ts, default=0) >= min((r["t"] or 0 for r in tb[name]["recent"]), default=0), name
            assert sum(t["calls"] for t in a["tools"]) == sum(t["calls"] for t in b["tools"])


def test_traces_match():
    new, old = mods()
    for days, inc in WINDOWS:
        for previews in (False, True):
            assert new._traces("", 12, days, inc, previews, 400) == old._traces("", 12, days, inc, previews, 400), (days, inc, previews)
    ids = [s["id"] for s in new._sessions(0, "cron,hidden,subagent", 5000, 0)["sessions"]]
    for sid in ids[:: max(1, len(ids) // 80)]:
        for rp in (False, True, "failures"):
            assert new._traces(sid, 12, 30, "", False, 400, rp) == old._traces(sid, 12, 30, "", False, 400, rp), sid
    assert new._traces(",".join(ids[:5]), 12, 30, "", True, 400) == old._traces(",".join(ids[:5]), 12, 30, "", True, 400)


if __name__ == "__main__":
    failed = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            try:
                fn()
                print("ok  ", name)
            except Exception as e:  # noqa: BLE001
                failed += 1
                print("FAIL", name, repr(e)[:1500])
    print(f"home: {os.environ.get('HERMES_HOME')}")
    sys.exit(1 if failed else 0)
