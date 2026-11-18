# hermes-memory-atlas

A Hermes desktop plugin that draws what your agent has learned (skills it made, used or was taught, plus its
memories) on the **Sound Atlas** radial map from `kvnloo/fframestudio` (`feat/music-finder`), instead of the
stock star map. Same data as the built-in star map: `agent.learning_graph.build_learning_graph()`.

- hub → **category** (Memory first, then skill categories by size; up to 12, the tail folds into Other)
- ring 2 → **origin** (agent-made · /learn · installed; memory: notes · about you)
- ring 3 → **uses** band (memory: month written); dots run oldest → newest outward; ringed dot = agent-made
- tap a dot: card with the SKILL.md / memory text and its links (drawn as arcs); tap a group to fly in

## Install

```bash
ln -s "$PWD" ~/.hermes/plugins/memory-atlas   # or copy the folder
hermes config set plugins.enabled '[..., memory-atlas]'   # agent half (backend route), then restart the gateway
```
Then Capabilities → Plugins → switch **Memory Atlas** on. It appears in the sidebar and the command palette.

## Layout

| path | what |
|---|---|
| `vendor/sound-atlas/` | `atlas.js`, `dance.js`, `taxonomy.js` copied from fframestudio (`SOURCE` = commit). Two host hooks added to `atlas.js`: a `palette` option (follows the desktop theme) and guarded browser globals. |
| `src/memory-org.js` | learning graph → atlas rings |
| `src/plugin.js` | desktop page; built to `desktop/plugin.js` (`npm run build`) |
| `dashboard/plugin_api.py` | `/api/plugins/memory-atlas/{graph,node}`: the star map's own routes |

## Tests

- `npm test`: adapter unit tests
- `npm run test:browser`: renders the page in Chromium against `preview/dist/graph.json` (dump one with `build_learning_graph()`; gitignored)
- `npm run test:desktop -- <hermes-agent checkout> [profile to seed]`: real Electron + real `hermes serve` on a private Xvfb; installs the package, turns it on, taps a dot
