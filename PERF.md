# Loading speed: before / after

Measured 2026-12-03 on the Mac Studio with `scripts/perf.py` (route functions in a fresh process: **first** = connection,
imports and file reads included; **again** = best of three; **served** = a request once the answer is cached, change check
included) and with `curl` against the running server. Numbers are milliseconds unless marked `s`.

## What changed

- One held read-only SQLite connection (no open + schema parse per request); column lists cached by `schema_version`.
- `/tools`: one aggregate pass over `(session_id, id)` index ranges, 400 sessions per statement, only tool results' first
  400 chars and assistant `tool_calls` are read, arguments parsed only for the calls that stay in `recent`.
- `/sessions`: window count by index, one page of rows.
- Cache keyed on what the answer was built from (`PRAGMA data_version` for state.db, a file stamp tree for skills);
  answers are built in the background at server start (`warm(everything=True)`) and the first page request starts the
  warm-up for status and graph.
- Page: loading bar (`src/ui/Loader.jsx`) while the data arrives, store fetches in parallel (`src/data.js`).
- `test/backend/legacy_plugin_api.py` is the previous backend (git HEAD 35904a8), kept only so `perf.py` and
  `test_parity.py` can compare; the parity test checks both give the same totals.

## Baseline reported at 18:52 (demo DB on the USB HDD, load average ~30)

| endpoint | first | repeat |
|---|---|---|
| status | 3.3 s | |
| skills (graph) | 8.4 s | 4.9 s |
| tool calls | 23.6 s | 7.1 s |
| sessions | 1.3 s | |
| replays (traces) | 0.17 s | |

## After, demo DB (12 MB, 300+ sessions), served by the real server

Server restarted 20:50 on the new build; `curl` over the private tailnet URL
`https://studio.taila30dc.ts.net:18787/api/plugins/memory-atlas/...` (home on the USB HDD, `/Volumes/sandbox/demo/memory-atlas-home`):

| endpoint | first request after restart | repeat |
|---|---|---|
| tool calls `tools?days=0&sessions=400` | 43 ms | 16 ms |
| status | 0.43 s (cold: waits for the file reads of the start-up warm-up) | 11 ms |
| skills (graph) | 11–26 ms (built by the warm-up) | 16 ms |
| sessions (5000) | 13 ms | 12 ms |
| replays (traces) | 12 ms | 12 ms |

The very first request after a cold start (OS file cache empty, HDD busy) waited 16.5 s for status in one run, because the
warm-up reads 136 skill files and the whole messages table from the HDD (about 150 ms per file read under load); every
other endpoint then answered in 1–3 ms (local loopback). That cold cost is disk, not code; it is paid once per server
start and no longer once per endpoint and per page load.

## Function timings, demo DB copied to the SSD (`perf.py`, first / again)

| route | new | previous backend |
|---|---|---|
| status | 431 / 0.0 (served 0.07) | 381 / 1.4 |
| graph | 165 / 68 (served 0.03) | 94 / 86 |
| sessions | 5.7 / 1.9 (served 0.06) | 3.8 / 3.6 |
| tools | 99.5 / 28 (served 0.03) | 52.6 / 52.7 |
| traces | 2.7 / 2.0 (served 0.02) | 4.8 / 5.1 |

On the SSD the previous code is already fast on the small DB; the 23.6 s seen earlier is the same code reading from the
loaded USB HDD. The new code's gain on a small DB is the cache (a repeat costs about 0.05 ms instead of 1–50 ms) and the
single pass, and on the HDD (cold) its tool-call scan took 52–94 s in two perf runs while the machine was under load
(load average 25–33) — see the next section for what the server does about it.

## Function timings, demo DB on the USB HDD, cold (perf.py, first)

status 2.0–3.4 s, graph 16.6–20.1 s, sessions 3.2–5.8 s, tools 52–94 s (all disk-bound: `tottime` sits in
`read`/`fetch`, not in Python). These ran at load average 25–33. They are why the server builds everything at start-up
instead of on the first click. Keeping the demo home on the SSD removes them (previous section).

## Synthetic 50k-session DB (`scripts/seed_big.py`: 50,000 sessions, 1,199,152 messages, 1.7 GB, copied to the SSD)

| route | new first / again (served) | previous first / again |
|---|---|---|
| status | 355 / 2.2 (0.06) | 653 / 3.7 |
| graph | 495 / 316 (0.67) | 893 / 275 |
| sessions | 652 / 105 (0.07) | 560 / 165 |
| tools (400 newest sessions) | 543 / 131 (0.04) | 741 / 239 |
| traces | 27 / 56 (0.14) | 136 / 67 |

`tools` is bounded by `sessions` (400 by default) and `MAX_SCAN_ROWS`, so it does not grow with the DB.

## Reproduce

```bash
export PYTHONPATH=<hermes-agent checkout>      # a plain checkout, not the live ~/.hermes one
HERMES_HOME=<home> <hermes python> scripts/perf.py [test/backend/legacy_plugin_api.py] [--profile 12] [--explain]
<hermes python> scripts/seed_big.py --home <empty dir> --sessions 50000 --per 20
npm test && <hermes python> test/backend/test_plugin_api.py && <hermes python> test/backend/test_parity.py
```
