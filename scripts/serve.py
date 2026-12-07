"""Serve the browser harness against a real Hermes home: the built preview page plus this plugin's own
backend routes, mounted where the desktop app mounts them (/api/plugins/memory-atlas/).

    HERMES_HOME=/path/to/home <hermes python> scripts/serve.py --port 8787
    open http://127.0.0.1:8787/?api=1

Binds to 127.0.0.1 only. Read-only: the routes are the plugin's GET routes and nothing else.
"""
from __future__ import annotations

import argparse
import importlib.util
import os
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def build_app():
    from fastapi import FastAPI
    from fastapi.staticfiles import StaticFiles

    spec = importlib.util.spec_from_file_location("memory_atlas_plugin_api", ROOT / "dashboard" / "plugin_api.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    app = FastAPI(title="Memory Atlas harness")
    app.include_router(mod.router, prefix="/api/plugins/memory-atlas")
    # build the answers a first page load asks for before anyone asks (the backend keeps them until the data changes)
    threading.Thread(target=mod.warm, args=(True,), name="memory-atlas-warm", daemon=True).start()
    dist = ROOT / "preview" / "dist"
    if not dist.is_dir():
        raise SystemExit("preview/dist is missing: run `npm run preview` first")
    app.mount("/", StaticFiles(directory=dist, html=True), name="preview")
    return app


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8787)
    ap.add_argument("--home", default=None, help="Hermes home to read (default: $HERMES_HOME)")
    a = ap.parse_args()
    if a.home:
        os.environ["HERMES_HOME"] = a.home
    if not os.environ.get("HERMES_HOME"):
        raise SystemExit("set HERMES_HOME or pass --home")
    import uvicorn

    uvicorn.run(build_app(), host="127.0.0.1", port=a.port, log_level="warning")


if __name__ == "__main__":
    main()
