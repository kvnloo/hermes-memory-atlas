"""Export every response the Memory Atlas UI can ask the plugin backend for, as static JSON, for the GitHub Pages demo.

    HERMES_HOME=<a COPY of a public-safe home> PYTHONPATH=<hermes checkout> <hermes python> scripts/export_static.py --out site/data

Calls the plugin_api functions directly (the same code the routes run) for each route x the parameter values the UI
requests (src/settings.js pathFor, src/ui/Card.jsx): every window, every include combination, text previews off and on,
every skill/memory node, every session's own trace. Identical payloads are stored once (content-addressed blobs);
index.json maps a canonical request key to a blob. preview/static-shim.js builds the same keys at runtime.
Read-only on the home; the home should be a copy with any session you do not want published already removed.
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import itertools
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WINDOWS = [7, 30, 90, 0]  # 0 = all time (the UI sends days=0 for "All time")
INCLUDES = [",".join(c) for n in range(4) for c in itertools.combinations(["cron", "hidden", "subagent"], n)]  # sorted names
PREVIEWS = ["0", "1"]


def load_api():
    spec = importlib.util.spec_from_file_location("memory_atlas_plugin_api", ROOT / "dashboard" / "plugin_api.py")
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = Path(a.out)
    (out / "b").mkdir(parents=True, exist_ok=True)
    api = load_api()
    index: dict[str, str] = {}
    seen: dict[str, str] = {}

    def put(key: str, payload) -> None:
        raw = json.dumps(payload, separators=(",", ":"), ensure_ascii=False, sort_keys=True)
        raw = raw.replace("/Volumes", "/mnt")  # git's own "mount point /Volumes" error text in a few tool results
        h = hashlib.sha1(raw.encode()).hexdigest()[:16]
        if h not in seen:
            (out / "b" / f"{h}.json").write_text(raw, encoding="utf-8")
            seen[h] = h
        index[key] = f"b/{h}.json"

    put("status", api._status())
    graph = api._graph()
    put("graph", graph)
    for n in graph["nodes"]:
        try:
            put(f"node?id={n['id']}", api._node(n["id"]))
        except Exception as e:  # a node that cannot be read is simply not exported
            print("skip node", n["id"], e)
    for m in graph.get("memory", []):
        mid = m.get("id") if isinstance(m, dict) else None
        if mid and f"node?id={mid}" not in index:
            try:
                put(f"node?id={mid}", api._node(mid))
            except Exception as e:
                print("skip memory", mid, e)

    for d, inc in itertools.product(WINDOWS, INCLUDES):
        put(f"sessions?days={d}&include={inc}&limit=5000", api._sessions(d, inc, 5000, 0))
        put(f"links?days={d}&include={inc}", api._links(d, inc))
        for p in PREVIEWS:
            put(f"tools?days={d}&include={inc}&previews={p}", api._tools(d, inc, 400, p == "1", 8))
            put(f"traces?days={d}&include={inc}&previews={p}", api._traces("", 12, d, inc, p == "1", 400))

    # every session's own trace (the card's mini timeline and the "show its trace" view); the backend ignores
    # days/include when a session is named, so the key carries only the session, previews and per
    con = sqlite3.connect(f"file:{api.get_hermes_home() / 'state.db'}?mode=ro", uri=True)
    ids = [r[0] for r in con.execute("SELECT id FROM sessions")]
    con.close()
    for sid in ids:
        for p in PREVIEWS:
            try:
                put(f"traces?session={sid}&previews={p}&per=400", api._traces(sid, 12, 30, "", p == "1", 400))
            except Exception as e:
                print("skip trace", sid, e)

    # each blob's length, so the page's loading bar can show bytes (a static host compresses, which hides the length)
    index["#bytes"] = {f"b/{h}.json": (out / "b" / f"{h}.json").stat().st_size for h in sorted(seen)}  # type: ignore[assignment]
    (out / "index.json").write_text(json.dumps(index, separators=(",", ":"), sort_keys=True), encoding="utf-8")
    size = sum(f.stat().st_size for f in out.rglob("*.json"))
    print(f"{len(index)} keys, {len(seen)} blobs, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
