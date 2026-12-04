"""Write test/fixtures/demo-links.json and demo-sessions.json from the public-safe demo home.

    HERMES_HOME=/path/to/demo-home <hermes python> scripts/make_demo_fixtures.py

The seeded fixtures are synthetic and thin (no skill loads, no related_skills); the demo home has real shapes: 11 recorded
parent links among 124 subagent sessions, skill_view calls with redacted names, BLOCKED guard results, related_skills.
The tests for lens / route / say run over these. Session text is clipped to titles; nothing else leaves the home.
"""
from __future__ import annotations

import importlib.util
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    if not os.environ.get("HERMES_HOME"):
        raise SystemExit("set HERMES_HOME to the demo home")
    spec = importlib.util.spec_from_file_location("memory_atlas_plugin_api", ROOT / "dashboard" / "plugin_api.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    dest = ROOT / "test" / "fixtures"
    inc = "subagent"
    sessions = mod._sessions(0, inc, 5000, 0)
    links = mod._links(0, inc)
    for name, data in (("demo-sessions", sessions), ("demo-links", links)):
        raw = json.dumps(data, separators=(",", ":"), sort_keys=True, ensure_ascii=False).replace("/Volumes", "/mnt")
        (dest / f"{name}.json").write_text(raw + "\n", encoding="utf-8")
        print(name, len(raw))
    print(json.dumps(links["coverage"]))


if __name__ == "__main__":
    main()
