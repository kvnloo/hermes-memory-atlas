## Memory Atlas: the learning graph on a radial map

Adds `plugin-catalog/memory-atlas.yaml` for [kvnloo/hermes-memory-atlas](https://github.com/kvnloo/hermes-memory-atlas) @ `<sha>`.

The desktop star map shows what the agent learned as a force layout. Memory Atlas draws **the same payload**
(`agent.learning_graph.build_learning_graph()`) as a radial map: hub → area (Memory, then skill categories;
uncategorised skills grouped by name prefix) → name family → origin (agent-made / taught / installed) → one dot per
skill or memory, oldest to newest outward. The renderer is the Sound Atlas map from my music picker, vendored
verbatim with a 6-line host-hook diff (`vendor/sound-atlas/SOURCE` pins the commit).

<!-- video: memory-atlas-desktop.mp4 (22 s, real Electron + hermes serve) -->

### Surfaces

| | |
|---|---|
| Desktop | `TITLEBAR_AREAS.right` button + `PALETTE_AREA` command; the popup is the SDK's `Dialog`/`DialogContent`. Imports only `@hermes/plugin-sdk`, `react`, `react/jsx-runtime` (a test guards the bundle). |
| Backend | `dashboard/plugin_api.py`: `GET /api/plugins/memory-atlas/graph` and `/node?id=`, which call the star map's own handlers so profile scoping matches. |

### Disclosure (rule 13)

- **Reads:** the learning graph and one node's detail for the active profile, the same data the star map reads.
- **Writes:** nothing on disk; `memory-atlas.theme` in the desktop's localStorage.
- **Network / secrets / tools / hooks:** none.

### Known gap, and the seam I'd like

`hermes plugins validate` warns about private core imports in `plugin_api.py`: it imports
`hermes_cli.web_routers.status.get_learning_graph` / `get_learning_node`, because nothing public exposes the learning
graph to a desktop plugin. Either seam would remove the backend half entirely, and I'm happy to send it:

- add `agent.learning_graph:build_learning_graph` and `agent.learning_mutations:node_detail` to `plugin_api.json`, or
- a read-only `host.learning.graph(profile?)` / `host.learning.node(id)` next to `host.skills.list()`.

### Checks at the pinned sha

- `hermes plugins validate` → passed; warnings: no `__init__.py` (desktop-only), private core imports (above)
- `scripts/validate_plugin_catalog.py plugin-catalog/memory-atlas.yaml` → OK
- `npm test` (adapter + bundle guard) → 6/6
- `npm run test:browser` (Chromium, SDK stub shaped like the host dialog) → 13/13
- `npm run test:desktop` (real Electron + `hermes serve`, Xvfb; install, enable, open from the title bar, tap a
  skill, light/dark, Esc, reopen) → 1/1
