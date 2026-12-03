"""Memory Atlas backend: read-only views of one Hermes home for the desktop half (ctx.rest).

Mounted at /api/plugins/memory-atlas/. Every route is a GET, bounded, and opens the session store
with SQLite ``mode=ro``; nothing here writes, calls the network, or reads credentials or config.

  /status    what this home has (counts, which data sets can draw)
  /graph     skills + memories (the desktop star map's learning graph, or a plain scan of the home)
  /node      the text of one skill (SKILL.md) or memory entry
  /sessions  stored sessions: metadata only (title, source, model, times, counts, cost)
  /tools     per-tool aggregates from the newest sessions in the window
  /traces    ordered events (turn -> tool call -> result) of the newest sessions, or of one session

Message text is never returned unless the caller passes previews=1 (the onboarding opt-in), and then
only as short truncated previews. Session titles are metadata and always returned.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import re
import sqlite3
import time
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, HTTPException

from hermes_constants import get_hermes_home

router = APIRouter()

VERSION = "0.2.0"
DAY = 86400.0
MAX_SESSIONS = 5000          # /sessions page cap
MAX_SCAN_SESSIONS = 2000     # sessions whose messages /tools may aggregate
MAX_SCAN_ROWS = 120_000      # message rows /tools may read in one call
MAX_TRACE_SESSIONS = 40
MAX_TRACE_EVENTS = 6000      # events per /traces call
PREVIEW_CHARS = 280
ARG_CHARS = 160
SKILL_TEXT_CHARS = 24_000
MAX_SKILLS = 4000
AGENT_SOURCES = ("subagent", "delegate", "delegation", "child")
CRON_SOURCES = ("cron", "scheduler", "schedule")


# --- the session store, read-only ------------------------------------------------------------

def _db_uri(path: Path) -> str:
    """mode=ro URI through the core helper when this Hermes has one (it percent-encodes the path)."""
    for mod in ("sqlite_support", "hermes_state"):
        try:
            helper = getattr(__import__(mod), "read_only_db_uri")
            return helper(path)
        except Exception:
            continue
    return Path(path).resolve().as_uri() + "?mode=ro"


def _connect() -> Optional[sqlite3.Connection]:
    path = get_hermes_home() / "state.db"
    if not path.exists():
        return None
    con = sqlite3.connect(_db_uri(path), uri=True, timeout=2.0, check_same_thread=False)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA query_only = ON")
    return con


def _cols(con: sqlite3.Connection, table: str) -> set[str]:
    try:
        return {r[1] for r in con.execute(f"PRAGMA table_info({table})")}
    except sqlite3.Error:
        return set()


def _clamp(v: Any, lo: int, hi: int, default: int) -> int:
    try:
        return max(lo, min(hi, int(v)))
    except (TypeError, ValueError):
        return default


def _session_filter(cols: set[str], days: int, include: str) -> tuple[str, list[Any]]:
    """WHERE clause for the time window and the subagent / cron / hidden switches."""
    inc = {x.strip() for x in (include or "").split(",") if x.strip()}
    where, args = ["1=1"], []
    if days > 0:
        where.append("started_at >= ?")
        args.append(time.time() - days * DAY)
    if "subagent" not in inc:
        if "parent_session_id" in cols:
            where.append("parent_session_id IS NULL")
        where.append("LOWER(source) NOT IN (%s)" % ",".join("?" * len(AGENT_SOURCES)))
        args += list(AGENT_SOURCES)
    if "cron" not in inc:
        where.append("LOWER(source) NOT IN (%s)" % ",".join("?" * len(CRON_SOURCES)))
        args += list(CRON_SOURCES)
    if "hidden" not in inc:
        for c in ("hidden", "archived"):
            if c in cols:
                where.append(f"COALESCE({c}, 0) = 0")
    return " AND ".join(where), args


def _pick(cols: set[str], name: str, default: str = "NULL") -> str:
    return name if name in cols else f"{default} AS {name}"


def _clip(text: Any, n: int) -> str:
    s = re.sub(r"\s+", " ", str(text or "")).strip()
    return s if len(s) <= n else s[: n - 1] + "…"


_FAIL = re.compile(r'^\s*(error\b|traceback|\{\s*"error"\s*:\s*(?!null|false|""))|"success"\s*:\s*false|"exit_code"\s*:\s*-?[1-9]', re.I)
_REFUSE = re.compile(r"\b(blocked|denied|refused|not permitted|approval required|requires approval)\b", re.I)


def _outcome(content: Any, disposition: Any = None) -> str:
    """ok / error / refused, from the stored tool result. A heuristic: the store has no status column."""
    head = str(content or "")[:400]
    d = str(disposition or "").lower()
    if d in ("refused", "denied", "blocked") or (_FAIL.search(head) and _REFUSE.search(head[:200])):
        return "refused"
    if d in ("failed", "error") or _FAIL.search(head):
        return "error"
    return "ok"


def _calls(raw: Any) -> list[dict[str, Any]]:
    """Assistant tool_calls JSON -> [{id, name, args}] (OpenAI shape, tolerant)."""
    if not raw:
        return []
    try:
        data = json.loads(raw) if isinstance(raw, (str, bytes)) else raw
    except (TypeError, ValueError):
        return []
    out = []
    for c in data if isinstance(data, list) else []:
        if not isinstance(c, dict):
            continue
        f = c.get("function")
        fn: dict[str, Any] = f if isinstance(f, dict) else {}
        name = fn.get("name") or c.get("name")
        if name:
            out.append({"id": c.get("id") or c.get("call_id"), "name": str(name), "args": fn.get("arguments", c.get("arguments"))})
    return out


def _arg_summary(args: Any, previews: bool) -> dict[str, Any]:
    """Argument names always; values only as one short clipped line when previews are on."""
    try:
        obj = json.loads(args) if isinstance(args, str) else args
    except (TypeError, ValueError):
        obj = None
    keys = sorted(obj.keys())[:8] if isinstance(obj, dict) else []
    out: dict[str, Any] = {"keys": keys}
    if previews:
        if isinstance(obj, dict):
            out["text"] = _clip(", ".join(f"{k}={_clip(v if isinstance(v, str) else json.dumps(v, default=str), 60)}" for k, v in list(obj.items())[:4]), ARG_CHARS)
        elif args:
            out["text"] = _clip(args, ARG_CHARS)
    return out


def _toolset_of(name: str) -> str:
    """The tool's toolset from the public tool registry; a name-shaped guess when it is not registered."""
    try:
        from tools.registry import registry  # public plugin API
        entry = registry.get_entry(name)
        if entry is not None and getattr(entry, "toolset", None):
            return str(entry.toolset)
    except Exception:
        pass
    m = re.match(r"^mcp_+([a-z0-9]+)", name, re.I)
    if m:
        return "mcp:" + m.group(1).lower()
    head = re.split(r"[_.\-:]", name)[0].lower()
    return head or "other"


