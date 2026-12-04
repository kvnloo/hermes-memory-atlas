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

How it stays fast (measurements and the reasoning are in PERF.md):
  * one held read-only connection, behind a lock, instead of one per request
  * every response is cached in process, serialised once, and keyed on what it was built from: the session
    store's file stamps + SQLite's data_version, the skill tree's file stamps, .usage.json and the memory files.
    Nothing is served past a change, and nothing is recomputed without one (no time-to-live guessing)
  * ETag / If-None-Match: an unchanged data set answers 304 with no body; larger bodies are stored gzipped too
  * each skill file is read once per change; /tools and /traces read only the columns and rows they use
"""
from __future__ import annotations

import asyncio
import gzip
import hashlib
import json
import os
import re
import sqlite3
import threading
import time
from collections import OrderedDict
from contextlib import contextmanager
from heapq import heappush, heappushpop
from pathlib import Path
from typing import Any, Callable, Iterator, Optional

from fastapi import APIRouter, HTTPException, Request, Response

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
CACHE_ENTRIES = 48           # cached responses kept (least recently used goes first)
CACHE_BYTES = 48 << 20       # ... and their total size
GZIP_MIN = 1024              # bodies at least this long are also kept gzipped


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


class _Store:
    """The one held connection to state.db: read-only, shared by the worker threads behind a lock.

    Opening a connection per request cost more than most of the queries (open + schema parse + two table_info
    calls). SQLite serialises readers of one connection anyway, and every answer is cached, so one is enough.
    No mmap: another process truncating the file (a VACUUM) under a mapping would crash the host app.
    """

    def __init__(self) -> None:
        self.lock = threading.RLock()
        self.key: Any = None
        self.con: Optional[sqlite3.Connection] = None
        self.cols: dict[str, set[str]] = {}
        self.schema: Any = None

    def close(self) -> None:
        with self.lock:
            if self.con is not None:
                try:
                    self.con.close()
                except sqlite3.Error:
                    pass
            self.key, self.con, self.cols, self.schema = None, None, {}, None

    def open(self) -> Optional[sqlite3.Connection]:
        path = get_hermes_home() / "state.db"
        try:
            st = path.stat()
        except OSError:
            self.close()
            return None
        key = (str(path), st.st_dev, st.st_ino)
        if self.con is None or self.key != key:  # first use, another home, or the file was replaced
            self.close()
            con = sqlite3.connect(_db_uri(path), uri=True, timeout=2.0, check_same_thread=False)
            con.row_factory = sqlite3.Row
            con.execute("PRAGMA query_only = ON")
            con.execute("PRAGMA cache_size = -16384")  # 16 MB of pages stay in this process between requests
            con.execute("PRAGMA temp_store = MEMORY")
            self.key, self.con = key, con
        return self.con

    def version(self) -> Any:
        """SQLite's own change counter for this connection: it moves when any other connection commits."""
        with self.lock:
            try:
                con = self.open()
                return None if con is None else con.execute("PRAGMA data_version").fetchone()[0]
            except sqlite3.Error:
                self.close()
                return None


_STORE = _Store()


@contextmanager
def _db() -> Iterator[Optional[sqlite3.Connection]]:
    """The held connection (None when this home has no state.db). It is not closed after use."""
    with _STORE.lock:
        try:
            yield _STORE.open()
        except sqlite3.Error:
            _STORE.close()  # a damaged or swapped file: start clean on the next request
            raise


def _connect() -> Optional[sqlite3.Connection]:
    with _STORE.lock:
        return _STORE.open()


def _cols(con: sqlite3.Connection, table: str) -> set[str]:
    """Column names of a table, remembered until the schema changes (PRAGMA schema_version)."""
    try:
        ver = con.execute("PRAGMA schema_version").fetchone()[0]
        if ver != _STORE.schema:
            _STORE.schema, _STORE.cols = ver, {}
        if table not in _STORE.cols:
            _STORE.cols[table] = {r[1] for r in con.execute(f"PRAGMA table_info({table})")}
        return _STORE.cols[table]
    except sqlite3.Error:
        return set()


# --- what a response was built from, and the cache keyed on it ----------------------------------

def _stamp(path: Path) -> Any:
    try:
        st = os.stat(path)
        return (st.st_mtime_ns, st.st_size, st.st_ino)
    except OSError:
        return None


def _sig_db() -> Any:
    """The session store's state: file stamps of state.db and its WAL, plus SQLite's data_version."""
    db = get_hermes_home() / "state.db"
    return (_stamp(db), _stamp(db.with_name("state.db-wal")), _STORE.version())


