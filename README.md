# Memory Atlas

A Hermes desktop plugin that draws what your agent knows and does on one zoomable radial map: its **skills and
memories**, its **sessions**, its **tool calls** and its **event traces**. A short setup flow on first open decides
which of those you see and how each is arranged, so the map is yours rather than one fixed view.

![Skills and memories filed by purpose](docs/media/skills.png)

Screenshots in this README are drawn from a synthetic seeded home (`scripts/seed_home.py`), not from anyone's data.

## Install

```bash
hermes plugins install kvnloo/hermes-memory-atlas
hermes plugins enable memory-atlas     # turns on the read-only backend; then restart the gateway
```

Then, in the desktop app, switch **Memory Atlas** on under Settings → Plugins. It adds:

- a **Memory Atlas** row in the sidebar (the page lives at `/memory-atlas`)
- two command palette entries: **Open Memory Atlas** and **Memory Atlas: Customize**
- a **Memory Atlas** page under Settings → Plugins with the same choices as the setup flow, and a reset

Needs Hermes 0.23.0 or newer.

## Setup: decide what the map draws

The first open shows five short steps. Skip takes the defaults; **Customize** brings the steps back at any time, and
**Reset** returns to first-run defaults.

| step | choice | what it changes |
|---|---|---|
| 1. What to map | each of the four data sets on or off | which tabs exist |
| 2. Arrangement | per data set: the ring order (centre → edge) and the sort it opens with | where every dot sits, and what colour means |
| 3. How far back | 7, 30 or 90 days, or all time; include subagent, scheduled and hidden sessions or not | which sessions, tool calls and events are read |
| 4. Privacy | message text previews on or off (**off** by default) | whether any message or tool-argument text is requested at all |
| 5. Look and motion | live pulse on or off, refresh interval, follow the app theme or force dark or light, density | motion and appearance |

| | | |
|---|---|---|
| ![](docs/media/onboarding-1-data.png) | ![](docs/media/onboarding-2-arrange.png) | ![](docs/media/onboarding-4-privacy.png) |

Choices are saved with the plugin's own storage in the desktop app (`ctx.storage`). Nothing is written to your
Hermes home.

## The four data sets

Every data set is three rings of groups and then one dot per thing. The **Sort** pill refiles the same dots under
another meaning (they glide to their new place) and recolours them; the legend chips name what each colour means.

| data set | a dot is | ring orders | sorts | card |
|---|---|---|---|---|
| **Skills & memories** | one skill or one memory entry | purpose → family → origin, or origin → purpose → family | Purposes, Origin, Time, Use | description, learned and last-used dates, the SKILL.md or memory text, related skills as arcs |
| **Sessions** | one stored session | source → model → week, model first, or week first | Source, Model, Time, Size (messages), Tokens, Cost (when the store has it) | title, times, counts, top tools; **Open session** opens it in the app; **Trace** jumps to its events |
| **Tool calls** | one tool | toolset → use → failures, use first, or failures first | Toolset, Use, Failures, Recency, Reach (sessions using it) | counts, failure and refusal share, last used, recent calls that link to their session |
| **Event traces** | one event: a user turn, a reply, a tool call or its result | session → turn → kind, or kind first | Session, Kind, Outcome | the session timeline in order, with playback |

| Sessions by size | Tool calls | A session's trace |
|---|---|---|
| ![](docs/media/sessions-size.png) | ![](docs/media/tools.png) | ![](docs/media/traces-timeline.png) |

What the data can and cannot say:

- A tool call's **outcome** (ok, failed, refused) is inferred from the text of its result, because the session store
  records no outcome field. The card says so. Treat the failure share as an estimate.
- **Cost** and **tokens** appear only where the session store has them.
- Traces show stored messages in order: user turn, assistant reply, tool call, tool result, paired by call id.
  Spawned sessions are noted on the timeline ("spawned by another session"); there is no deeper delegation tree.
- The purpose wheel files a skill by its name, category and description with a fixed keyword classifier
  (`src/taxonomy.js`). It is a filing aid, not a judgement.

## On the map