# --- /status ---------------------------------------------------------------------------------

def _status() -> dict[str, Any]:
    home = get_hermes_home()
    out: dict[str, Any] = {"ok": True, "version": VERSION, "sessions": 0, "messages": None, "hasStore": False,
                           "hasSkills": (home / "skills").is_dir(), "hasMemories": (home / "memories").is_dir()}
    con = _connect()
    if con is None:
        return out
    try:
        out["hasStore"] = True
        out["sessions"] = con.execute("SELECT COUNT(*) FROM sessions").fetchone()[0]
        row = con.execute("SELECT MIN(started_at), MAX(started_at) FROM sessions").fetchone()
        out["first"], out["last"] = row[0], row[1]
    except sqlite3.Error as e:
        out["hasStore"], out["error"] = False, type(e).__name__
    finally:
        con.close()
    return out


@router.get("/status")
async def status():
    return await asyncio.to_thread(_status)


# --- /graph and /node: skills + memories ------------------------------------------------------

def _frontmatter(text: str) -> dict[str, str]:
    m = re.match(r"^\ufeff?---\s*\n(.*?)\n---\s*(\n|$)", text, re.S)
    out: dict[str, str] = {}
    for line in (m.group(1).splitlines() if m else []):
        k, sep, v = line.partition(":")
        if sep and k.strip() and not k.startswith((" ", "\t", "-")):
            out[k.strip()] = v.strip().strip("\"'")
    return out