class _Tree:
    """The skill files of the home and a stamp of them. Finding them is a walk of the tree, so a walk is reused
    for a moment: at most 20x as long as the walk itself took (and never more than 2 s), which keeps checking the
    tree under 5% of the time however many skills there are. Everything else is checked on every request."""

    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.home: Any = None
        self.at = self.hold = 0.0
        self.files: list[Path] = []
        self.sig: Any = None

    def read(self) -> tuple[list[Path], Any]:
        home = get_hermes_home()
        with self.lock:
            now = time.monotonic()
            if self.home != home or now - self.at >= self.hold:
                t0 = time.perf_counter()
                root = home / "skills"
                files = sorted(root.rglob("SKILL.md")) if root.is_dir() else []
                files = [md for md in files if not any(p.startswith(".") for p in md.relative_to(root).parts)]
                self.files, self.sig = files, hashlib.blake2s(repr([(str(md), _stamp(md)) for md in files]).encode(), digest_size=8).hexdigest()
                self.home, self.at, self.hold = home, time.monotonic(), min(2.0, 20 * (time.perf_counter() - t0))
            return self.files, self.sig


_TREE = _Tree()


def _sig_skills() -> Any:
    home = get_hermes_home()
    return (_TREE.read()[1], _stamp(home / "skills" / ".usage.json"), _stamp(home / "memories" / "MEMORY.md"), _stamp(home / "memories" / "USER.md"))


_SIGS: dict[str, Callable[[], Any]] = {"db": _sig_db, "skills": _sig_skills}
_HINT = threading.local()  # set by a windowed query: the moment its answer stops being right with no data change


def _valid_until(days: int, oldest: Any) -> None:
    """A "last N days" answer changes by itself when its oldest session leaves the window: remember when."""
    if days > 0 and oldest:
        _HINT.until = min(getattr(_HINT, "until", float("inf")), float(oldest) + days * DAY)


class _Entry:
    __slots__ = ("sig", "until", "body", "gz", "etag", "ms")

    def __init__(self, sig: Any, until: float, body: bytes, ms: float) -> None:
        self.sig, self.until, self.body, self.ms = sig, until, body, ms
        self.gz = gzip.compress(body, 6, mtime=0) if len(body) >= GZIP_MIN else None
        self.etag = '"' + hashlib.blake2s(body, digest_size=10).hexdigest() + '"'

    @property
    def size(self) -> int:
        return len(self.body) + len(self.gz or b"")


class _Cache:
    """Responses by (route, parameters), least recently used out first.

    The key space is small (five routes x the few settings the page can send) and a data change makes every
    entry of a source stale at once, so there is no frequency signal for a cleverer policy to use: the bound is
    only a memory guard, and an ordered dict gives O(1) get, put and evict.
    """

    def __init__(self, entries: int, size: int) -> None:
        self.max, self.max_bytes, self.bytes = entries, size, 0
        self.d: "OrderedDict[Any, _Entry]" = OrderedDict()
        self.lock = threading.Lock()
        self.flights: dict[Any, threading.Lock] = {}
        self.hits = self.misses = 0

    def get(self, key: Any, sig: Any) -> Optional[_Entry]:
        with self.lock:
            e = self.d.get(key)
            if e is None or e.sig != sig or time.time() >= e.until:
                return None
            self.d.move_to_end(key)
            return e

    def put(self, key: Any, e: _Entry) -> None:
        with self.lock:
            old = self.d.pop(key, None)
            self.bytes += e.size - (old.size if old else 0)
            self.d[key] = e
            while self.d and (len(self.d) > self.max or self.bytes > self.max_bytes) and next(iter(self.d)) != key:
                self.bytes -= self.d.popitem(last=False)[1].size

    def flight(self, key: Any) -> threading.Lock:
        """One lock per key: the same request arriving twice at once is computed once (the second waits, then hits)."""
        with self.lock:
            return self.flights.setdefault(key, threading.Lock())

    def clear(self) -> None:
        with self.lock:
            self.d.clear()
            self.bytes = 0


_CACHE = _Cache(CACHE_ENTRIES, CACHE_BYTES)


def _entry(key: tuple, deps: tuple[str, ...], compute: Callable[[], Any]) -> tuple[_Entry, bool]:
    """The cached response for a key if what it was built from is unchanged, else a freshly computed one."""
    sig = (str(get_hermes_home()), *(_SIGS[d]() for d in deps))
    e = _CACHE.get(key, sig)
    if e is not None:
        _CACHE.hits += 1
        return e, True
    with _CACHE.flight(key):
        e = _CACHE.get(key, sig)
        if e is not None:
            _CACHE.hits += 1
            return e, True
        _HINT.until = float("inf")
        t0 = time.perf_counter()
        payload = compute()
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        e = _Entry(sig, _HINT.until, body, (time.perf_counter() - t0) * 1000)
        _CACHE.put(key, e)
        _CACHE.misses += 1
        return e, False


def _respond(request: Optional[Request], key: tuple, deps: tuple[str, ...], compute: Callable[[], Any]) -> Response:
    t0 = time.perf_counter()
    e, hit = _entry(key, deps, compute)
    headers = {"ETag": e.etag, "Cache-Control": "private, no-cache", "Vary": "Accept-Encoding",
               "Server-Timing": f'atlas;dur={(time.perf_counter() - t0) * 1000:.1f};desc="{"hit" if hit else "miss"}"', "X-Body-Bytes": str(len(e.body))}
    h = request.headers if request is not None else {}
    if e.etag in (h.get("if-none-match") or ""):
        return Response(status_code=304, headers=headers)
    if e.gz is not None and "gzip" in (h.get("accept-encoding") or ""):
        return Response(content=e.gz, media_type="application/json", headers={**headers, "Content-Encoding": "gzip"})
    return Response(content=e.body, media_type="application/json", headers=headers)


