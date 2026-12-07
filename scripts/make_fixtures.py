"""Regenerate test/fixtures/*.json: the backend's answers for a synthetic seeded home.

    <hermes python> scripts/make_fixtures.py [name ...]      (names limit which fixtures are rewritten, e.g. links)

Seeds a temp HERMES_HOME (scripts/seed_home.py, fixed seed, invented names), calls every route once and
writes the payloads the frontend tests and the offline preview read. Nothing real is read.
"""
from __future__ import annotations

import importlib.util
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CALLS = {
    "status": "/status",
    "graph": "/graph",
    "sessions": "/sessions?days=0&limit=5000",
    "tools": "/tools?days=0&previews=1",
    "traces": "/traces?days=0&previews=1",
    "links": "/links?days=0",
}


def main() -> None:
    home = Path(tempfile.mkdtemp(prefix="matlas-fixture-"))
    env = {**os.environ, "HERMES_HOME": str(home)}
    out = subprocess.run([sys.executable, str(ROOT / "scripts" / "seed_home.py"), "--home", str(home), "--sessions", "300"],
                         capture_output=True, text=True, env=env)
    if out.returncode != 0:
        raise SystemExit(out.stderr[-2000:])
    os.environ["HERMES_HOME"] = str(home)
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    spec = importlib.util.spec_from_file_location("memory_atlas_plugin_api", ROOT / "dashboard" / "plugin_api.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    app = FastAPI()
    app.include_router(mod.router, prefix="/api/plugins/memory-atlas")
    client = TestClient(app)
    dest = ROOT / "test" / "fixtures"
    dest.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    for name, path in CALLS.items():
        if only and name not in only:
            continue
        r = client.get("/api/plugins/memory-atlas" + path)
        r.raise_for_status()
        data = r.json()
        (dest / f"{name}.json").write_text(json.dumps(data, separators=(",", ":"), sort_keys=True) + "\n")
        print(name, len(json.dumps(data)))
    if only:
        return
    graph = json.loads((dest / "graph.json").read_text())
    texts = {}
    for n in graph["nodes"][:12] + [n for n in graph["nodes"] if n.get("kind") == "memory"][:6]:
        r = client.get("/api/plugins/memory-atlas/node", params={"id": n["id"]})
        if r.status_code == 200:
            texts[n["id"]] = r.json()
    (dest / "nodes.json").write_text(json.dumps(texts, separators=(",", ":"), sort_keys=True) + "\n")
    print("nodes", len(texts))


if __name__ == "__main__":
    main()
