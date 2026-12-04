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
    assert set(routes) == {"/status", "/graph", "/node", "/sessions", "/tools", "/traces", "/links"}
    assert all(methods == {"GET"} for methods in routes.values())


def test_status_counts_the_store():
    s = api()._status()
    assert s["ok"] and s["hasStore"] and s["sessions"] == 301 and s["hasSkills"] and s["hasMemories"]


def test_graph_has_skills_and_memories_with_descriptions():
    g = api()._graph()
    kinds = [n["kind"] for n in g["nodes"]]
    assert g["source"] in ("core", "core+scan", "scan")
    assert kinds.count("skill") == len(list((_STATE["home"] / "skills").rglob("SKILL.md")))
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
    assert everything["total"] == 301 and len(everything["sessions"]) == 301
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
    assert t["sessionsScanned"] == 301 and not t["rowsScanned"] > m.MAX_SCAN_ROWS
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
    # the stuck run: six results with the same digest, all read as errors; "results" previews carry tool text only
    stuck = m._traces("synth-stuck", 12, 0, "", False, 400, True)["sessions"][0]["events"]
    res = [e for e in stuck if e["kind"] == "result"]
    assert len(res) == 6 and len({e["sig"] for e in res}) == 1 and all(e["outcome"] == "error" and "lock is still held" in e["preview"] for e in res)
    assert all("preview" not in e for e in stuck if e["kind"] in ("user", "assistant")) and all("text" not in e["args"] for e in stuck if e["kind"] == "call")
    assert all("preview" not in e and len(e["sig"]) == 8 for e in m._traces("synth-stuck", 12, 0, "", False, 400)["sessions"][0]["events"] if e["kind"] == "result")
    assert all(len(e.get("preview", "")) <= m.PREVIEW_CHARS for e in one["sessions"][0]["events"])
    # "failures": only results that read as failed carry text
    for sid in ("synth-stuck", s["id"]):
        ev = m._traces(sid, 12, 0, "", False, 400, "failures")["sessions"][0]["events"]
        assert all(("preview" in e) == (e["kind"] == "result" and e["outcome"] != "ok") for e in ev)
    other = next(x["id"] for x in t["sessions"] if x["id"] != "synth-stuck")
    several = m._traces(f"synth-stuck, {other},nope,synth-stuck", 12, 0, "", False, 400)["sessions"]
    assert sorted(x["id"] for x in several) == sorted({"synth-stuck", other}) and several[0]["started"] <= several[1]["started"]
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
    # the connection is the plugin's held one (shared by every route), so it is not closed here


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


def test_graph_loads_every_skill_of_a_nested_tree_with_usage_counts():
    """A home of installed skills only (names a bundled skill also has, some never used, nested category
    folders): the star map's learned-only graph holds none of them, the atlas must show all."""
    m = api()
    old, home = os.environ["HERMES_HOME"], Path(tempfile.mkdtemp(prefix="matlas-nested-"))
    tree = {"github": "software-development/github", "hermes-agent": "autonomous-ai-agents/hermes-agent", "never-used": "creative/never-used",
            "deep-one": "research/papers/deep-one", "flat-one": "flat-one", "no-record": "devops/no-record", "hidden-one": ".archive/hidden-one"}
    for name, rel in tree.items():
        d = home / "skills" / rel
        d.mkdir(parents=True)
        (d / "SKILL.md").write_text(f"---\nname: {name}\ndescription: \"Use when testing {name}.\"\n---\n\n# {name}\n", encoding="utf-8")
    (home / "skills" / "creative" / "DESCRIPTION.md").write_text("not a skill\n", encoding="utf-8")
    usage = {"github": {"use_count": 1408, "view_count": 1408, "created_by": None, "created_at": "2026-11-20T08:13:51.549921+00:00", "last_used_at": "2026-12-03T15:57:37+00:00", "state": "active", "pinned": False},
             "hermes-agent": {"use_count": 0, "view_count": 4879, "created_by": None, "first_seen_at": 1795000000, "last_viewed_at": "2026-12-03T16:20:21Z", "pinned": True},
             "never-used": {"use_count": 0, "view_count": 0, "created_at": None, "last_used_at": None, "state": "active"},
             "deep-one": {"use_count": 3, "created_by": "agent", "created_at": "2026-11-21T00:00:00+00:00", "last_used_at": "not a date"},
             "flat-one": {"use_count": "7"}, "junk": "not a record"}
    (home / "skills" / ".usage.json").write_text(json.dumps(usage), encoding="utf-8")
    (home / "memories").mkdir()
    (home / "memories" / "MEMORY.md").write_text("First note\n§\nSecond note\n", encoding="utf-8")
    os.environ["HERMES_HOME"] = str(home)
    try:
        g = m._graph()
        skills = {n["id"]: n for n in g["nodes"] if n["kind"] == "skill"}
        assert set(skills) == set(tree) - {"hidden-one"}, sorted(skills)
        assert sum(n["kind"] == "memory" for n in g["nodes"]) == 2
        assert len(g["nodes"]) == len({n["id"] for n in g["nodes"]})
        assert g["source"] in ("core+scan", "scan")
        assert {k: skills[k]["useCount"] for k in skills} == {"github": 1408, "hermes-agent": 4879, "never-used": 0, "deep-one": 3, "flat-one": 7, "no-record": 0}
        assert skills["github"]["createdAt"] == 1795162431 and skills["github"]["timestamp"] == 1796313457
        assert skills["hermes-agent"]["createdAt"] == 1795000000 and skills["hermes-agent"]["timestamp"] == 1796314821
        assert skills["deep-one"]["createdAt"] == 1795219200 and skills["deep-one"]["timestamp"]
        assert skills["github"]["category"] == "software-development" and skills["deep-one"]["category"] == "research" and skills["flat-one"]["category"] == ""
        assert all(n["description"].startswith("Use when testing") and n["timestamp"] and n["createdAt"] for n in skills.values())
        assert "# deep-one" in m._node("deep-one")["content"]
        (home / "skills" / ".usage.json").write_text("{ damaged", encoding="utf-8")
        assert sum(n["kind"] == "skill" for n in m._graph()["nodes"]) == 6
    finally:
        os.environ["HERMES_HOME"] = old