def _skill_files() -> dict[str, Path]:
    """name -> SKILL.md under <home>/skills (dot-directories skipped), capped."""
    root, out = get_hermes_home() / "skills", {}
    if not root.is_dir():
        return out
    for md in sorted(root.rglob("SKILL.md")):
        rel = md.relative_to(root).parts
        if any(p.startswith(".") for p in rel):
            continue
        try:
            fm = _frontmatter(md.read_text(encoding="utf-8-sig", errors="replace")[:4000])
        except OSError:
            continue
        name = (fm.get("name") or md.parent.name).strip()
        if name and name not in out:
            out[name] = md
        if len(out) >= MAX_SKILLS:
            break
    return out


def _skill_meta(files: dict[str, Path]) -> dict[str, dict[str, Any]]:
    root, out = get_hermes_home() / "skills", {}
    for name, md in files.items():
        try:
            fm = _frontmatter(md.read_text(encoding="utf-8-sig", errors="replace")[:4000])
            st = md.stat()
        except OSError:
            continue
        rel = md.relative_to(root).parts
        out[name] = {"description": (fm.get("description") or "")[:200], "category": rel[0] if len(rel) > 2 else "",
                     "mtime": int(st.st_mtime), "birth": int(getattr(st, "st_birthtime", st.st_mtime))}
    return out


def _memory_entries() -> list[dict[str, Any]]:
    """MEMORY.md / USER.md entries (split on the store's own '§' delimiter lines)."""
    base, cards = get_hermes_home() / "memories", []
    for fname, source in (("MEMORY.md", "memory"), ("USER.md", "profile")):
        path = base / fname
        try:
            text, ts = path.read_text(encoding="utf-8-sig", errors="replace"), int(path.stat().st_mtime)
        except OSError:
            continue
        chunks = [c.strip() for c in re.split(r"(?m)^\s*§\s*$", text) if c.strip()]
        for i, chunk in enumerate(chunks[:500]):
            first = chunk.splitlines()[0].strip().lstrip("# ").strip()
            cards.append({"source": source, "timestamp": ts + i, "title": _clip(first, 80), "body": chunk[:1200]})
    return cards


def _usage() -> dict[str, dict[str, Any]]:
    """skills/.usage.json (name -> record), the file Hermes keeps its skill counters in; {} when absent or damaged."""
    try:
        data = json.loads((get_hermes_home() / "skills" / ".usage.json").read_text(encoding="utf-8-sig"))
    except (OSError, ValueError):
        return {}
    return {str(k): v for k, v in data.items() if isinstance(v, dict)} if isinstance(data, dict) else {}


def _ts(value: Any) -> Optional[int]:
    """Unix seconds from a number or an ISO-8601 string (the two shapes .usage.json has carried)."""
    if value in (None, "") or isinstance(value, bool):
        return None
    try:
        return int(float(value))
    except (TypeError, ValueError):
        pass
    try:
        from datetime import datetime, timezone
        d = datetime.fromisoformat(str(value).strip().replace("Z", "+00:00"))
        return int((d if d.tzinfo else d.replace(tzinfo=timezone.utc)).timestamp())
    except (TypeError, ValueError):
        return None


def _first_ts(rec: dict[str, Any], keys: tuple[str, ...]) -> Optional[int]:
    return next((t for t in (_ts(rec.get(k)) for k in keys) if t), None)


def _skill_node(name: str, m: dict[str, Any], rec: dict[str, Any]) -> dict[str, Any]:
    """One skill of the home as a graph node, with the usage file's counters when it has a record."""
    uses = max(_clamp(rec.get("use_count"), 0, 10**9, 0), _clamp(rec.get("view_count"), 0, 10**9, 0))
    return {"id": name, "label": name, "kind": "skill", "category": m["category"], "useCount": uses,
            "timestamp": _first_ts(rec, ("last_used_at", "last_viewed_at", "last_patched_at", "created_at")) or m["mtime"],
            "state": str(rec.get("state") or "active"), "createdBy": rec.get("created_by"), "pinned": bool(rec.get("pinned"))}