_WARM = threading.Event()


def warm(everything: bool = False) -> None:
    """Build the answers a first page load asks for, off the request path. The first request starts this in the
    background for /status and /graph (the graph's first build imports the learning-graph builder, which is slow
    once); scripts/serve.py calls it with everything=True at start-up."""
    jobs: list[tuple[tuple, tuple[str, ...], Callable[[], Any]]] = [(("status",), ("db", "skills"), _status), (("graph",), ("skills",), _graph)]
    if everything:
        for days in (30, 0):
            jobs += [(("sessions", days, "", 5000, 0), ("db",), lambda d=days: _sessions(d, "", 5000, 0)),
                     (("links", days, ""), ("db", "skills"), lambda d=days: _links(d, "")),
                     (("tools", days, "", 400, False, 8), ("db",), lambda d=days: _tools(d, "", 400, False, 8)),
                     (("traces", "", 12, days, "", False, 400, False), ("db",), lambda d=days: _traces("", 12, d, "", False, 400, False))]
    for key, deps, fn in jobs:
        try:
            _entry(key, deps, fn)
        except Exception:
            pass  # warming is best effort: the request path reports the real error


def _warm_once() -> None:
    if not _WARM.is_set():
        _WARM.set()
        threading.Thread(target=warm, name="memory-atlas-warm", daemon=True).start()


async def _serve(request: Request, key: tuple, deps: tuple[str, ...], compute: Callable[[], Any]) -> Response:
    _warm_once()
    return await asyncio.to_thread(_respond, request, key, deps, compute)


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


_WS = re.compile(r"\s+")


def _clip(text: Any, n: int) -> str:
    s = _WS.sub(" ", str(text or "")).strip()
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


_TOOLSETS: dict[str, str] = {}


def _toolset_of(name: str) -> str:
    """The tool's toolset, remembered per name (a tool does not change toolset while the app runs)."""
    got = _TOOLSETS.get(name)
    if got is None:
        if len(_TOOLSETS) > 20_000:
            _TOOLSETS.clear()
        got = _TOOLSETS[name] = _toolset_lookup(name)
    return got


def _toolset_lookup(name: str) -> str:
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
    try:
        with _db() as con:
            if con is None:
                return out
            # one pass over the started_at index answers all three
            row = con.execute("SELECT COUNT(*), MIN(started_at), MAX(started_at) FROM sessions").fetchone()
            out["hasStore"], out["sessions"], out["first"], out["last"] = True, row[0], row[1], row[2]
    except sqlite3.Error as e:
        out["hasStore"], out["error"] = False, type(e).__name__
    return out


@router.get("/status")
async def status(request: Request):
    return await _serve(request, ("status",), ("db", "skills"), _status)


# --- /graph and /node: skills + memories ------------------------------------------------------

def _frontmatter(text: str) -> dict[str, str]:
    m = re.match(r"^\ufeff?---\s*\n(.*?)\n---\s*(\n|$)", text, re.S)
    out: dict[str, str] = {}
    for line in (m.group(1).splitlines() if m else []):
        k, sep, v = line.partition(":")
        if sep and k.strip() and not k.startswith((" ", "\t", "-")):
            out[k.strip()] = v.strip().strip("\"'")
    return out


_FM: dict[str, tuple[Any, dict[str, str]]] = {}  # SKILL.md path -> (file stamp, frontmatter): a file is read once per change


def _front(md: Path) -> Optional[dict[str, str]]:
    key, stamp = str(md), _stamp(md)
    hit = _FM.get(key)
    if hit is not None and hit[0] == stamp and stamp is not None:
        return hit[1]
    try:
        fm = _frontmatter(md.read_text(encoding="utf-8-sig", errors="replace")[:4000])
    except OSError:
        return None
    if len(_FM) > 4 * MAX_SKILLS:
        _FM.clear()
    _FM[key] = (stamp, fm)
    return fm


def _skill_files() -> dict[str, Path]:
    """name -> SKILL.md under <home>/skills (dot-directories skipped), capped."""
    out: dict[str, Path] = {}
    for md in _TREE.read()[0]:
        fm = _front(md)
        if fm is None:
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
        fm = _front(md)
        try:
            st = md.stat()
        except OSError:
            continue
        if fm is None:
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
async def graph(request: Request):
    return await _serve(request, ("graph",), ("skills",), _graph)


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
async def node(request: Request, id: str):
    return await _serve(request, ("node", id[:300]), ("skills",), lambda: _node(id[:300]))


# --- /sessions -------------------------------------------------------------------------------

def _window(con: sqlite3.Connection, days: int) -> None:
    """A "last N days" answer stops being right by itself when its oldest session leaves the window. That moment
    comes off the started_at index alone (one seek, no session row read). It ignores the other filters, so it can
    only be early, never late."""
    if days > 0:
        _valid_until(days, con.execute("SELECT MIN(started_at) FROM sessions WHERE started_at >= ?", [time.time() - days * DAY]).fetchone()[0])