def test_fast_enough_on_the_seed():
    m = api()
    t0 = time.time()
    m._sessions(0, "subagent,cron,hidden", 5000, 0); m._tools(0, "subagent,cron,hidden", 2000, False, 8); m._traces("", 40, 0, "subagent,cron,hidden", False, 400)
    assert time.time() - t0 < 5


def test_links_are_recorded_edges_with_evidence_and_tiers():
    m = api()
    L = m._links(0, "subagent,cron,hidden")
    cov = L["coverage"]
    assert cov["sessions"] == 301 and L["version"] == 1
    types = {e["type"] for e in L["edges"]}
    assert {"spawned_by", "holds", "retries"} <= types, types
    assert all(e["evidence"] and e["tier"] in ("Recorded", "Declared", "Order") and e["src"] for e in L["edges"])
    ends = {n["id"] for n in L["nodes"]}
    # every edge end is a node the payload holds, or a session row the page already has
    assert all(e["from"] in ends or not e["from"].startswith(("attempt:", "rule:", "skill:")) for e in L["edges"])
    assert all(e["to"] in ends or not e["to"].startswith(("attempt:", "rule:", "skill:")) for e in L["edges"])
    # a parent link is the sessions row, nothing inferred
    import sqlite3
    con = sqlite3.connect(_STATE["home"] / "state.db")
    kids = con.execute("SELECT id, parent_session_id FROM sessions WHERE parent_session_id IN (SELECT id FROM sessions)").fetchall()
    assert {(e["from"], e["to"]) for e in L["edges"] if e["type"] == "spawned_by"} == set(kids)
    # the stuck run repeats the same call after a flagged result: Order-tier retries, with both message ids
    stuck = L["sessions"]["synth-stuck"]
    assert stuck["flagged"] == 6 and stuck["retries"] == 3 and stuck["results"] == 6
    rep = [e for e in L["edges"] if e["type"] == "retries"]
    assert rep and all(e["tier"] == "Order" and "identical arguments" in e["evidence"] for e in rep)
    assert cov["retries"] == len(rep)
    assert 0 < cov["classifiable"] <= cov["results"]


def test_links_flag_block_and_rule_reading():
    m = api()
    assert m._flag(json.dumps({"error": "BLOCKED: execute_code runs arbitrary local Python"})) == "blocked"
    assert m._flag(json.dumps({"output": "x", "exit_code": 1})) == "error"
    assert m._flag(json.dumps({"output": "x", "exit_code": 0, "error": None})) is None
    assert m._flag("plain text that says error and BLOCKED") is None  # unstructured text is not read: no guessing
    assert m._flag(None) is None
    # a result cut at the read limit is not valid JSON: its head still states a block or a non-zero exit outright
    cut = '{"status": "error", "error": "BLOCKED: execute_code runs arbitrary local Python (including subprocess calls that bypass' + "x" * 50
    assert m._flag(cut) == "blocked"
    assert m._flag('{"output": "' + "y" * 100 + '", "exit_code": 2, "stderr": "' + "z" * 80) == "error"
    assert m._flag('{"output": "' + "y" * 100 + '", "exit_code": 0, "stderr": "' + "z" * 80) is None
    assert m._flag('{"success":false,"error":"x"}') == "error"
    r = json.dumps({"error": "BLOCKED: git clone into ~/src is outside the tracked roots"})
    assert m._rule_key("terminal", r) == m._rule_key("terminal", r) and m._rule_key("terminal", r)[0].startswith("rule:terminal:")


def test_links_read_related_skills_inline_nested_and_block_lists():
    m = api()
    d = Path(tempfile.mkdtemp(prefix="matlas-rel-"))
    for name, body in {"a": "metadata:\n  hermes:\n    related_skills: [pdf, 'arxiv']\n", "b": "related_skills:\n  - one\n  - two\nname: b\n", "c": "name: c\n"}.items():
        (d / f"{name}.md").write_text(f"---\nname: {name}\n{body}---\n\n# {name}\n")
    assert m._related(d / "a.md") == ["pdf", "arxiv"] and m._related(d / "b.md") == ["one", "two"] and m._related(d / "c.md") == []


def test_links_route_is_cached_and_fast():
    m = api()
    assert "/links" in {r.path for r in m.router.routes}
    t0 = time.time(); m._links(0, ""); assert time.time() - t0 < 5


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
