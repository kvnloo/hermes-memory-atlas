// A scripted tour of Memory Atlas for screenshots and video: the real plugin code in headless Chromium, against
// the SDK stand-in and the plugin's real backend, reading the home you name. Read-only: the home is never written.
//
//   HERMES_PYTHON=<hermes python> node scripts/tour.mjs --home /path/to/HERMES_HOME [--out docs/media]
//       [--only desktop|mobile] [--previews] [--window 7|30|90|all] [--pace 1] [--no-video] [--shots]
//   node scripts/tour.mjs --story pick --home <home> --out <dir>    separate named clips for one story: see story.mjs
//
//   --home      the Hermes home to read. Without it a temporary home is seeded with synthetic data.
//   --previews  turn message text previews on in the setup flow (off by default, as in the plugin).
//   --pace      multiplies every pause (0.3 for a quick check, 1.5 for a slower film).
//   --shots     also save a PNG at each moment (tour-<size>-<moment>.png).
// Writes <out>/tour-desktop.webm (1440x900) and <out>/tour-mobile.webm (390x844).
// Moments: setup choices, data-set switch glide, sort refile, Watch it learn, live pulse, hold-to-read,
// trace timeline playback. A moment the data cannot show (no sessions, say) is skipped and named.
//
// Live pulse needs something to arrive while you watch. The tour does not write to the home, so it holds back the
// three newest skills or memories from the first loads and then lets the real answer through: what pulses is real.
import { chromium } from "playwright";
import { mkdirSync, renameSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { startHarness, launch, page$, root } from "./harness.mjs";

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, d) => { const i = argv.indexOf(`--${name}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const home = opt("home", null), out = resolve(opt("out", join(root, "docs/media")));
const only = opt("only", ""), pace = Number(opt("pace", "1")) || 1, win = opt("window", "all");
const SIZES = [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]].filter(([n]) => !only || n === only);
const tid = (id) => `[data-testid="${id}"]`;
mkdirSync(out, { recursive: true });

// --story <name>: separate named clips that follow one story (scripts/story.mjs) instead of the one long tour
if (opt("story", null)) {
  const { runStory } = await import("./story.mjs");
  const bad = await runStory({ story: opt("story"), home: home ? resolve(home) : null, out, only, pace, day: opt("day", "2026-12-01"), shots: flag("shots"), clips: opt("clips", "").split(",").filter(Boolean) })
    .catch((e) => { console.error(String(e?.message ?? e)); return 1; });
  process.exit(bad ? 1 : 0);
}

const browser = await launch(chromium);
const H = await startHarness({ home: home ? resolve(home) : null }).catch(async (e) => { await browser.close(); throw e; });
let failed = 0;
try {
  for (const [name, viewport] of SIZES) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: viewport.width < 500, ...(flag("no-video") ? {} : { recordVideo: { dir: out, size: viewport } }) });
    const page = await ctx.newPage(), $ = page$(page), video = page.video();
    const errors = [];
    page.on("pageerror", (e) => { const s = (e?.stack ?? String(e)).split("\n").slice(0, 4).join(" | "); if (!errors.includes(s)) errors.push(s); });
    const pause = (ms) => page.waitForTimeout(ms * pace);
    const shot = (m) => (flag("shots") ? page.screenshot({ path: join(out, `tour-${name}-${m}.png`) }) : null);
    const moment = async (label, fn) => { try { await fn(); await shot(label.replace(/\W+/g, "-")); console.log(`${name}  ok    ${label}`); } catch (e) { console.log(`${name}  skip  ${label}: ${String(e?.message ?? e).split("\n")[0]}`); } };
    const has = async (id) => (await page.locator(`${tid("datasets")} [data-id="${id}"]`).count()) > 0;
    const seg = async (group, id) => { const b = page.locator(`${tid(group)} [data-id="${id}"]`); if (await b.count()) { await b.first().scrollIntoViewIfNeeded(); await b.first().click(); await pause(450); } };

    // hold back the newest three nodes of the learning graph until `release` (see the header)
    let release = false;
    await page.route("**/api/plugins/memory-atlas/graph*", async (route) => {
      const res = await route.fetch();
      if (release) return route.fulfill({ response: res });
      const body = await res.json();
      const when = (n) => Math.max(0, ...Object.entries(n).filter(([k, v]) => typeof v === "number" && /at$|time|ts$/i.test(k)).map(([, v]) => v));
      const drop = new Set([...(body.nodes ?? [])].sort((a, b) => when(b) - when(a)).slice(0, 3).map((n) => n.id));
      if (body.nodes) body.nodes = body.nodes.filter((n) => !drop.has(n.id));
      if (body.edges) body.edges = body.edges.filter((e) => !drop.has(e.source) && !drop.has(e.target));
      return route.fulfill({ response: res, json: body });
    });

    await page.goto(H.url + "/");
    await moment("setup choices", async () => {
      await page.waitForSelector(tid("setup"));
      await pause(1400);
      await page.click(tid("setup-next")); await pause(900);
      await seg("lens-sessions", "size"); await seg("rings-tools", "use");
      await pause(700);
      await page.click(tid("setup-next")); await pause(700);
      await seg("window", win); await pause(700);
      await page.click(tid("setup-next")); await pause(700);
      if (flag("previews")) { await page.click(tid("previews") + ' [role="switch"]'); await pause(800); }
      await page.click(tid("setup-next")); await pause(700);
      await seg("refresh", "10"); await pause(900);
      await page.click(tid("setup-done"));
      await $.ready();
      await pause(2600);
    });

    await moment("sort refile", async () => {
      for (const lens of ["time", "use", "origin", "path"]) { await seg("sort", lens); await pause(1900); }
    });

    await moment("map as filter", async () => {
      const chips = page.locator(tid("legend") + " [data-group]");
      for (const i of [0, 2]) if ((await chips.count()) > i) { await chips.nth(i).click(); await pause(1500); }
      await page.click(tid("clear")); await pause(900);
    });

    await moment("Watch it learn", async () => {
      await page.click(tid("replay"));
      await page.waitForSelector(tid("player"));
      await page.waitForFunction((s) => { const d = document.querySelector(s).dataset; return d.lit === d.count; }, $.rootSel, { timeout: 30000 });
      await pause(900);
      await page.click(tid("replay")); await pause(600);
    });

    await moment("live pulse", async () => {
      release = true;
      await page.waitForFunction((s) => { const el = document.querySelector(s); return el && el.textContent.trim().length > 0; }, tid("live"), { timeout: 16000 });
      await pause(3200);
    });

    await moment("hold to read", async () => {
      const d = await $.dot(7, 3);
      await pause(500);
      await page.mouse.move(d.x, d.y); await page.mouse.down();
      await page.waitForSelector(tid("peek"), { timeout: 4000 });
      await pause(2200);
      await page.mouse.up();
      await page.waitForSelector(tid("card")); await pause(2400);
      await page.click(tid("card-close")); await $.fit(); await pause(900);
    });

    await moment("data-set switch glide", async () => {
      for (const id of ["sessions", "tools"]) if (await has(id)) { await $.dataset(id); await pause(2300); }
      if (await has("sessions")) { await $.dataset("sessions"); for (const lens of ["model", "time", "path"]) { await seg("sort", lens); await pause(1700); } }
    });

    await moment("trace timeline playback", async () => {
      if (!(await has("traces"))) throw new Error("no event traces tab");
      await $.dataset("traces"); await pause(1800);
      const d = await $.dot(0, 2);
      await page.mouse.click(d.x, d.y);
      await page.waitForSelector(tid("timeline")); await pause(1200);
      await page.click(tid("replay"));
      await page.waitForSelector(tid("player"));
      await page.waitForFunction((s) => { const d = document.querySelector(s).dataset; return d.lit === d.count; }, $.rootSel, { timeout: 45000 }).catch(() => {});
      await pause(1500);
    });

    await ctx.close(); // finishes the video file
    if (video) { const to = join(out, `tour-${name}.webm`), from = await video.path(); if (existsSync(from)) renameSync(from, to); console.log(`${name}  video ${to}`); }
    if (errors.length) { failed++; console.log(`${name}  page errors:\n  ${errors.join("\n  ")}`); }
  }
} finally { await browser.close(); H.stop(); }
process.exit(failed ? 1 : 0);
