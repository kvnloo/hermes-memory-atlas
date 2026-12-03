// Browser test: the real plugin code in headless Chromium, against the SDK stand-in and the plugin's real backend
// reading a synthetic seeded home. Run: HERMES_PYTHON=<hermes python> npm run test:browser
// Writes screenshots (synthetic data only) to docs/media/ when SHOTS=1.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { startHarness, launch, page$, root } from "../../scripts/harness.mjs";

const SHOTS = process.env.SHOTS === "1", media = join(root, "docs/media");
if (SHOTS) mkdirSync(media, { recursive: true });
const browser = await launch(chromium);
const H = await startHarness().catch(async (e) => { await browser.close(); throw e; });
const errors = [];
let passed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log("ok   " + name); } catch (e) { console.log("FAIL " + name + "\n" + (e?.stack ?? e)); throw e; } };
const open = async (viewport) => {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: viewport.width < 500 });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(H.url + "/");
  return { ctx, page, $: page$(page) };
};
const shot = (page, name) => (SHOTS ? page.screenshot({ path: join(media, name) }) : null);
const tid = (id) => `[data-testid="${id}"]`;
const num = async ($, a) => Number(await $.attr(a));

try {
  // ---------------- desktop, 1440 wide ----------------
  const { ctx, page, $ } = await open({ width: 1440, height: 900 });

  await step("first open shows the setup flow, not the map", async () => {
    await page.waitForSelector(tid("setup") + '[data-step="data"]');
    assert.equal(await page.locator(tid("map")).count(), 0);
    assert.equal(await page.locator(tid("set-skills") + ' [role="switch"]').getAttribute("aria-checked"), "true");
    await shot(page, "onboarding-1-data.png");
  });

  await step("onboarding: non-default choices in every step", async () => {
    await page.click(tid("setup-next"));
    await page.waitForSelector(tid("setup") + '[data-step="arrange"]');
    await $.seg("rings-skills", "origin");
    await $.seg("lens-skills", "time");
    await $.seg("rings-sessions", "model");
    await $.seg("lens-sessions", "size");
    await $.seg("rings-tools", "health");
    await shot(page, "onboarding-2-arrange.png");
    await page.click(tid("setup-next"));
    await $.seg("window", "7");
    await page.click(tid("inc-subagent") + ' [role="switch"]');
    await page.click(tid("setup-next"));
    await page.click(tid("previews") + ' [role="switch"]');
    await shot(page, "onboarding-4-privacy.png");
    await page.click(tid("setup-next"));
    await page.click(tid("pulse") + ' [role="switch"]');
    await $.seg("refresh", "0");
    await $.seg("theme", "light");
    await $.seg("density", "compact");
    await page.click(tid("setup-done"));
    await $.ready();
  });

  const chosen = {};
  await step("the choices change what the map draws", async () => {
    assert.equal(await $.attr("dataset"), "skills");
    assert.equal(await $.attr("rings"), "origin");
    assert.equal(await $.attr("lens"), "time");
    assert.equal(await $.attr("mode"), "light");
    assert.equal(await $.attr("density"), "compact");
    assert.equal(await $.attr("pulse"), "off");
    const groups = await page.locator(tid("legend") + " [data-group]").evaluateAll((els) => els.map((e) => e.dataset.group));
    assert.ok(groups.length >= 2 && groups.length <= 6, "time bands in the legend: " + groups);
    await $.seg("sort", "path"); // ring 1 is Origin now
    const origin = await page.locator(tid("legend") + " [data-group]").evaluateAll((els) => els.map((e) => e.dataset.group));
    assert.ok(origin.includes("memory") && origin.includes("used"), "origin groups: " + origin);
    await $.dataset("sessions");
    assert.equal(await $.attr("rings"), "model");
    assert.equal(await $.attr("lens"), "size");
    assert.match(await $.attr("path"), /days=7/);
    assert.match(await $.attr("path"), /include=subagent/);
    chosen.sessions7 = await num($, "count");
    chosen.light = await page.evaluate((s) => { const c = document.querySelector(s + " canvas"), d = c.getContext("2d").getImageData(4, 4, 1, 1).data; return d[0] + d[1] + d[2]; }, $.rootSel);
    assert.ok(chosen.light > 600, "light map background");
    await $.dataset("tools");
    assert.equal(await $.attr("rings"), "health");
    assert.match(await $.attr("path"), /previews=1/);
    await $.dataset("traces");
    assert.match(await $.attr("path"), /previews=1/);
  });

  await step("customize: back to dark, comfortable, 90 days, default rings", async () => {
    await page.click(tid("customize"));
    await page.waitForSelector(tid("setup") + '[data-step="data"]');
    await page.click(tid("setup-next"));
    await $.seg("rings-skills", "purpose"); await $.seg("lens-skills", "path");
    await $.seg("rings-sessions", "source"); await $.seg("lens-sessions", "path");
    await $.seg("rings-tools", "toolset");
    await page.click(tid("setup-next"));
    await $.seg("window", "90");
    await page.click(tid("setup-next")); await page.click(tid("setup-next"));
    await page.click(tid("pulse") + ' [role="switch"]');
    await $.seg("theme", "app"); await $.seg("density", "comfortable");
    await page.click(tid("setup-done"));
    await $.dataset("sessions");
    assert.equal(await $.attr("mode"), "dark");
    assert.equal(await $.attr("rings"), "source");
    const n90 = await num($, "count");
    assert.ok(n90 > chosen.sessions7, `90 days shows more sessions than 7 (${n90} > ${chosen.sessions7})`);
    const dark = await page.evaluate((s) => { const c = document.querySelector(s + " canvas"), d = c.getContext("2d").getImageData(4, 4, 1, 1).data; return d[0] + d[1] + d[2]; }, $.rootSel);
    assert.ok(dark < 200, "dark map background");
  });

  await step("all four data sets draw", async () => {
    for (const id of ["skills", "sessions", "tools", "traces"]) {
      await $.dataset(id);
      await page.waitForTimeout(900);
      assert.ok((await num($, "count")) > 0, id + " has items");
      assert.ok((await num($, "groups")) > 0, id + " has groups");
      assert.ok((await $.inked()) > 12, id + " canvas is drawn");
      const c = await page.locator($.rootSel + " canvas").evaluate((el) => { const r = el.getBoundingClientRect(), p = el.parentElement.getBoundingClientRect(); return [el.width, Math.round(r.width * devicePixelRatio), Math.round(r.width), Math.round(p.width)]; });
      assert.ok(Math.abs(c[0] - c[1]) <= 2 && c[2] === c[3], "canvas matches its container: " + c);
      await shot(page, `${id}.png`);
    }
  });

  await step("the canvas tracks its container on resize", async () => {
    await page.setViewportSize({ width: 1100, height: 700 });
    await page.waitForTimeout(300);
    const c = await page.locator($.rootSel + " canvas").evaluate((el) => [el.width, Math.round(el.getBoundingClientRect().width * devicePixelRatio)]);
    assert.ok(Math.abs(c[0] - c[1]) <= 2, "after resize: " + c);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);
  });

  await step("skills: sort pill refiles the same dots; the legend filters the map", async () => {
    await $.dataset("skills");
    const total = await num($, "count");
    const before = await page.locator(tid("legend") + " [data-group]").evaluateAll((els) => els.map((e) => e.dataset.group));
    for (const lens of ["origin", "time", "use"]) {
      await $.seg("sort", lens);
      assert.equal(await $.attr("lens"), lens);
      assert.equal(await num($, "count"), total);
      const g = await page.locator(tid("legend") + " [data-group]").evaluateAll((els) => els.map((e) => e.dataset.group));
      assert.notDeepEqual(g, before, lens + " regroups");
    }
    await page.waitForTimeout(700);
    await shot(page, "skills-sort-use.png");
    await $.seg("sort", "path");
    await page.locator(tid("legend") + " [data-group]").first().click();
    const lit = await num($, "lit");
    assert.ok(lit > 0 && lit < total, `one purpose lit: ${lit} of ${total}`);
    assert.match(await page.textContent(tid("count")), / of /);
    await page.click('[data-pin="memories"]');
    assert.ok((await num($, "lit")) <= lit);
    await page.waitForTimeout(500);
    await shot(page, "skills-filter.png");
    await page.click(tid("clear"));
    assert.equal(await num($, "lit"), total);
  });

  await step("hold a dot to read it; let go to open its card with the SKILL.md text", async () => {
    const d = await $.dot(5);
    await page.mouse.move(d.x, d.y);
    await page.mouse.down();
    await page.waitForSelector(tid("peek"), { timeout: 3000 });
    assert.ok((await page.textContent(tid("peek"))).length > 3);
    await shot(page, "skills-hold.png");
    await page.mouse.up();
    await page.waitForSelector(tid("card"));
    assert.equal(await page.locator(tid("peek")).count(), 0);
    await page.waitForSelector(tid("card-text"), { timeout: 5000 });
    assert.ok((await page.textContent(tid("card-text"))).length > 20);
    await page.waitForTimeout(600);
    await shot(page, "skills-card.png");
    await page.click(tid("card-close"));
    assert.equal(await page.locator(tid("card")).count(), 0);
    await $.fit();
  });

  await step("a tap opens a memory's card with its text", async () => {
    const id = await page.evaluate((s) => document.querySelector(s).__atlas.current.graph.leaves.find((n) => n.t.kind === "memory").id, $.rootSel);
    const d = await $.dot(id);
    await page.mouse.click(d.x, d.y);
    await page.waitForSelector(tid("card-text"), { timeout: 5000 });
    assert.match(await page.textContent(tid("card") + " .matlas-kicker"), /memory/i);
    await page.click(tid("card-close")); await $.fit();
  });

  await step("Watch it learn replays the map in the order things were learned", async () => {
    const total = await num($, "count");
    assert.equal(await page.textContent(tid("replay")), "Watch it learn");
    await page.click(tid("replay"));
    await page.waitForSelector(tid("player"));
    await page.waitForFunction((s) => { const n = Number(document.querySelector(s).dataset.lit); return n > 0 && n < Number(document.querySelector(s).dataset.count); }, $.rootSel);
    await shot(page, "skills-replay.png");
    await page.waitForFunction((s) => document.querySelector(s).dataset.lit === document.querySelector(s).dataset.count, $.rootSel, { timeout: 20000 });
    await page.click(tid("replay"));
    assert.equal(await page.locator(tid("player")).count(), 0);
    assert.equal(await num($, "lit"), total);
  });

  await step("sessions: lenses, card, open the session in the app, jump to its trace", async () => {
    await $.dataset("sessions");
    for (const lens of ["model", "time", "size", "tokens"]) { await $.seg("sort", lens); assert.equal(await $.attr("lens"), lens); }
    await page.waitForTimeout(700);
    await shot(page, "sessions-size.png");
    const d = await $.dot(3);
    await page.mouse.click(d.x, d.y);
    await page.waitForSelector(tid("card"));
    assert.match(await page.textContent(tid("card")), /messages/);
    await page.click(tid("act-open"));
    assert.equal(await page.evaluate(() => document.documentElement.dataset.opened), d.id);
    await shot(page, "sessions-card.png");
    await page.click(tid("act-trace"));
    await page.waitForSelector(`${$.rootSel}[data-dataset="traces"][data-ready="1"]`);
    assert.ok(decodeURIComponent(await $.attr("path")).includes("session=" + d.id));
    assert.equal(await num($, "groups"), 1);
  });

  await step("traces: an event opens the session timeline; playback walks it", async () => {
    await page.waitForTimeout(500);
    const d = await $.dot(0);
    await page.mouse.click(d.x, d.y);
    await page.waitForSelector(tid("timeline"));
    const rows = await page.locator(tid("timeline-rows") + " li").count();
    assert.ok(rows >= 2, "timeline rows: " + rows);
    assert.equal(await page.locator(tid("card-body")).count() + await page.locator(tid("card-notext")).count(), 1);
    await page.click(tid("replay"));
    await page.waitForFunction((s) => Number(document.querySelector(s).dataset.lit) >= 2, $.rootSel, { timeout: 8000 });
    await shot(page, "traces-timeline.png");
    await page.click(tid("replay"));
    await page.click(tid("timeline-rows") + " li:nth-child(2) button");
    assert.equal(await page.locator(tid("timeline-rows") + ' [aria-current="true"]').count(), 1);
    await page.click(tid("timeline-close"));
    await page.click(tid("trace-all"));
    await $.ready();
    assert.ok((await num($, "groups")) > 1, "newest sessions again");
    await $.seg("sort", "outcome");
    assert.equal(await $.attr("lens"), "outcome");
    await page.click('[data-pin="failed"]');
    assert.ok((await num($, "lit")) < (await num($, "count")));
  });

  await step("traces: a stuck run reads as failures, folds into one row that opens; map labels stay inside", async () => {
    await page.click(tid("clear")).catch(() => {});
    await $.seg("sort", "path");
    await page.waitForTimeout(1200); // the refile glide
    const id = await page.evaluate((sel) => { const A = document.querySelector(sel).__atlas.current; return A.graph.leaves.find((n) => String(n.id).startsWith("synth-stuck"))?.id ?? null; }, $.rootSel);
    assert.ok(id, "the stuck session is among the newest traces");
    const labels = () => page.evaluate((sel) => ({ ...document.querySelector(sel + " canvas").__labels }), $.rootSel);
    const before = await labels();
    const d = await $.dot(id, 3);
    await page.mouse.click(d.x, d.y);
    await page.waitForSelector(tid("timeline"), { timeout: 6000 });
    const g = page.locator(tid("timeline-group"));
    assert.equal(await g.count(), 1);
    assert.equal(await g.getAttribute("data-out"), "error"); assert.equal(await g.getAttribute("data-n"), "6");
    assert.match(await g.textContent(), /failed ×6/);
    const red = await g.evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.notEqual(red, "rgba(0, 0, 0, 0)", "the group is tinted");
    const folded = await page.locator(tid("timeline-rows") + " li").count();
    await g.click();
    assert.equal(await g.getAttribute("aria-expanded"), "true");
    assert.equal(await page.locator(tid("timeline-rows") + " li").count(), folded + 12, "six calls and six results under it");
    assert.equal(await page.locator(tid("timeline-rows") + ' .matlas-item[data-kind="result"][data-out="error"]').count(), 6);
    assert.equal(await page.locator(tid("timeline-rows") + ' [data-kind="result"] .matlas-out').first().textContent(), "failed");
    await shot(page, "traces-failed-run.png");
    await g.click();
    assert.equal(await page.locator(tid("timeline-rows") + " li").count(), folded);
    // the other sessions step back while this one is read, and nothing is drawn past the canvas sides
    assert.equal(await num($, "lit"), 14, "only this session's events stay lit");
    await page.waitForTimeout(600);
    const after = await labels();
    assert.ok(after.drawn > before.drawn && after.outside === 0, "labels inside the canvas: " + JSON.stringify(after));
    assert.ok(after.dropped > before.dropped, "other sessions' edge tags are not drawn: " + JSON.stringify(after));
    await page.click(tid("timeline-close"));
  });

  await step("tools: failures lens, card lists recent calls that link to their session", async () => {
    await $.dataset("tools");
    await $.seg("sort", "health"); await $.seg("sort", "recency"); await $.seg("sort", "use");
    await page.waitForTimeout(1200); // the refile glide
    const d = await $.dot(0);
    await page.mouse.click(d.x, d.y);
    await page.waitForSelector(tid("card-rows"));
    assert.ok((await page.locator(tid("card-rows") + " li").count()) > 0);
    assert.match(await page.textContent(tid("card")), /calls in/);
    await page.waitForTimeout(500);
    await shot(page, "tools-card.png");
    await page.click(tid("card-rows") + " li:first-child button");
    await page.waitForSelector(`${$.rootSel}[data-dataset="traces"][data-ready="1"]`);
    assert.match(await $.attr("path"), /session=/);
  });

  await step("text previews off: no message text reaches the page", async () => {
    await page.click(tid("customize"));
    await page.click(tid("setup-next")); await page.click(tid("setup-next")); await page.click(tid("setup-next"));
    await page.click(tid("previews") + ' [role="switch"]');
    await page.click(tid("setup-next")); await page.click(tid("setup-done"));
    await $.dataset("traces");
    await page.waitForFunction((s) => { const d = document.querySelector(s).dataset; return d.ready === "1" && !d.path.includes("session=") && Number(d.groups) > 1; }, $.rootSel);
    await page.waitForTimeout(600);
    assert.doesNotMatch(await $.attr("path"), /previews/);
    const d = await $.dot(0);
    await page.mouse.click(d.x, d.y);
    await page.waitForSelector(tid("card-notext"));
    assert.equal(await page.locator(tid("card-body")).count(), 0);
    await page.click(tid("timeline-close"));
  });

  await step("hiding a data set removes its tab", async () => {
    await page.click(tid("customize"));
    await page.click(tid("set-tools") + ' [role="switch"]');
    for (let i = 0; i < 4; i++) await page.click(tid("setup-next"));
    await page.click(tid("setup-done"));
    await $.ready();
    assert.equal(await page.locator(tid("datasets") + ' [data-id="tools"]').count(), 0);
    assert.equal(await page.locator(tid("datasets") + " [data-id]").count(), 3);
  });

  await step("Settings page: same choices, saved as changed; palette commands", async () => {
    await page.click(tid("nav-settings"));
    await page.waitForSelector(tid("settings-form"));
    await page.click(tid("set-tools") + ' [role="switch"]');
    await page.locator(tid("settings-form") + " " + tid("density") + ' [data-id="compact"]').click();
    await shot(page, "settings-page.png");
    await page.click(tid("settings-open"));
    await $.ready();
    assert.equal(await page.locator(tid("datasets") + " [data-id]").count(), 4);
    assert.equal(await $.attr("density"), "compact");
    await page.click(tid("cmd-customize"));
    await page.waitForSelector(tid("setup"));
    await page.click(tid("setup-cancel"));
    await $.ready();
  });

  await step("customize -> reset returns to first-run setup and the defaults", async () => {
    await page.click(tid("customize"));
    await page.click(tid("setup-reset"));
    await page.waitForSelector(tid("setup-skip"));
    await page.click(tid("setup-skip"));
    await $.ready();
    assert.equal(await $.attr("density"), "comfortable");
    await $.dataset("skills");
    assert.equal(await $.attr("rings"), "purpose");
    assert.equal(await $.attr("pulse"), "on");
    assert.match(await (async () => { await $.dataset("sessions"); return $.attr("path"); })(), /days=30/);
    await page.reload(); await $.ready(); // stored: no setup on the next open
    assert.equal(await page.locator(tid("setup")).count(), 0);
  });

  await step("light theme follows the app", async () => {
    await $.dataset("skills");
    await page.click(tid("theme"));
    await page.waitForSelector(`${$.rootSel}[data-mode="light"]`);
    await page.waitForTimeout(600);
    await shot(page, "skills-light.png");
    await page.click(tid("theme"));
  });
  await ctx.close();

  // ---------------- phone width, 390 ----------------
  const m = await open({ width: 390, height: 844 });
  await step("390px: setup fits, map draws, no sideways scroll, card is a sheet", async () => {
    await m.page.waitForSelector(tid("setup"));
    const wide = () => m.page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok((await wide()) <= 390, "setup width " + (await wide()));
    await m.page.click(tid("setup-next"));
    assert.ok((await wide()) <= 390, "arrange step width " + (await wide()));
    await shot(m.page, "mobile-onboarding.png");
    await m.page.click(tid("setup-skip"));
    await m.$.ready();
    await m.page.waitForTimeout(900);
    assert.ok((await wide()) <= 390, "page width " + (await wide()));
    assert.ok((await m.$.inked()) > 12);
    await shot(m.page, "mobile-skills.png");
    for (const id of ["sessions", "tools", "traces"]) { await m.$.dataset(id); assert.ok((await num(m.$, "count")) > 0); assert.ok((await wide()) <= 390, id + " width " + (await wide())); }
    await m.page.waitForTimeout(700);
    const d = await m.$.dot(2);
    await m.page.touchscreen.tap(d.x, d.y);
    await m.page.waitForSelector(tid("timeline"));
    const box = await m.page.locator(tid("timeline")).boundingBox();
    assert.ok(box.width >= 380 && box.y > 300, "sheet at the bottom: " + JSON.stringify(box));
    await shot(m.page, "mobile-trace.png");
  });
  await m.ctx.close();

  await step("zero console errors", async () => { assert.deepEqual(errors, []); });
  console.log(`\n${passed} browser checks passed`);
} finally {
  await browser.close();
  H.stop();
}