def _sessions(days: int, include: str, limit: int, offset: int) -> dict[str, Any]:
    with _db() as con:
        if con is None:
            return {"sessions": [], "total": 0, "limit": limit, "offset": offset, "hasStore": False}
        cols = _cols(con, "sessions")
        where, args = _session_filter(cols, days, include)
        _window(con, days)
        fields = ", ".join(["id", "source", _pick(cols, "model"), "started_at", _pick(cols, "ended_at"), _pick(cols, "last_activity_at"),
                            _pick(cols, "title"), _pick(cols, "message_count", "0"), _pick(cols, "tool_call_count", "0"),
                            _pick(cols, "input_tokens", "0"), _pick(cols, "output_tokens", "0"), _pick(cols, "estimated_cost_usd"),
                            _pick(cols, "actual_cost_usd"), _pick(cols, "parent_session_id"), _pick(cols, "tool_names"),
                            _pick(cols, "end_reason"), _pick(cols, "hidden", "0"), _pick(cols, "archived", "0"), _pick(cols, "pinned", "0")])
        rows = con.execute(f"SELECT {fields} FROM sessions WHERE {where} ORDER BY started_at DESC LIMIT ? OFFSET ?", [*args, limit, offset]).fetchall()
        # The total: a page that is not full is the whole answer. Only a full page needs the count, and the count
        # has to read every matching session row (no index holds source, parent and hidden together).
        total = len(rows) if offset == 0 and len(rows) < limit else con.execute(f"SELECT COUNT(*) FROM sessions WHERE {where}", args).fetchone()[0]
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


@router.get("/sessions")
async def sessions(request: Request, days: int = 30, include: str = "", limit: int = 1000, offset: int = 0):
    a = (_clamp(days, 0, 36500, 30), include[:60], _clamp(limit, 1, MAX_SESSIONS, 1000), _clamp(offset, 0, 10**7, 0))
    return await _serve(request, ("sessions", *a), ("db",), lambda: _sessions(*a))


# --- /tools ----------------------------------------------------------------------------------

class _Tool:
    """Running totals for one tool. recent is a min-heap of the newest `keep` calls (oldest on top), so a call is
    kept or dropped in O(log keep) and the answer does not depend on the order the sessions were read in."""
    __slots__ = ("name", "calls", "results", "errors", "refused", "last", "first", "sessions", "recent")

    def __init__(self, name: str) -> None:
        self.name, self.calls, self.results, self.errors, self.refused = name, 0, 0, 0, 0
        self.last, self.first, self.sessions, self.recent = 0.0, None, set(), []


def _tools(days: int, include: str, max_sessions: int, previews: bool, recent: int) -> dict[str, Any]:
    with _db() as con:
        if con is None:
            return {"tools": [], "sessionsScanned": 0, "rowsScanned": 0, "truncated": False, "hasStore": False}
        scols, mcols = _cols(con, "sessions"), _cols(con, "messages")
        where, args = _session_filter(scols, days, include)
        _window(con, days)
        srows = con.execute(f"SELECT id, {_pick(scols, 'title')} FROM sessions WHERE {where} ORDER BY started_at DESC LIMIT ?", [*args, max_sessions]).fetchall()
        titles = {r[0]: r[1] for r in srows}
        ids = list(titles)
        disp = "effect_disposition" if "effect_disposition" in mcols else "NULL"
        # One statement per 400 sessions, each an index range on (session_id, id): the rows of a session arrive in
        # id order (a result after its call) and nothing is sorted. Only what the totals need is read: the head of
        # a tool result (its outcome) and the calls of an assistant row; assistant and user text is never loaded.
        q = ("SELECT session_id, role, tool_name, tool_call_id, timestamp, CASE WHEN role = 'tool' THEN NULL ELSE tool_calls END, "
             f"CASE WHEN role = 'tool' THEN substr(content, 1, 400) END, CASE WHEN role = 'tool' THEN {disp} END "
             "FROM messages WHERE session_id IN (%s) AND (role = 'tool' OR tool_calls IS NOT NULL) ORDER BY session_id, id LIMIT ?")
        tools: dict[str, _Tool] = {}
        by_call: dict[str, tuple[str, Optional[list]]] = {}  # call id -> (tool name, its entry in recent while kept)
        rows_read, seq = 0, 0
        cur = con.cursor()
        cur.row_factory = None  # plain tuples: this loop is the hot one
        try:
            for i in range(0, len(ids), 400):
                if rows_read >= MAX_SCAN_ROWS:
                    break
                chunk = ids[i:i + 400]
                by_call.clear()  # a call and its result are in the same session, and a chunk holds whole sessions
                for sid, role, tool_name, call_id, ts, raw_calls, head, d in cur.execute(q % ",".join("?" * len(chunk)), [*chunk, MAX_SCAN_ROWS - rows_read]):
                    rows_read += 1
                    if role != "tool":
                        for c in _calls(raw_calls):
                            name = c["name"]
                            t = tools.get(name)
                            if t is None:
                                t = tools[name] = _Tool(name)
                            t.calls += 1
                            if ts:
                                if ts > t.last:
                                    t.last = ts
                                if t.first is None or ts < t.first:
                                    t.first = ts
                            t.sessions.add(sid)
                            seq += 1
                            item = [ts or 0, seq, sid, c["args"], None]  # arguments are parsed only for the calls that stay
                            kept: Optional[list] = item
                            if len(t.recent) < recent:
                                heappush(t.recent, item)
                            elif heappushpop(t.recent, item) is item:
                                kept = None
                            if c["id"]:
                                by_call[c["id"]] = (name, kept)
                    else:
                        hit = by_call.get(call_id or "")
                        name = tool_name or (hit[0] if hit else None)
                        if not name:
                            continue
                        t = tools.get(name)
                        if t is None:
                            t = tools[name] = _Tool(name)
                        o = _outcome(head, d)
                        t.results += 1
                        if o == "error":
                            t.errors += 1
                        elif o == "refused":
                            t.refused += 1
                        if ts and ts > t.last:
                            t.last = ts
                        t.sessions.add(sid)
                        if hit and hit[1] is not None:
                            hit[1][4] = o
        finally:
            cur.close()
    out = []
    for t in tools.values():
        n = max(t.calls, t.results)
        newest = sorted(t.recent, key=lambda it: (it[0], it[1]), reverse=True)
        out.append({"name": t.name, "toolset": _toolset_of(t.name), "calls": n, "results": t.results, "errors": t.errors,
                    "refused": t.refused, "failRate": (t.errors + t.refused) / t.results if t.results else None,
                    "last": t.last or None, "first": t.first, "sessions": len(t.sessions),
                    "recent": [{"t": it[0] or None, "session": it[2], "title": _clip(titles.get(it[2]), 80), "args": _arg_summary(it[3], previews), "outcome": it[4]} for it in newest]})
    out.sort(key=lambda x: -x["calls"])
    return {"tools": out[:1500], "sessionsScanned": len(ids), "rowsScanned": rows_read, "truncated": rows_read >= MAX_SCAN_ROWS or len(ids) >= max_sessions,
            "outcomeNote": "ok / error / refused are inferred from the stored result text", "hasStore": True}


