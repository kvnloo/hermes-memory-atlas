<!-- Title: feat(plugin-catalog): add memory-atlas (radial map of skills, memories, sessions, tool calls, traces) -->

## What does this PR do?

Adds `plugin-catalog/memory-atlas.yaml`, listing [kvnloo/hermes-memory-atlas](https://github.com/kvnloo/hermes-memory-atlas)
at `65db3ab0b0d4` (v0.2.0).

Memory Atlas is a desktop plugin that draws four kinds of agent data on one zoomable radial map: skills and
memories (the star map's learning graph), stored sessions, tool calls, and per-session event traces. A setup flow on
first open lets each user decide which data sets to show, how each is arranged (ring order, opening sort, what
colour means), how far back to read, whether message text previews are shown, and motion and theme. The same
choices are available later from a Customize button, a palette command and a Settings → Plugins page.

It lives outside core because it is one opinionated view among many possible ones; the catalog is the right home.

**Surfaces**

| | |
|---|---|
| Desktop | `ROUTES_AREA` page at `/memory-atlas`, a `SIDEBAR_NAV_AREA` row, two `PALETTE_AREA` commands (Open Memory Atlas; Memory Atlas: Customize), a plugin settings page. Controls are the SDK's `Button`, `SegmentedControl` and `Switch`; colours are the host theme variables. The bundle imports only `@hermes/plugin-sdk`, `react`, `react/jsx-runtime`. |
| Backend | `dashboard/plugin_api.py`: seven bounded GET routes under `/api/plugins/memory-atlas/` (`status`, `graph`, `node`, `sessions`, `tools`, `traces`, `links`). The session store is opened with SQLite `mode=ro`. |
| Agent | none: no tools, hooks, middleware or commands. |

**Disclosure (rule 13)**

- **Reads**, for the active profile, only while the page is open: `state.db` read-only (session metadata, tool names
  and counts, order of events), `skills/**/SKILL.md`, and memory files.
- **Message text is off by default.** Message and tool-argument text is not requested until the user turns previews
  on in setup; then only truncated previews (280 / 160 characters). Session titles and skill and memory text are
  always shown.
- **Writes** nothing to the Hermes home. Setup choices are stored through `ctx.storage`.
- **Network, telemetry, secrets, config:** none. Never opens `.env`, `auth.json` or `config.yaml`.
- **Inference, labelled as such:** a tool call's outcome (ok, failed, refused) is inferred from its result text,
  because the store has no outcome field.
- **Licence:** GPL-3.0-only. The bundle contains the `atlas-engine` renderer
  ([kvnloo/radial-atlas](https://github.com/kvnloo/radial-atlas), GPL-3.0-only, pinned by commit) and four OFL fonts.

**Known gap, and the seam I'd like**

`hermes plugins validate` warns about one private core import: `dashboard/plugin_api.py` calls
`agent.learning_graph.build_learning_graph()` so the map shows exactly what the star map shows. It sits behind a
try/except; when the import or call fails the backend scans the skills and memory files itself, so a core change
cannot break the plugin. Nothing public exposes the learning graph to a plugin today. Either of these would let me
delete the import, and I am happy to send the PR:

- list `agent.learning_graph:build_learning_graph` in the public plugin API, or
- a read-only `host.learning.graph()` / `host.learning.node(id)` beside `host.skills.list()`.

## Related Issue

None. This is a catalog submission, not a fix.

## Type of Change

- [ ] 🐛 Bug fix (non-breaking change that fixes an issue)
- [x] ✨ New feature (non-breaking change that adds functionality)
- [ ] 🔒 Security fix
- [ ] 📝 Documentation update
- [ ] ✅ Tests (adding or improving test coverage)
- [ ] ♻️ Refactor (no behavior change)
- [ ] 🎯 New skill (bundled or hub)

## Changes Made

- `plugin-catalog/memory-atlas.yaml`: new entry (category `desktop`, tier `community`, `requires_hermes: ">=0.23.0"`,
  version `"0.2.0"`, empty `capabilities` because the plugin gives the agent nothing).

No core files change.

## How to Test

1. `hermes plugins install memory-atlas` (or `hermes plugins install kvnloo/hermes-memory-atlas`), then
   `hermes plugins enable memory-atlas` and restart the gateway.
2. In the desktop app turn Memory Atlas on under Settings → Plugins, then open **Memory Atlas** from the sidebar.
3. Go through the setup flow with non-default choices (for example sessions by model, 7 days, compact). The map
   opens arranged that way. Switch between the four tabs, change the Sort pill, tap a wedge to filter, hold a dot,
   open a card, and run **Customize → Reset**.
4. With previews left off, open a trace: rows show lengths and argument names, never text.

Checks run on the plugin at the pinned commit (macOS 27, Node 26, Hermes main @ `6bbc299e52dc`; pin `65db3ab0b0d4`):

- `hermes plugins validate <plugin dir> --install-deps` → **Validation passed.** Warnings, verbatim:
  - `no __init__.py — capability probe skipped (manifest-only plugin)`
  - `private core imports (catalog rule 9: public surfaces only; these can break on any release): dashboard/plugin_api.py:623 agent.learning_graph.build_learning_graph. Use ctx.* / documented plugin APIs, or open an issue for the seam you need.`
- `npm test` (adapters for all four data sets, setup choices → backend query and map, bundle guard) → 41 of 41
- `npm run test:browser` (headless Chromium at 1440 px and 390 px; real plugin code and real backend over a
  synthetic seeded home; SDK stand-in) → 25 of 25, zero console errors
- `python test/backend/test_plugin_api.py` (routes, bounds, privacy default, store unchanged after every route; the
  store is created through the public `hermes_state.SessionDB`) → 17 of 17
- `scripts/validate_plugin_catalog.py` on the entry with the commit pinned → `OK: 1 file(s) valid`
- Not run: the plugin inside the real Electron app. The browser checks use a stand-in for the desktop SDK.

## Checklist

### Code

- [x] I've read the Contributing Guide
- [x] My commit messages follow Conventional Commits
- [x] I searched for existing PRs to make sure this isn't a duplicate
- [x] My PR contains **only** changes related to this fix/feature
- [ ] I've run `just test` on the tests for the code I changed, and they pass — N/A: one catalog YAML; the catalog validator was run instead
- [ ] `just check` passes
- [x] I've added tests for my changes — in the plugin's own repo (above)
- [x] I've tested on my platform: macOS 27

### Documentation & Housekeeping

- [x] I've updated relevant documentation — N/A (the plugin's README is shown from the pinned commit)
- [x] I've updated `cli-config.yaml.example` — N/A
- [x] I've updated `CONTRIBUTING.md` or `AGENTS.md` — N/A
- [x] I've considered cross-platform impact — the plugin has no native code and no platform-specific paths
- [x] I've updated tool descriptions/schemas — N/A

## Screenshots / Logs

| Skills & memories | Setup | Sessions by size |
|---|---|---|
| ![](https://raw.githubusercontent.com/kvnloo/hermes-memory-atlas/65db3ab0b0d419bf1b67fa655f27304770d30da8/docs/media/skills.png) | ![](https://raw.githubusercontent.com/kvnloo/hermes-memory-atlas/65db3ab0b0d419bf1b67fa655f27304770d30da8/docs/media/onboarding-2-arrange.png) | ![](https://raw.githubusercontent.com/kvnloo/hermes-memory-atlas/65db3ab0b0d419bf1b67fa655f27304770d30da8/docs/media/sessions-size.png) |

| A session's trace | Tool calls | Setup: privacy |
|---|---|---|
| ![](https://raw.githubusercontent.com/kvnloo/hermes-memory-atlas/65db3ab0b0d419bf1b67fa655f27304770d30da8/docs/media/traces-timeline.png) | ![](https://raw.githubusercontent.com/kvnloo/hermes-memory-atlas/65db3ab0b0d419bf1b67fa655f27304770d30da8/docs/media/tools.png) | ![](https://raw.githubusercontent.com/kvnloo/hermes-memory-atlas/65db3ab0b0d419bf1b67fa655f27304770d30da8/docs/media/onboarding-4-privacy.png) |

Live demo (static build over a sample agent home): https://kvnloo.github.io/hermes-memory-atlas/

Prepared with an AI agent (Hermes, Claude) on behalf of the repository owner.