def _scan_graph(meta: dict[str, dict[str, Any]], usage: dict[str, dict[str, Any]]) -> dict[str, Any]:
    """The fallback graph: every skill folder and memory entry of the home, with the usage file's counts, no links."""
    nodes = [_skill_node(n, m, usage.get(n, {})) for n, m in meta.items()]
    cards = _memory_entries()
    nodes += [{"id": f"memory:{c['source']}:{i}", "label": c["title"], "kind": "memory", "memorySource": c["source"],
               "timestamp": c["timestamp"], "category": "memory", "useCount": None, "state": "active",
               "createdBy": "memory", "pinned": False} for i, c in enumerate(cards)]
    return {"nodes": nodes, "edges": [], "memory": cards, "stats": {}}


def _graph() -> dict[str, Any]:
    meta, usage = _skill_meta(_skill_files()), _usage()
    graph: dict[str, Any] = {}
    source = "scan"
    try:
        # No public seam returns this payload yet (see README, "Seam I'd like"): the same builder the
        # desktop star map uses, behind a feature check so the plugin still draws without it.
        from agent.learning_graph import build_learning_graph
        built = build_learning_graph()
        if isinstance(built, dict) and built.get("nodes"):
            graph, source = built, "core"
    except Exception:
        pass
    if source != "core":
        graph = _scan_graph(meta, usage)
    else:
        # The star map draws learned skills only: it leaves out a home skill that was never used and one whose
        # name a bundled skill also has. This map shows every skill in the home, so add the ones it left out.
        have = {n.get("id") for n in graph.get("nodes", [])}
        extra = [_skill_node(n, m, usage.get(n, {})) for n, m in meta.items() if n not in have]
        if extra:
            graph["nodes"] = extra + list(graph.get("nodes", []))
            source = "core+scan"
    for n in graph.get("nodes", []):
        m = meta.get(n.get("id")) if n.get("kind") == "skill" else None
        if m:
            n["description"] = m["description"]
            n["category"] = m["category"]  # the top folder under skills/, however deep the skill sits
            born = _first_ts(usage.get(n["id"], {}), ("created_at", "first_seen_at"))
            n.setdefault("createdAt", born or min(m["birth"], n.get("timestamp") or m["birth"]))
    graph["source"] = source
    return graph


@router.get("/graph")
async def graph():
    return await asyncio.to_thread(_graph)


def _node(node_id: str) -> dict[str, Any]:
    if node_id.startswith("memory:"):
        # memory:<source>:<index>[:<fingerprint>]; the index runs over all entries (MEMORY.md, then USER.md)
        parts, cards = node_id.split(":"), _memory_entries()
        try:
            card = cards[int(parts[2])]
        except (IndexError, ValueError):
            raise HTTPException(status_code=404, detail="not found")
        return {"id": node_id, "kind": "memory", "title": card["title"], "content": card["body"], "truncated": len(card["body"]) >= 1200}
    md = _skill_files().get(node_id)
    if md is None:
        raise HTTPException(status_code=404, detail="not found")
    text = md.read_text(encoding="utf-8-sig", errors="replace")
    return {"id": node_id, "kind": "skill", "title": node_id, "content": text[:SKILL_TEXT_CHARS], "truncated": len(text) > SKILL_TEXT_CHARS}


@router.get("/node")
async def node(id: str):
    return await asyncio.to_thread(_node, id[:300])


# --- /sessions -------------------------------------------------------------------------------