@router.get("/tools")
async def tools(request: Request, days: int = 30, include: str = "", sessions: int = 400, previews: int = 0, recent: int = 8):
    a = (_clamp(days, 0, 36500, 30), include[:60], _clamp(sessions, 1, MAX_SCAN_SESSIONS, 400), bool(previews), _clamp(recent, 1, 20, 8))
    return await _serve(request, ("tools", *a), ("db",), lambda: _tools(*a))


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
    with _db() as con:
        if con is None:
            return {"sessions": [], "events": 0, "truncated": False, "hasStore": False}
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
            _window(con, days)
            msg = " AND COALESCE(message_count, 0) > 0" if "message_count" in scols else ""
            srows = con.execute(f"SELECT {fields} FROM sessions WHERE {where}{msg} ORDER BY started_at DESC LIMIT ?", [*args, n]).fetchall()
        # the delegation tree, one level: the sessions these ones spawned, in ONE statement (it was one per session)
        kids: dict[str, list[dict[str, Any]]] = {}
        if "parent_session_id" in scols and srows:
            sids = [s["id"] for s in srows]
            for c in con.execute(f"SELECT parent_session_id AS p, id, {_pick(scols, 'title')}, source, started_at FROM sessions "
                                 f"WHERE parent_session_id IN ({','.join('?' * len(sids))}) ORDER BY started_at", sids):
                group = kids.setdefault(c["p"], [])
                if len(group) < 50:
                    group.append({"id": c["id"], "title": _clip(c["title"], 80), "source": c["source"], "started": c["started_at"]})
        out, total, truncated = [], 0, False
        for s in srows:
            room = MAX_TRACE_EVENTS - total
            if room <= 0:
                truncated = True
                break
            events, more = _trace_rows(con, mcols, s["id"], min(per, room), previews, result_previews)
            truncated = truncated or more
            total += len(events)
            out.append({"id": s["id"], "title": _clip(s["title"], 120), "source": s["source"] or "unknown", "model": s["model"] or "",
                        "started": s["started_at"], "parent": s["parent_session_id"], "children": kids.get(s["id"], []), "events": events, "more": more})
        return {"sessions": out, "events": total, "truncated": truncated, "hasStore": True}


@router.get("/traces")
async def traces(request: Request, session: str = "", n: int = 12, days: int = 30, include: str = "", previews: str = "0", per: int = 400):
    # previews: 1 = every event's text preview; results = tool results only (what a tool returned, never what a
    # person or the model wrote); failures = only the tool results that read as failed (the error lines)
    p = str(previews).strip().lower()
    a = (session[:4000], _clamp(n, 1, MAX_TRACE_SESSIONS, 12), _clamp(days, 0, 36500, 30), include[:60],
         p in ("1", "true", "all"), _clamp(per, 10, 2000, 400), True if p == "results" else "failures" if p == "failures" else False)
    return await _serve(request, ("traces", *a), ("db",), lambda: _traces(*a))


