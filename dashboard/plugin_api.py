"""Memory Atlas backend: the desktop star map's own learning-graph routes, re-exposed under
/api/plugins/memory-atlas/ so the desktop half can reach them through ctx.rest (profile scoping included).

/graph adds two fields per skill node that the core payload leaves out:
  description  the SKILL.md frontmatter one-liner (files opaque names like `7dps` on the purpose wheel, and is the
               hold-to-read subtitle)
  createdAt    first-seen time from the skill usage ledger (`created_at`); the core `timestamp` is LAST activity,
               so "watch it learn" replays on createdAt while the Time view keeps the star map's last-active rings.
"""
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter

from hermes_cli.web_routers._common import scoped_to_thread
from hermes_cli.web_routers.status import get_learning_node

router = APIRouter()


def _skill_meta() -> dict[str, dict[str, Any]]:
    """name -> {description, createdAt} for every SKILL.md the graph could include (profile + bundled)."""
    from agent.learning_graph import _load_usage, _to_int_ts
    from agent.skill_utils import EXCLUDED_SKILL_DIRS, parse_frontmatter
    from hermes_cli._startup_fast import project_root_str
    from hermes_constants import get_hermes_home

    usage, out = _load_usage(), {}
    for root in (get_hermes_home() / "skills", Path(project_root_str()) / "skills"):
        for md in root.rglob("SKILL.md") if root.exists() else ():
            if EXCLUDED_SKILL_DIRS.intersection(md.relative_to(root).parts):
                continue
            try:
                fm = parse_frontmatter(md.read_text(encoding="utf-8-sig")[:4000])[0] or {}
            except Exception:
                fm = {}
            name = str(fm.get("name") or md.parent.name).strip()
            if name and name not in out:
                out[name] = {"description": str(fm.get("description") or "").strip()[:200],
                             "createdAt": _to_int_ts((usage.get(name) or {}).get("created_at"))}
    return out


def build_graph() -> dict[str, Any]:
    from agent.learning_graph import build_learning_graph
    g = build_learning_graph()
    meta = _skill_meta()
    for n in g.get("nodes", []):
        m = meta.get(n.get("id")) if n.get("kind") == "skill" else None
        if m:
            n["description"] = m["description"]
            n["createdAt"] = m["createdAt"] or n.get("timestamp")
    return g


@router.get("/graph")
async def graph(profile: Optional[str] = None):
    return await scoped_to_thread(profile, build_graph)


@router.get("/node")
async def node(id: str, profile: Optional[str] = None):
    return await get_learning_node(id, profile)