def _sessions(days: int, include: str, limit: int, offset: int) -> dict[str, Any]:
    con = _connect()
    if con is None:
        return {"sessions": [], "total": 0, "limit": limit, "offset": offset, "hasStore": False}
    try:
        cols = _cols(con, "sessions")
        where, args = _session_filter(cols, days, include)
        total = con.execute(f"SELECT COUNT(*) FROM sessions WHERE {where}", args).fetchone()[0]
        fields = ", ".join(["id", "source", _pick(cols, "model"), "started_at", _pick(cols, "ended_at"), _pick(cols, "last_activity_at"),
                            _pick(cols, "title"), _pick(cols, "message_count", "0"), _pick(cols, "tool_call_count", "0"),
                            _pick(cols, "input_tokens", "0"), _pick(cols, "output_tokens", "0"), _pick(cols, "estimated_cost_usd"),
                            _pick(cols, "actual_cost_usd"), _pick(cols, "parent_session_id"), _pick(cols, "tool_names"),
                            _pick(cols, "end_reason"), _pick(cols, "hidden", "0"), _pick(cols, "archived", "0"), _pick(cols, "pinned", "0")])
        rows = con.execute(f"SELECT {fields} FROM sessions WHERE {where} ORDER BY started_at DESC LIMIT ? OFFSET ?", [*args, limit, offset]).fetchall()
        out = []
        for r in rows:
            names: list[str] = []
            try:
                tn = json.loads(r["tool_names"]) if r["tool_names"] else []
                names = [str(x) for x in (tn.keys() if isinstance(tn, dict) else tn)][:8]
            except (TypeError, ValueError):
                names = [x for x in str(r["tool_names"] or "").split(",") if x][:8]
            cost = r["actual_cost_usd"] if r["actual_cost_usd"] is not None else r["estimated_cost_usd"]
            out.append({"id": r["id"], "source": r["source"] or "unknown", "model": r["model"] or "", "started": r["started_at"],
                        "ended": r["ended_at"], "last": r["last_activity_at"] or r["ended_at"] or r["started_at"],
                        "title": _clip(r["title"], 120), "messages": r["message_count"] or 0, "toolCalls": r["tool_call_count"] or 0,
                        "tokensIn": r["input_tokens"] or 0, "tokensOut": r["output_tokens"] or 0, "cost": cost,
                        "parent": r["parent_session_id"], "tools": names, "endReason": r["end_reason"],
                        "hidden": bool(r["hidden"] or r["archived"]), "pinned": bool(r["pinned"])})
        return {"sessions": out, "total": total, "limit": limit, "offset": offset, "hasStore": True}
    finally:
        con.close()


@router.get("/sessions")
async def sessions(days: int = 30, include: str = "", limit: int = 1000, offset: int = 0):
    return await asyncio.to_thread(_sessions, _clamp(days, 0, 36500, 30), include[:60], _clamp(limit, 1, MAX_SESSIONS, 1000), _clamp(offset, 0, 10**7, 0))


# --- /tools ----------------------------------------------------------------------------------

