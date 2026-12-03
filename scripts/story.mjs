// Story clips: the tour's shots for one scripted story, each a separate clean clip (one recording per shot, the
// setup flow skipped by seeding the plugin's own settings). Run through the tour:
//
//   HERMES_PYTHON=<hermes python> node scripts/tour.mjs --story pick --home /path/to/HERMES_HOME --out <dir>
//       [--only desktop|mobile] [--clips 01,04] [--pace 1] [--day 2026-12-01] [--shots]
//
// Story "pick" (what a fleet forgot and what it kept), from the home's own session store:
//   01-day      sessions: fly to the task that ran most often on --day, light its runs alone
//   02-stuck-a  trace playback of the first run of that task: the same tool error, over and over
//   03-stuck-b  trace playback of the session with the most such errors
//   04-blocked  traces of every session one approval rule refused: sort by kind, then by outcome: the refusals refile into one wedge
//   05-skill    hold-to-read on the most-used skill
//   06-learn    Watch it learn on skills & memories
// Writes <out>/<clip>.webm (1440x900 page, recorded at 2x) and <out>/<clip>-phone.webm (390x844 page, 2x),
// <out>/counts.json (story_counts.py: the real counts, plus the session titles each clip can show) and
// <out>/clips.json (per clip: seconds, and `lead`: seconds of page load before the shot starts, to trim).
//
// Text: previews stay off. The two trace playbacks ask for the failed tool results only (previews=failures):
// the error lines a tool returned are shown; what a person or the model wrote, and every result that worked, is not. Read-only: the home is never written.
import { chromium } from "playwright";
import { spawnSync } from "node:child_process";
import { mkdirSync, renameSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { startHarness, launch, page$, root } from "./harness.mjs";

const tid = (id) => `[data-testid="${id}"]`;
const LABELS = /agent-[a-z]\b|devbox|~\/\.hermes/i;

export async function runStory({ story, home, out, only, pace, day, shots, clips: wanted }) {
  if (story !== "pick") throw new Error(`unknown story "${story}" (known: pick)`);
  if (!home) throw new Error("--story needs --home (the story is counted from a real session store)");
  mkdirSync(out, { recursive: true });
  const py = spawnSync(process.env.HERMES_PYTHON, [join(root, "scripts/story_counts.py"), "--home", home, "--day", day], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (py.status !== 0) throw new Error("story_counts.py failed:\n" + py.stderr);
  const counts = JSON.parse(py.stdout);
  const runs = counts.repeated_task.sessions.map((s) => s.id), stuckA = runs[0], stuckB = counts.timeouts.per_session[0]?.id, blocked = counts.approval_header.session_ids;
  const SIZES = [["", { width: 1440, height: 900 }], ["-phone", { width: 390, height: 844 }]].filter(([n]) => !only || (only === "mobile") === !!n);

  const browser = await launch(chromium);
  const H = await startHarness({ home }).catch(async (e) => { await browser.close(); throw e; });
  const report = [], visible = {};
  let failed = 0;

  // one clip: its own context (so its own video), settings seeded so the page opens straight on the map
  async function clip(name, suffix, viewport, { dataset, settings = {} }, fn) {
    if (wanted.length && !wanted.some((w) => name.startsWith(w))) return;
    const phone = viewport.width < 500;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: phone, recordVideo: { dir: out, size: { width: viewport.width * 2, height: viewport.height * 2 } } });
    const saved = { version: 1, onboarded: true, window: "all", include: { subagent: true, cron: false, hidden: false }, previews: false, pulse: true, refresh: "0", theme: "dark", ...settings };
    await ctx.addInitScript(([s, d]) => { localStorage.setItem("memory-atlas:settings", JSON.stringify(s)); localStorage.setItem("memory-atlas:dataset", JSON.stringify(d)); }, [saved, dataset]);
    // A long session title is held to one line in the side panel (cut with "…" by the browser): the first words
    // name the task, and the tail of a real title is where a host or profile label tends to sit.
    await ctx.addInitScript(() => addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = ".matlas-side .matlas-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:24ch}"; document.head.appendChild(st); }));
    const page = await ctx.newPage(), $ = page$(page), video = page.video(), t0 = Date.now(), errors = [], seen = new Set();
    page.on("pageerror", (e) => errors.push(String(e?.message ?? e).split("\n")[0]));
    const S = {
      page, $, phone, pause: (ms) => page.waitForTimeout(ms * pace),
      shot: (m) => (shots ? page.screenshot({ path: join(out, `${name}${suffix}-${m}.png`) }) : null),
      atlas: (fn, arg) => page.evaluate(([sel, src, arg]) => new Function("A", "arg", `return (${src})(A, arg)`)(document.querySelector(sel).__atlas.current, arg), [$.rootSel, fn.toString(), arg]),
      seg: async (group, id) => { const b = page.locator(`${tid(group)} [data-id="${id}"]`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); },
      // every session title this clip put on screen (cards, timelines; the map's ring names are the same titles, cut)
      titles: async (list = []) => { for (const t of [...list, ...(await page.locator(`${tid("card-title")}, ${tid("timeline")} .matlas-title`).allTextContents())]) if (t) seen.add(t.trim()); },
    };
    let lead = 0, ok = true;
    try {
      await page.goto(H.url + "/");
      await $.ready();
      await page.waitForTimeout(900); // the opening glide settles; everything before this is `lead`
      lead = (Date.now() - t0) / 1000;
      await fn(S);
      await S.titles();
      await S.shot("end");
    } catch (e) { ok = false; failed++; console.log(`${name}${suffix}  FAILED ${String(e?.message ?? e).split("\n")[0]}`); }
    const seconds = (Date.now() - t0) / 1000;
    await ctx.close();
    const file = `${name}${suffix}.webm`, from = video ? await video.path() : null;
    if (from && existsSync(from)) renameSync(from, join(out, file));
    if (errors.length) { failed++; console.log(`${name}${suffix}  page errors: ${[...new Set(errors)].join(" | ")}`); }
    report.push({ file, ok, seconds: +seconds.toFixed(1), lead: +lead.toFixed(1), size: `${viewport.width * 2}x${viewport.height * 2}` });
    visible[name] = [...new Set([...(visible[name] ?? []), ...seen])];
    console.log(`${name}${suffix}  ${ok ? "ok" : "failed"}  ${seconds.toFixed(1)} s`);
  }

  // open one session's trace timeline (tap its first event), fold open every repeated-failure group, play it by hand
  // at a readable pace (the page's own slider), and stop on the session's last message
  async function playTrace(S, sid, perStep) {
    const { page, $ } = S;
    await page.evaluate(([sel, ids]) => document.querySelector(sel).__traces(ids), [$.rootSel, [sid]]);
    await page.waitForFunction(([sel, sid]) => { const A = document.querySelector(sel).__atlas?.current; return document.querySelector(sel).dataset.ready === "1" && A?.graph.leaves.length && A.graph.leaves.every((n) => String(n.id).startsWith(sid)); }, [$.rootSel, sid], { timeout: 15000 });
    await S.pause(1600);
    // zoomed in so the tap cannot land on a neighbour, then back out to the whole session
    const d = await $.dot(`${sid}#0`, 3);
    await page.mouse.click(d.x, d.y);
    await page.waitForSelector(tid("timeline"), { timeout: 6000 });
    await S.atlas((A) => A.fitAll(800)); await page.waitForTimeout(900);
    await S.pause(1400); await S.shot("folded");
    for (const g of await page.locator(tid("timeline-group")).all()) { await g.click(); await S.pause(500); }
    await S.pause(900);
    await page.click(tid("replay")); await page.waitForSelector(tid("player"));
    // moving the page's own slider stops its clock: the tour steps it, one event at a time
    const n = Number(await page.locator(`${tid("player")} input[type=range]`).getAttribute("max"));
    const step = (pos) => page.locator(`${tid("player")} input[type=range]`).evaluate((el, pos) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(pos)); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, pos);
    await step(0);
    for (let pos = 0; pos <= n; pos++) { await step(pos); await S.pause(perStep); if (pos === Math.floor(n / 2)) await S.shot("wall"); }
    await S.pause(2600);
    return n;
  }

  try {
    for (const [suffix, viewport] of SIZES) {
      await clip("01-day", suffix, viewport, { dataset: "sessions" }, async (S) => {
        const { page, $ } = S;
        await S.pause(1800);
        await S.atlas((A, ids) => A.flyToIds(ids, 1500), runs); await page.waitForTimeout(1700); await S.pause(700);
        const d = await $.dot(runs[0], 0);
        await page.mouse.click(d.x, d.y);
        await page.waitForSelector(tid("act-same"), { timeout: 6000 }); await S.titles(); await S.pause(1600);
        await page.click(tid("act-same")); await page.waitForSelector(tid("same")); await S.pause(1500);
        await S.shot("card");
        await page.click(tid("card-close")); await S.pause(500);
        await S.atlas((A, ids) => A.flyToIds(ids, 1200), runs); await S.pause(3200);
      });

      await clip("02-stuck-a", suffix, viewport, { dataset: "sessions", settings: { previews: "failures" } }, (S) => playTrace(S, stuckA, 240));
      if (stuckB && stuckB !== stuckA) await clip("03-stuck-b", suffix, viewport, { dataset: "sessions", settings: { previews: "failures" } }, (S) => playTrace(S, stuckB, 240));

      // opens sorted by kind, not by session: thirty-two ring names at once would put titles with host and profile
      // labels on screen, and the shot is about the outcome, not about which session
      await clip("04-blocked", suffix, viewport, { dataset: "sessions" }, async (S) => {
        const { page, $ } = S;
        await page.evaluate(([sel, ids]) => document.querySelector(sel).__traces(ids, "kind"), [$.rootSel, blocked]);
        await page.waitForSelector(tid("trace-all"), { timeout: 15000 }); await $.ready();
        await page.waitForTimeout(1200); await S.atlas((A) => A.fitAll(600)); await page.waitForTimeout(800);
        await S.pause(2200); await S.shot("by-kind");
        await S.seg("sort", "outcome"); await page.waitForTimeout(1400); await S.atlas((A) => A.fitAll(700)); await page.waitForTimeout(900); await S.pause(1800); await S.shot("by-outcome");
        const chip = page.locator(`${tid("legend")} [data-group="refused"]`);
        if (await chip.count()) { await chip.first().click(); await S.pause(3000); await S.shot("refused"); }
      });

      await clip("05-skill", suffix, viewport, { dataset: "skills" }, async (S) => {
        const { page, $ } = S;
        await S.pause(1200);
        await S.seg("sort", "use"); await S.pause(2400);
        const id = await S.atlas((A, name) => A.graph.leaves.find((n) => n.name === name || String(n.id).endsWith(name))?.id ?? null, counts.top_skill.name);
        if (!id) throw new Error(`the most-used skill (${counts.top_skill.name}) is not on the map`);
        await S.atlas((A, id) => A.zoomOn(id, 2.4, 1300), id); await page.waitForTimeout(1500); await S.pause(600);
        const d = await $.dot(id, 0);
        await page.mouse.move(d.x, d.y); await page.mouse.down();
        await page.waitForSelector(tid("peek"), { timeout: 4000 }); await S.pause(2400); await S.shot("peek");
        await page.mouse.up();
        await page.waitForSelector(tid("card")); await S.pause(3600);
      });

      await clip("06-learn", suffix, viewport, { dataset: "skills" }, async (S) => {
        const { page, $ } = S;
        await S.pause(1200);
        await page.click(tid("replay")); await page.waitForSelector(tid("player"));
        await page.waitForTimeout(2500); await S.shot("mid");
        await page.waitForFunction((s) => { const d = document.querySelector(s).dataset; return d.lit === d.count; }, $.rootSel, { timeout: 60000 });
        await S.pause(2600);
      });
    }
  } finally { await browser.close(); H.stop(); }

  // a partial run (--clips) keeps what an earlier run in the same folder recorded for the other clips
  if (wanted.length) try {
    const old = JSON.parse(readFileSync(join(out, "counts.json"), "utf8")).visible_titles.by_clip, was = JSON.parse(readFileSync(join(out, "clips.json"), "utf8"));
    for (const [k, v] of Object.entries(old)) if (!(k in visible)) visible[k] = v;
    report.unshift(...was.filter((r) => !report.some((x) => x.file === r.file)));
    report.sort((a, b) => a.file.includes("-phone") - b.file.includes("-phone") || a.file.localeCompare(b.file));
  } catch { /* no earlier run */ }
  const all = [...new Set(Object.values(visible).flat())];
  writeFileSync(join(out, "counts.json"), JSON.stringify({ story, ...counts, clips: { "01-day": runs, "02-stuck-a": stuckA, "03-stuck-b": stuckB, "04-blocked": blocked.length + " sessions (approval_header.session_ids)" },
    previews: { default: "off", "02-stuck-a": "failed tool results only (error lines)", "03-stuck-b": "failed tool results only (error lines)" },
    visible_titles: { note: "session titles a clip puts on screen, given here in full. On screen each is cut: the side panel shows one line of at most 24ch (about 28 characters), the map's ring names the first 28 characters. `flagged` carry a host or profile label.", by_clip: visible, flagged: all.filter((t) => LABELS.test(t)) } }, null, 2) + "\n");
  writeFileSync(join(out, "clips.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(`counts ${join(out, "counts.json")}`);
  return failed;
}
