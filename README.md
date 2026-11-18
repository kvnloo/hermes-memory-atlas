# hermes-memory-atlas

A Hermes desktop plugin that draws what your agent has learned (skills it made, used or was taught, plus its
memories) on the **Sound Atlas** radial map from `kvnloo/fframestudio` (`feat/music-finder`), instead of the
stock star map. Same data as the built-in star map: `agent.learning_graph.build_learning_graph()`.

It opens the way the star map does: a popup over the app (the host's own dialog: scrim, Esc or outside click
closes), from the ★ title-bar button or **Open Memory Atlas** in the command palette. Dark by default; the ☀/☾
button switches the map and the choice sticks.

**Purpose view** (default): direction means what a skill is *for*.
- hub → **purpose wheel**: Think · Your apps · Craft · Build · Agents · Operate & secure · Research · Connect
  (`src/taxonomy.js`). Order and colours are fixed. The order is the one of all 2,520 that puts the most
  `related_skills` links in neighbouring wedges: 1.76× the random-order mean on a real 372-skill graph.
- ring 2 → **name family** inside the wedge (one-offs share "more"); memories are filed **by subject**, in the
  wedge of the skills they link to
- ring 3 → **origin** (agent-made · /learn · installed), split only for big families
- dots run oldest → newest outward; ringed dot = agent-made

**Time view**: the built-in star map's axis in this map's style. Radius = last active (oldest at the core,
newest at the rim, adaptive date rings); angle stays on the purpose wedge, so direction still means something.

**Colour** lenses recolour without moving anything: Area · Kind (blue skills, orange memories) · Age · Use ·
Who made it · Proven (receipt/gate/qualification skills).

- **The map is the filter**: tap a wedge on the map or in the legend and the rest dims in place ("68 of 393")
- **▶ Watch it learn**: replays the map lighting up in the order skills were first seen (scrubbable)
- **Hold to read**: press and hold a dot; a loupe spreads its neighbours and a card follows; let go to open it
- **Since you last looked**: "+N new · M used" since the map was last closed; tap to light just those
- **Live pulse**: refreshes every 20 s; a skill used meanwhile glows its wedge and is named
- tap a dot: card with its description, learned/last-active dates, SKILL.md or memory text, and links (as arcs).
  On a phone-width window the card is a bottom sheet.

## Install

```bash
hermes plugins install https://github.com/kvnloo/hermes-memory-atlas
hermes plugins enable memory-atlas      # backend route; then restart the gateway
```
Then Capabilities → Plugins → switch **Memory Atlas** on.

## Layout

| path | what |
|---|---|
| `vendor/sound-atlas/` | `atlas.js`, `dance.js`, `taxonomy.js` copied from fframestudio (`SOURCE` = commit). Host hooks in `atlas.js` only: guarded browser globals, an `org.rows` option, an `org.place` re-placement hook (Time view), and a frame guard for an unmounted canvas. |
| `src/taxonomy.js` | the purpose wheel and the skill classifier |
| `src/memory-org.js` | learning graph → atlas rings; Time-view placement and date rings |
| `src/plugin.js` | title-bar button, palette command and popup; built to `desktop/plugin.js` (`npm run build`) |
| `dashboard/plugin_api.py` | `/api/plugins/memory-atlas/{graph,node}`: wraps the star map's own routes, adding each skill's description and first-seen date |

## Tests

- `npm test`: adapter unit tests, plus a bundle guard (the desktop loader only resolves `@hermes/plugin-sdk`,
  `react`, `react/jsx-runtime`)
- `npm run test:browser`: renders the popup in Chromium against `preview/dist/graph.json` (dump one with
  `build_learning_graph()`; gitignored), with an SDK stub shaped like the host dialog. Drives every view, lens, filter, replay, hold, since and pulse on
  desktop and at 390 px (touch)
- `npm run test:desktop -- <hermes-agent checkout> [profile to seed]`: real Electron + real `hermes serve` on a
  private Xvfb; installs the package, turns it on, opens the popup from the title bar, tours the filter, lenses, Time view, replay and hold-to-read, taps a dot. Set
  `MEMORY_ATLAS_VIDEO=<dir>` to record the run.

## Screens

Real Hermes desktop (from `e2e/memory-atlas.desktop.spec.ts`), video: [docs/media/memory-atlas-magic.mp4](docs/media/memory-atlas-magic.mp4)

| Map as filter (Craft) | Use lens | Time view | Hold to read |
|---|---|---|---|
| ![](docs/media/desktop-real-filter.png) | ![](docs/media/desktop-real-lens.png) | ![](docs/media/desktop-real-time.png) | ![](docs/media/desktop-real-hold.png) |

Preview harness (from `test/page.browser.mjs`):

| Since you last looked | Live pulse | Watch it learn | Phone 390px | Phone Time | Phone card |
|---|---|---|---|---|---|
| ![](docs/media/since.png) | ![](docs/media/pulse.png) | ![](docs/media/desktop-replay.png) | ![](docs/media/phone-overview.png) | ![](docs/media/phone-time.png) | ![](docs/media/phone-card.png) |

The built-in star map, for comparison: ![](docs/media/desktop-starmap.png)