def _tools(days: int, include: str, max_sessions: int, previews: bool, recent: int) -> dict[str, Any]:
    con = _connect()
    if con is None:
        return {"tools": [], "sessionsScanned": 0, "rowsScanned": 0, "truncated": False, "hasStore": False}
    try:
        scols, mcols = _cols(con, "sessions"), _cols(con, "messages")
        where, args = _session_filter(scols, days, include)
        srows = con.execute(f"SELECT id, {_pick(scols, 'title')}, started_at FROM sessions WHERE {where} ORDER BY started_at DESC LIMIT ?", [*args, max_sessions]).fetchall()
        titles = {r["id"]: _clip(r["title"], 80) for r in srows}
        tools: dict[str, dict[str, Any]] = {}
        names_by_call: dict[str, str] = {}
        rows_read = 0
        disp = "effect_disposition" if "effect_disposition" in mcols else "NULL"
        ids = list(titles)
        for i in range(0, len(ids), 400):  # chunked IN lists ride the (session_id, id) index
            chunk = ids[i:i + 400]
            if rows_read >= MAX_SCAN_ROWS:
                break
            q = (f"SELECT id, session_id, role, tool_name, tool_call_id, tool_calls, timestamp, substr(content, 1, 400) AS head, {disp} AS disp "
                 f"FROM messages WHERE session_id IN ({','.join('?' * len(chunk))}) AND (role = 'tool' OR tool_calls IS NOT NULL) ORDER BY id LIMIT ?")
            for r in con.execute(q, [*chunk, MAX_SCAN_ROWS - rows_read]):
                rows_read += 1
                if r["role"] != "tool":
                    for c in _calls(r["tool_calls"]):
                        if c["id"]:
                            names_by_call[c["id"]] = c["name"]
                        t = tools.setdefault(c["name"], {"name": c["name"], "calls": 0, "results": 0, "errors": 0, "refused": 0, "last": 0, "first": None, "sessions": set(), "recent": []})
                        t["calls"] += 1
                        t["last"] = max(t["last"], r["timestamp"] or 0)
                        t["first"] = min(t["first"] or r["timestamp"], r["timestamp"]) if r["timestamp"] else t["first"]
                        t["sessions"].add(r["session_id"])
                        t["recent"].append({"t": r["timestamp"], "session": r["session_id"], "title": titles.get(r["session_id"], ""),
                                            "call": c["id"], "args": _arg_summary(c["args"], previews), "outcome": None})
                        if len(t["recent"]) > recent * 3:
                            del t["recent"][: len(t["recent"]) - recent]
                else:
                    name = r["tool_name"] or names_by_call.get(r["tool_call_id"] or "")
                    if not name:
                        continue
                    t = tools.setdefault(name, {"name": name, "calls": 0, "results": 0, "errors": 0, "refused": 0, "last": 0, "first": None, "sessions": set(), "recent": []})
                    o = _outcome(r["head"], r["disp"])
                    t["results"] += 1
                    t["errors"] += o == "error"
                    t["refused"] += o == "refused"
                    t["last"] = max(t["last"], r["timestamp"] or 0)
                    t["sessions"].add(r["session_id"])
                    for rc in reversed(t["recent"][-12:]):
                        if rc["call"] and rc["call"] == r["tool_call_id"]:
                            rc["outcome"] = o
                            break
        out = []
        for t in tools.values():
            n = max(t["calls"], t["results"])
            out.append({"name": t["name"], "toolset": _toolset_of(t["name"]), "calls": n, "results": t["results"], "errors": t["errors"],
                        "refused": t["refused"], "failRate": (t["errors"] + t["refused"]) / t["results"] if t["results"] else None,
                        "last": t["last"] or None, "first": t["first"], "sessions": len(t["sessions"]),
                        "recent": [{k: v for k, v in rc.items() if k != "call"} for rc in t["recent"][-recent:]][::-1]})
        out.sort(key=lambda x: -x["calls"])
        return {"tools": out[:1500], "sessionsScanned": len(ids), "rowsScanned": rows_read, "truncated": rows_read >= MAX_SCAN_ROWS or len(ids) >= max_sessions,
                "outcomeNote": "ok / error / refused are inferred from the stored result text", "hasStore": True}
    finally:
        con.close()


@router.get("/tools")
async def tools(days: int = 30, include: str = "", sessions: int = 400, previews: int = 0, recent: int = 8):
    return await asyncio.to_thread(_tools, _clamp(days, 0, 36500, 30), include[:60], _clamp(sessions, 1, MAX_SCAN_SESSIONS, 400), bool(previews), _clamp(recent, 1, 20, 8))


# --- /traces ---------------------------------------------------------------------------------

def _trace_rows(con: sqlite3.Connection, mcols: set[str], sid: str, limit: int, previews: bool, result_previews: Any = False) -> tuple[list[dict[str, Any]], bool]:
    disp = "effect_disposition" if "effect_disposition" in mcols else "NULL"
    tok = "token_count" if "token_count" in mcols else "NULL"
    q = (f"SELECT id, role, tool_name, tool_call_id, tool_calls, timestamp, LENGTH(content) AS chars, substr(content, 1, 400) AS head, {tok} AS tokens, {disp} AS disp "
         "FROM messages WHERE session_id = ? ORDER BY id LIMIT ?")
    rows = con.execute(q, [sid, limit + 1]).fetchall()
    more, rows = len(rows) > limit, rows[:limit]
    events: list[dict[str, Any]] = []
    turn, names = 0, {}
    for r in rows:
        role, base = r["role"], {"t": r["timestamp"], "turn": turn}
        if role == "user":
            turn += 1
            ev = {**base, "turn": turn, "kind": "user", "chars": r["chars"] or 0}
            if previews:
                ev["preview"] = _clip(r["head"], PREVIEW_CHARS)
            events.append(ev)
        elif role == "assistant":
            calls = _calls(r["tool_calls"])
            if (r["chars"] or 0) > 0 or not calls:
                ev = {**base, "kind": "assistant", "chars": r["chars"] or 0, "tokens": r["tokens"]}
                if previews:
                    ev["preview"] = _clip(r["head"], PREVIEW_CHARS)
                events.append(ev)
            for c in calls:
                if c["id"]:
                    names[c["id"]] = c["name"]
                events.append({**base, "kind": "call", "name": c["name"], "call": c["id"], "args": _arg_summary(c["args"], previews)})
        elif role == "tool":
            name = r["tool_name"] or names.get(r["tool_call_id"] or "") or "tool"
            # sig: a digest of the result's first 400 characters, so the page can tell that two results are the
            # same text (twenty identical errors) without the text itself leaving the store
            ev = {**base, "kind": "result", "name": name, "call": r["tool_call_id"], "chars": r["chars"] or 0, "outcome": _outcome(r["head"], r["disp"]),
                  "sig": hashlib.blake2s(str(r["head"] or "").encode("utf-8", "replace"), digest_size=4).hexdigest()}
            # result_previews: True = every tool result's text; "failures" = only results that read as failed
            if previews or result_previews is True or (result_previews == "failures" and ev["outcome"] != "ok"):
                ev["preview"] = _clip(r["head"], PREVIEW_CHARS)
            events.append(ev)
        # system and other roles are not part of the trace
    return events, more