- **The map is the filter**: tap a wedge or a legend chip and the rest dims in place.
- **Watch it learn**: replays the map lighting up in the order things were learned (or sessions started, or a
  trace's events happened).
- **Hold to read**: press and hold a dot for a quick read; let go to open its card.
- **Since you last looked**: what is new since you last had this data set open; tap to light only that.
- **Live pulse**: the map reloads on the interval you chose; a wedge glows when something in it changed.
- Dark and light follow the app theme unless you force one. On a narrow window the card becomes a bottom sheet.

| Hold to read | Map as filter | Watch it learn | Light | 390 px |
|---|---|---|---|---|
| ![](docs/media/skills-hold.png) | ![](docs/media/skills-filter.png) | ![](docs/media/skills-replay.png) | ![](docs/media/skills-light.png) | ![](docs/media/mobile-skills.png) |

## Recorded connections

The sessions and skills maps read one more backend route, `GET /links` (read-only, same cache as the others), and build a
typed graph from it with the engine's `graph.js` (`src/links.js`). Every edge carries the row, message id or file it came
from and a tier; nothing is inferred from timing or text similarity, and a missing link reads "not recorded", never "root".

| Edge | Tier | Evidence |
|---|---|---|
| `spawned_by` session to parent | Recorded | `sessions.parent_session_id` |
| `loaded` session to skill | Recorded | the `skill_view` message id and count |
| `declares` skill to skill | Declared | `related_skills` in the author's `SKILL.md` (missing targets are named) |
| `holds` session to attempt, `refused_by` attempt to rule | Recorded | the result's message id; the error text begins `BLOCKED` |
| `retries` later attempt to earlier attempt | Order | same tool, identical arguments, after a flagged result (a repeat, not a cause) |

What it adds on the map: **Lineage** and **Trouble** sorts (sessions), **Declared vs loaded** (skills), per-session descriptors
(`flagged`, `blocks`, `retries`; unknown stays unknown), arcs from the selected dot to its recorded parent and children,
card sections that quote the evidence (Recorded / Declared / Order / Hypothesis), a **Compare from here** step that runs
`route` over the lineage, friction or know-how projection and says how two things connect, and a "Similar" list from
`neighbours` with a stated reason (resemblance only, tagged Hypothesis). A skill most sessions load (and a redacted one)
is kept out of routes. "Flagged" means the stored result reads as an error; it is not a verdict.

![](docs/media/links-trouble.png)

## Privacy and disclosure

- **Reads**, for the active profile only (the Hermes home the backend runs in), and only when the page is open:
  - the session store (`state.db`), opened read-only (SQLite `mode=ro`): session metadata (title, source, model,
    times, message, token and cost counts), tool names and counts, and the order of events in recent sessions;
  - skills (`skills/**/SKILL.md`) and memory files (`memories/`), the same things the desktop star map shows.
- **Message text is off by default.** Until you turn previews on, the backend is never asked for message or
  tool-argument text and the page shows lengths and argument names only. With previews on it returns short
  truncated previews (280 characters of a message, 160 of an argument). Session titles and skill and memory text
  are always shown, as they are elsewhere in the app. Whether a tool result failed is an estimate from its first
  characters (the store has no status column); the trace timeline tints those rows and folds a run of the same
  failure into one row.
- **Writes** nothing to your Hermes home. Your setup choices are stored by the desktop app for this plugin.
- **Network**: none. The page talks only to the plugin's own backend on the local Hermes server. No telemetry.
- **Secrets**: none read. It never opens `.env`, `auth.json` or `config.yaml`.
- **Agent surface**: no tools, hooks, middleware or commands. The agent cannot see or call this plugin.
- **Bounds**: every backend route is a GET with caps (5,000 sessions per page, 2,000 sessions and 120,000 message
  rows per tool aggregate, 40 sessions and 6,000 events per trace call).
- The desktop bundle imports only `@hermes/plugin-sdk`, `react` and `react/jsx-runtime`. It has no dynamic code,
  no workers and no remote URLs (a test checks the shipped file). Fonts are bundled.

One private import, behind a feature check: for skills and memories the backend calls Hermes's own
`agent.learning_graph.build_learning_graph()` so the map matches the star map exactly. That function is not public
plugin API. If it is missing or changes, the backend falls back to scanning the skills and memory files itself.

## Development

```bash
npm install
npm test                 # adapters for all four data sets, settings mapping, bundle guard
npm run build            # rebuilds desktop/plugin.js (commit it: installs use the committed file)
```

The browser harness runs the real plugin code in a browser tab against a stand-in for the desktop SDK and the
plugin's real backend. It needs a Python that can import Hermes:

```bash
export HERMES_PYTHON=/path/to/hermes-agent/venv/bin/python
export HERMES_SRC=/path/to/hermes-agent        # only when Hermes is not installed into that Python
npm run test:browser                            # headless Chromium, synthetic seeded home, 1440 px and 390 px
$HERMES_PYTHON test/backend/test_plugin_api.py  # backend routes, bounds, read-only
```

To look at a real home by hand (bound to 127.0.0.1, read-only):

```bash
npm run preview
HERMES_HOME=/path/to/home $HERMES_PYTHON scripts/serve.py --port 8787    # then open http://127.0.0.1:8787/
```

To film it: a scripted tour drives the setup flow, the sort refile, Watch it learn, live pulse, hold-to-read, the
data-set switch and trace playback, and records video at 1440×900 and 390×844.

```bash
npm run preview
node scripts/tour.mjs --home /path/to/home --out docs/media --previews
```

`--home` is never written to. Leave it out to film a synthetic home. See the top of `scripts/tour.mjs` for the
other options.

For a cut that tells one story, `--story pick` records each shot as its own clip (`01-day.webm`, `02-stuck-a.webm`,
… and a `-phone` twin of each) and writes `counts.json`: the numbers behind the shots, counted from the home's
session store by `scripts/story_counts.py`, and the session titles each clip puts on screen, so a person can check
them before publishing. Text previews stay off in every clip. The two trace playbacks show the failed tool
results only (the error lines), never what a person or the model wrote.

```bash
node scripts/tour.mjs --story pick --home /path/to/home --out clips [--day 2026-12-01] [--clips 01,04] [--pace 1]
```

| path | what |
|---|---|
| `src/datasets/` | one radial-atlas adapter per data set |
| `src/settings.js` | the setup choices and how each reaches the backend query and the map |
| `src/model.js` | settings + backend answer → what the map draws (shared by the page and the tests) |
| `src/ui/` | the page, the setup flow, the map mount and the cards |
| `dashboard/plugin_api.py` | the read-only backend (`/api/plugins/memory-atlas/…`) |
| `desktop/plugin.js` | the built bundle the app loads |
| `scripts/`, `preview/`, `test/` | build, seed data, harness, tour and tests |

## Lineage and licence

The map is drawn by [radial-atlas](https://github.com/kvnloo/radial-atlas) (`atlas-engine`), used as a pinned
dependency and bundled into `desktop/plugin.js`. Its look comes from Sound Atlas, the music map the engine was
first built for. Version 0.1 of this plugin drew skills and memories only, on a copy of that renderer.

GPL-3.0-only, as the engine is. The bundled fonts (Archivo Black, IBM Plex Mono, Instrument Sans, Instrument
Serif) are under the SIL Open Font License; their notices are in `assets/fonts/`.
