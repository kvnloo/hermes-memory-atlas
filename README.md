# hermes-memory-atlas

A Hermes desktop plugin that draws what your agent has learned (skills it made, used or was taught, plus its
memories) on the **Sound Atlas** radial map from `kvnloo/fframestudio` (`feat/music-finder`), instead of the
stock star map. Same data as the built-in star map: `agent.learning_graph.build_learning_graph()`.

It opens the way the star map does: a popup over the app (the host's own dialog: scrim, Esc or outside click
closes), from the ★ title-bar button or **Open Memory Atlas** in the command palette. Dark by default; the ☀/☾
button switches the map and the choice sticks.

- hub → **area** (Memory first, then skill categories; uncategorised skills that share a name prefix with 8+
  others, e.g. `blender-*`, get their own area; at most 8 areas, the tail folds into Other)
- ring 2 → **name family** inside the area (one-offs share "more")
- ring 3 → **origin** (agent-made · /learn · installed), split only for big families
- dots run oldest → newest outward, in 2-7 rows by graph size, so a few hundred nodes read like the music map;
  ringed dot = agent-made
- tap a dot: card with the SKILL.md / memory text and its links (drawn as arcs); tap a group or legend pill to
  fly in

## Install

```bash
hermes plugins install https://github.com/kvnloo/hermes-memory-atlas
hermes plugins enable memory-atlas      # backend route; then restart the gateway
```
Then Capabilities → Plugins → switch **Memory Atlas** on.

## Layout

| path | what |
|---|---|
| `vendor/sound-atlas/` | `atlas.js`, `dance.js`, `taxonomy.js` copied from fframestudio (`SOURCE` = commit). Host hooks in `atlas.js` only: guarded browser globals, an `org.rows` option, and a frame guard for an unmounted canvas. |
| `src/memory-org.js` | learning graph → atlas rings |
| `src/plugin.js` | title-bar button, palette command and popup; built to `desktop/plugin.js` (`npm run build`) |
| `dashboard/plugin_api.py` | `/api/plugins/memory-atlas/{graph,node}`: wraps the star map's own routes |

## Tests

- `npm test`: adapter unit tests, plus a bundle guard (the desktop loader only resolves `@hermes/plugin-sdk`,
  `react`, `react/jsx-runtime`)
- `npm run test:browser`: renders the popup in Chromium against `preview/dist/graph.json` (dump one with
  `build_learning_graph()`; gitignored), with an SDK stub shaped like the host dialog
- `npm run test:desktop -- <hermes-agent checkout> [profile to seed]`: real Electron + real `hermes serve` on a
  private Xvfb; installs the package, turns it on, opens the popup from the title bar, taps a dot. Set
  `MEMORY_ATLAS_VIDEO=<dir>` to record the run.
