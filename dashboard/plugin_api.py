"""Memory Atlas backend: the desktop star map's own learning-graph routes, re-exposed under
/api/plugins/memory-atlas/ so the desktop half can reach them through ctx.rest (profile scoping included)."""
from typing import Optional

from fastapi import APIRouter

from hermes_cli.web_routers.status import get_learning_graph, get_learning_node

router = APIRouter()


@router.get("/graph")
async def graph(profile: Optional[str] = None):
    return await get_learning_graph(profile)


@router.get("/node")
async def node(id: str, profile: Optional[str] = None):
    return await get_learning_node(id, profile)