# --- /links: recorded connections between sessions, skills and refused attempts -------------------
#
# The edges of the typed graph the page builds with the engine's graph.js. Every edge carries the row it came
# from (a session row, a message id, a SKILL.md path) and a tier that says how strong the evidence is. Nothing here
# is inferred from timing or text similarity: a missing link stays missing ("not recorded"), never a guess.
#   spawned_by  child session -> parent session    sessions.parent_session_id                          Recorded
#   loaded      session -> skill                   a skill_view tool call (first message id, count)    Recorded
#   declares    skill -> skill                     related_skills in the author's SKILL.md             Declared
#   holds       session -> attempt                 the tool result's message id                        Recorded
#   refused_by  attempt -> guard rule              the result text begins BLOCKED (quoted)             Recorded
#   retries     later attempt -> earlier attempt   same tool, identical arguments, after a flagged     Order
#               result in the same session (it says the call was repeated, not that the task failed)
# "Flagged" is a reading of the stored result (error field, non-zero exit code, success false), not a verdict.

REDACTED_SKILLS = frozenset({"custom-skill"})  # the public demo's stand-in for a skill that is not bundled: opaque, never a node to route through
HUB_SHARE = 0.15                                # a skill loaded by more than this share of sessions connects everything: marked hub
MAX_ATTEMPTS = 3000


def _related(md: Path) -> list[str]:
    """related_skills of one SKILL.md (inline list or a block list), wherever it sits in the frontmatter."""
    try:
        head = md.read_text(encoding="utf-8-sig", errors="replace")[:4000]
    except OSError:
        return []
    m = re.match(r"^\ufeff?---\s*\n(.*?)\n---\s*(\n|$)", head, re.S)
    fm = m.group(1) if m else ""
    hit = re.search(r"^([ \t]*)related_skills[ \t]*:[ \t]*(.*)$", fm, re.M)
    if not hit:
        return []
    rest = hit.group(2).strip()
    if rest.startswith("["):
        names = rest.strip("[]").split(",")
    else:
        names, indent = [], len(hit.group(1))
        for line in fm[hit.end():].splitlines():
            s = line.strip()
            if not s:
                continue
            if len(line) - len(line.lstrip()) < indent or not s.startswith("-"):
                break
            names.append(s.lstrip("- "))
    out: list[str] = []
    for n in names:
        n = n.strip().strip("\"'")
        if n and n not in out:
            out.append(n)
    return out


def _flag(content: Any) -> Optional[str]:
    """None = not flagged or unreadable; 'blocked' = the result's error begins BLOCKED; 'error' = another structured failure."""
    s = content if isinstance(content, str) else ""
    if not s.startswith("{"):
        return None
    try:
        obj = json.loads(s)
    except ValueError:
        # a result cut at the read limit is not valid JSON: read only what its head states outright
        if re.match(r'^\{\s*("status"\s*:\s*"error"\s*,\s*)?"error"\s*:\s*"\s*BLOCKED', s, re.I):
            return "blocked"
        if re.search(r'"success"\s*:\s*false|"exit_code"\s*:\s*-?[1-9]\d*\s*[,}]', s[:1500]) or re.match(r'^\{\s*"error"\s*:\s*"[^"]', s):
            return "error"
        return None
    if not isinstance(obj, dict):
        return None
    err = obj.get("error")
    if isinstance(err, str) and err.lstrip().upper().startswith("BLOCKED"):
        return "blocked"
    code = obj.get("exit_code")
    if (err not in (None, "", False)) or (isinstance(code, int) and not isinstance(code, bool) and code != 0) or obj.get("success") is False:
        return "error"
    return None


def _rule_key(tool: str, content: str) -> tuple[str, str]:
    try:
        text = str(json.loads(content).get("error") or "")
    except (ValueError, AttributeError):
        text = content
    body = _WS.sub(" ", text.split(":", 1)[-1]).strip()
    return f"rule:{tool}:{hashlib.blake2s(body[:80].lower().encode(), digest_size=4).hexdigest()}", _clip(body, 90)