def _traces(session: str, n: int, days: int, include: str, previews: bool, per: int, result_previews: Any = False) -> dict[str, Any]:
    con = _connect()
    if con is None:
        return {"sessions": [], "events": 0, "truncated": False, "hasStore": False}
    try:
        scols, mcols = _cols(con, "sessions"), _cols(con, "messages")
        fields = f"id, source, {_pick(scols, 'model')}, started_at, {_pick(scols, 'title')}, {_pick(scols, 'parent_session_id')}"
        if session:
            # one session, or several ids joined by commas (oldest first, whatever order they came in)
            ids = list(dict.fromkeys(i.strip() for i in session.split(",") if i.strip()))[:MAX_TRACE_SESSIONS]
            srows = con.execute(f"SELECT {fields} FROM sessions WHERE id IN ({','.join('?' * len(ids))}) ORDER BY started_at, id", ids).fetchall() if ids else []
            if not srows:
                raise HTTPException(status_code=404, detail="session not found")
        else:
            where, args = _session_filter(scols, days, include)
            msg = " AND COALESCE(message_count, 0) > 0" if "message_count" in scols else ""
            srows = con.execute(f"SELECT {fields} FROM sessions WHERE {where}{msg} ORDER BY started_at DESC LIMIT ?", [*args, n]).fetchall()
        out, total, truncated = [], 0, False
        for s in srows:
            room = MAX_TRACE_EVENTS - total
            if room <= 0:
                truncated = True
                break
            events, more = _trace_rows(con, mcols, s["id"], min(per, room), previews, result_previews)
            truncated = truncated or more
            total += len(events)
            children = []
            if "parent_session_id" in scols:  # the delegation tree, one level: sessions this one spawned
                children = [{"id": c["id"], "title": _clip(c["title"], 80), "source": c["source"], "started": c["started_at"]}
                            for c in con.execute(f"SELECT id, {_pick(scols, 'title')}, source, started_at FROM sessions WHERE parent_session_id = ? ORDER BY started_at LIMIT 50", [s["id"]])]
            out.append({"id": s["id"], "title": _clip(s["title"], 120), "source": s["source"] or "unknown", "model": s["model"] or "",
                        "started": s["started_at"], "parent": s["parent_session_id"], "children": children, "events": events, "more": more})
        return {"sessions": out, "events": total, "truncated": truncated, "hasStore": True}
    finally:
        con.close()


@router.get("/traces")
async def traces(session: str = "", n: int = 12, days: int = 30, include: str = "", previews: str = "0", per: int = 400):
    # previews: 1 = every event's text preview; results = tool results only (what a tool returned, never what a
    # person or the model wrote); failures = only the tool results that read as failed (the error lines)
    p = str(previews).strip().lower()
    return await asyncio.to_thread(_traces, session[:4000], _clamp(n, 1, MAX_TRACE_SESSIONS, 12), _clamp(days, 0, 36500, 30), include[:60],
                                   p in ("1", "true", "all"), _clamp(per, 10, 2000, 400), True if p == "results" else "failures" if p == "failures" else False)
