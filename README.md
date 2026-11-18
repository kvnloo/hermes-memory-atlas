# hermes-memory-atlas

A Hermes desktop plugin that draws what your agent has learned (skills it made, used or was taught, plus its
memories) on the **Sound Atlas** radial map from `kvnloo/fframestudio` (`feat/music-finder`), instead of the
stock star map. Same data as the built-in star map: `agent.learning_graph.build_learning_graph()`.

It opens the way the star map does: a popup over the app (the host's own dialog: scrim, Esc or outside click
closes), from the ★ title-bar button or **Open Memory Atlas** in the command palette. Dark by default; the ☀/☾
button switches the map and the choice sticks.

**Sort** (bottom-left, like Sound Atlas's Sort pill): one choice decides where every dot sits, what colour it is and
what the chips filter by. Switching glides each dot to its new wedge, so you watch the same memories being refiled.
Tap the pill for the menu, or hold it and slide onto a row, then let go. The chosen row's colour bleeds out of its
coloured subtitle into the row. The touch feel is Sound Atlas's: a ring grows under a held finger in the colour of
what is held, and each haptic means one thing (a light tick per row crossed, a firm press when a hold fires, a
double pulse when a choice is committed).

| Sort | ring 1 / chips | colour means |
|---|---|---|
| **Purposes** (default; 8 letters, one per wedge in its hue, like "Emotions") | the purpose wheel: Think · Your apps · Craft · Build · Agents · Operate & secure · Research · Connect | what it's for (the wheel's fixed hues) |
| **Time** | the star map's axis: radius = last active, adaptive date rings, angle on the purpose wedge; chips = Last day … Earlier | how recent: dim and far = long ago, white = just now. The purpose hubs go grey here, so recency owns the hue |
| **Use** | Never · Once · A few · Often · Constantly | warmth: cold grey ember → gold |
| **Origin** | Agent-made · Taught (/learn) · Installed · Agent notes · About you | who put it there; no hue shared with a purpose wedge |

**✓ Proof skills** is a pin beside Since and Watch it learn, not a sort: it picks skills that prove things
(`-review`, `-gates`, `-receipts`, `-qualification`…). A name can say a skill proves things; it can't say the skill
itself is proven, so the map doesn't claim it.

Under every sort except Time, ring 2 is the purpose wedge and ring 3 the name family, so direction still reads. Ring 2
only shades lightness, never hue, so a dot's hue always says the sort. The card's dots wear the same colour as on the map.
The purpose wheel's order is fixed (`src/taxonomy.js`): of all 2,520 orders, it puts the most `related_skills`
links in neighbouring wedges, 1.76× the random-order mean on a real 372-skill graph. Memories are filed by subject,
in the wedge of the skills they link to. Dots run oldest → newest outward; a ringed dot is agent-made.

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
| `vendor/sound-atlas/` | `atlas.js`, `dance.js`, `taxonomy.js` copied from fframestudio (`SOURCE` = commit). Host hooks in `atlas.js` only: guarded browser globals, an `org.rows` option, an `org.place` re-placement hook (Time sort), a frame guard for an unmounted canvas, style options (`stroke`, `famLabelS`, `node`, `declutter`), and a glow re-resolved after a refile. |
| `src/taxonomy.js` | the purpose wheel and the skill classifier |
| `src/memory-org.js` | learning graph → atlas rings; the five sorts (`makeSorts`); Time placement and date rings |
| `src/plugin.js` | title-bar button, palette command and popup; built to `desktop/plugin.js` (`npm run build`) |
| `dashboard/plugin_api.py` | `/api/plugins/memory-atlas/{graph,node}`: wraps the star map's own routes, adding each skill's description and first-seen date |

## Tests

- `npm test`: adapter unit tests, plus a bundle guard (the desktop loader only resolves `@hermes/plugin-sdk`,
  `react`, `react/jsx-runtime`)
- `npm run test:browser`: renders the popup in Chromium against `preview/dist/graph.json` (dump one with
  `build_learning_graph()`; gitignored), with an SDK stub shaped like the host dialog. Drives every sort (tap and hold-and-slide), filter, replay, hold, since and pulse on
  desktop and at 390 px (touch)
- `npm run test:desktop -- <hermes-agent checkout> [profile to seed]`: real Electron + real `hermes serve` on a
  private Xvfb; installs the package, turns it on, opens the popup from the title bar, tours the filter, the Sort menu, the Time sort, replay and hold-to-read, taps a dot. Set
  `MEMORY_ATLAS_VIDEO=<dir>` to record the run.

## Screens

Real Hermes desktop (from `e2e/memory-atlas.desktop.spec.ts`), video: [docs/media/memory-atlas-magic.mp4](docs/media/memory-atlas-magic.mp4)

| Map as filter (Craft) | Sort: Use | Sort: Time | Hold to read |
|---|---|---|---|
| ![](docs/media/desktop-real-filter.png) | ![](docs/media/desktop-real-lens.png) | ![](docs/media/desktop-real-time.png) | ![](docs/media/desktop-real-hold.png) |

Preview harness (from `test/page.browser.mjs`):

| Since you last looked | Live pulse | Watch it learn | Phone 390px | Phone Time | Phone card |
|---|---|---|---|---|---|
| ![](docs/media/since.png) | ![](docs/media/pulse.png) | ![](docs/media/desktop-replay.png) | ![](docs/media/phone-overview.png) | ![](docs/media/phone-time.png) | ![](docs/media/phone-card.png) |

The built-in star map, for comparison: ![](docs/media/desktop-starmap.png)