def _links(days: int, include: str) -> dict[str, Any]:
    nodes: dict[str, dict[str, Any]] = {}
    edges: list[dict[str, Any]] = []
    per: dict[str, dict[str, int]] = {}
    cov: dict[str, Any] = {"sessions": 0, "parents": 0, "children": 0, "skill_calls": 0, "redacted_calls": 0, "results": 0, "flagged": 0, "blocked": 0,
                          "declarations": 0, "missing_targets": 0, "attempts": 0, "retries": 0, "classifiable": 0, "own_parents": 0}
    files = _skill_files()
    meta, usage = _skill_meta(files), _usage()
    loads: dict[tuple[str, str], list[Any]] = {}
    with _db() as con:
        sids: list[str] = []
        cols: set[str] = set()
        if con is not None:
            cols = _cols(con, "sessions")
            where, args = _session_filter(cols, days, include)
            _window(con, days)
            sids = [r[0] for r in con.execute(f"SELECT id FROM sessions WHERE {where}", args)]
        cov["sessions"] = len(sids)
        sset = set(sids)
        if con is not None and sids and "parent_session_id" in cols:
            # children are looked up from the parents in the window, whatever the subagent switch hides
            for i in range(0, len(sids), 400):
                part = sids[i:i + 400]
                for r in con.execute(f"SELECT id, parent_session_id, source, title FROM sessions WHERE parent_session_id IN ({','.join('?' * len(part))})", part):
                    cov["children"] += 1
                    if r["id"] not in sset:
                        nodes[r["id"]] = {"id": r["id"], "type": "session", "label": _clip(r["title"], 80) or f"Session {str(r['id'])[-6:]}", "state": "off-map", "source": r["source"]}
                    edges.append({"from": r["id"], "to": r["parent_session_id"], "type": "spawned_by", "tier": "Recorded",
                                  "evidence": f"sessions.parent_session_id of {r['id']}", "src": {"row": "sessions", "id": r["id"]}, "n": 1})
        if con is not None and sids and "parent_session_id" in cols:
            # a mapped session's own parent, even when the parent is outside the window or filtered out of the map
            have = {(e["from"], e["to"]) for e in edges if e["type"] == "spawned_by"}
            for i in range(0, len(sids), 400):
                part = sids[i:i + 400]
                for r in con.execute(f"SELECT s.id, s.parent_session_id, p.source AS psource, p.title AS ptitle FROM sessions s LEFT JOIN sessions p ON p.id = s.parent_session_id WHERE s.id IN ({','.join('?' * len(part))}) AND s.parent_session_id IS NOT NULL", part):
                    if (r["id"], r["parent_session_id"]) in have:
                        continue
                    cov["own_parents"] += 1
                    if r["parent_session_id"] not in sset and r["parent_session_id"] not in nodes:
                        nodes[r["parent_session_id"]] = {"id": r["parent_session_id"], "type": "session", "label": _clip(r["ptitle"], 80) or f"Session {str(r['parent_session_id'])[-6:]}", "state": "off-map", "source": r["psource"]}
                    edges.append({"from": r["id"], "to": r["parent_session_id"], "type": "spawned_by", "tier": "Recorded",
                                  "evidence": f"sessions.parent_session_id of {r['id']}", "src": {"row": "sessions", "id": r["id"]}, "n": 1})
        flagged_sessions: set[str] = set()
        if con is not None and sids:
            for i in range(0, len(sids), 400):
                part = sids[i:i + 400]
                q = ",".join("?" * len(part))
                for r in con.execute(f"SELECT id, session_id, tool_calls FROM messages WHERE role='assistant' AND tool_calls LIKE '%skill_view%' AND session_id IN ({q}) ORDER BY id", part):
                    for c in _calls(r["tool_calls"]):
                        if c["name"] != "skill_view":
                            continue
                        try:
                            a = json.loads(c["args"]) if isinstance(c["args"], str) else c["args"]
                        except ValueError:
                            a = None
                        name = a.get("name") if isinstance(a, dict) else None
                        if not isinstance(name, str) or not name.strip():
                            continue
                        cov["skill_calls"] += 1
                        cov["redacted_calls"] += name.strip() in REDACTED_SKILLS
                        slot = loads.setdefault((r["session_id"], name.strip()), [r["id"], 0])
                        slot[1] += 1
                # results that read as failed: only those sessions get the attempt pass below
                for r in con.execute(f"SELECT session_id FROM messages WHERE role='tool' AND (content LIKE '{{%error%' OR content LIKE '%exit_code%' OR content LIKE '%\"success\": false%' OR content LIKE '%\"success\":false%') AND session_id IN ({q}) GROUP BY session_id", part):
                    flagged_sessions.add(r[0])
                n_res, n_struct = con.execute(f"SELECT COUNT(*), COALESCE(SUM(content LIKE '{{%'), 0) FROM messages WHERE role='tool' AND session_id IN ({q})", part).fetchone()
                cov["results"] += n_res
                cov["classifiable"] += n_struct  # results stored as structured JSON: the only ones a flag is read from
            fl = sorted(flagged_sessions)
            for i in range(0, len(fl), 100):
                part = fl[i:i + 100]
                rows = con.execute(f"SELECT id, session_id, role, tool_calls, tool_call_id, tool_name, substr(content, 1, 2000) AS content FROM messages WHERE session_id IN ({','.join('?' * len(part))}) AND role IN ('assistant','tool') ORDER BY session_id, id", part).fetchall()
                by: dict[str, list[Any]] = {}
                for r in rows:
                    by.setdefault(r["session_id"], []).append(r)
                for sid, msgs in by.items():
                    calls: dict[str, dict[str, Any]] = {}
                    seen: dict[tuple[str, str], dict[str, Any]] = {}  # (tool, arguments) -> the latest flagged attempt made with them
                    st = per.setdefault(sid, {"results": 0, "flagged": 0, "blocks": 0, "retries": 0})
                    for r in msgs:
                        if r["role"] == "assistant":
                            for c in _calls(r["tool_calls"]):
                                if c["id"]:
                                    a = c["args"] if isinstance(c["args"], str) else json.dumps(c["args"], sort_keys=True, default=str)
                                    calls[c["id"]] = {"tool": c["name"], "args": a, "mid": r["id"]}
                            continue
                        st["results"] += 1
                        call = calls.get(r["tool_call_id"] or "")
                        kind = _flag(r["content"])
                        key = (call["tool"], call["args"]) if call else None
                        prior = seen.get(key) if key else None
                        tool = r["tool_name"] or (call or {}).get("tool") or "tool"
                        node = f"attempt:{r['id']}"

                        def ensure(nid: str, rid: Any, state: str, tname: str) -> bool:
                            if nid in nodes:
                                return True
                            if cov["attempts"] >= MAX_ATTEMPTS:
                                return False
                            nodes[nid] = {"id": nid, "type": "attempt", "label": f"{tname} call, message {rid}", "state": state}
                            cov["attempts"] += 1
                            edges.append({"from": sid, "to": nid, "type": "holds", "tier": "Recorded", "evidence": f"result message {rid}", "src": {"message_id": rid}, "n": 1})
                            return True

                        if kind:
                            st["flagged"] += 1
                            st["blocks"] += kind == "blocked"
                        if kind == "blocked" and ensure(node, r["id"], kind, tool):
                            rid, label = _rule_key(tool, r["content"])
                            nodes.setdefault(rid, {"id": rid, "type": "rule", "label": label, "state": "quoted"})
                            edges.append({"from": node, "to": rid, "type": "refused_by", "tier": "Recorded", "evidence": f"result message {r['id']} begins BLOCKED", "src": {"message_id": r["id"]}, "n": 1})
                            cov["blocked"] += 1
                        # the same call, identical arguments, after a flagged result: a repeat (order only; it may have succeeded)
                        if prior is not None and ensure(prior["node"], prior["rid"], prior["state"], prior["tool"]) and ensure(node, r["id"], kind or "ok", tool):
                            st["retries"] += 1
                            cov["retries"] += 1
                            edges.append({"from": node, "to": prior["node"], "type": "retries", "tier": "Order",
                                          "evidence": f"same {key[0]} call, identical arguments, message {call['mid']} after result {prior['rid']}" + ("" if kind else ", result not flagged"),
                                          "src": {"message_id": call["mid"]}, "n": 1})
                        if key:
                            if kind:
                                seen[key] = {"node": node, "rid": r["id"], "state": kind, "tool": tool}
                            else:
                                seen.pop(key, None)
            cov["flagged"] = sum(v["flagged"] for v in per.values())
    # skills: loaded edges (one per session and skill), then the author's declarations
    viewed = {n for (_s, n) in loads}
    share: dict[str, set[str]] = {}
    for (s, n) in loads:
        share.setdefault(n, set()).add(s)
    for (s, n), (mid, count) in sorted(loads.items()):
        edges.append({"from": s, "to": f"skill:{n}", "type": "loaded", "tier": "Recorded", "evidence": f"skill_view at message {mid}" + (f", {count} times" if count > 1 else ""),
                      "src": {"message_id": mid}, "n": count})
        slot = per.setdefault(s, {"results": 0, "flagged": 0, "blocks": 0, "retries": 0})
        slot["skills"] = slot.get("skills", 0) + 1
    declared = {name: rel for name, md in files.items() if (rel := _related(md))}
    for name in set(meta) | viewed | set(declared):
        state = "redacted" if name in REDACTED_SKILLS else "installed" if name in meta else "viewed-only"
        used = _clamp((usage.get(name) or {}).get("use_count"), 0, 10**9, 0) if name in meta else None
        hub = cov["sessions"] > 0 and len(share.get(name, ())) > HUB_SHARE * cov["sessions"]
        nodes[f"skill:{name}"] = {"id": f"skill:{name}", "type": "skill", "label": name, "state": state, "hub": bool(hub),
                                  "m": {"loadSessions": len(share.get(name, ())), "declaresOut": len(declared.get(name, [])), "uses": used}}
    for name, rel in declared.items():
        rel_path = files[name].relative_to(get_hermes_home()).as_posix()
        for t in rel:
            cov["declarations"] += 1
            if f"skill:{t}" not in nodes:
                cov["missing_targets"] += 1
                nodes[f"skill:{t}"] = {"id": f"skill:{t}", "type": "skill", "label": t, "state": "missing", "hub": False, "m": {"loadSessions": 0}}
            edges.append({"from": f"skill:{name}", "to": f"skill:{t}", "type": "declares", "tier": "Declared", "evidence": f"{rel_path} related_skills", "src": {"path": rel_path}, "n": 1})
    cov["parents"] = len({e["to"] for e in edges if e["type"] == "spawned_by"})
    return {"nodes": list(nodes.values()), "edges": edges, "sessions": per, "coverage": cov, "hubShare": HUB_SHARE, "version": 1}


@router.get("/links")
async def links(request: Request, days: int = 30, include: str = ""):
    a = (_clamp(days, 0, 36500, 30), include[:60])
    return await _serve(request, ("links", *a), ("db", "skills"), lambda: _links(*a))
