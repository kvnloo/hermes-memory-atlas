// Screenshots of the recorded-connections slice on a real (public-safe demo) home, through the real backend.
//   HERMES_PYTHON=<hermes python> node scripts/shot_links.mjs <home> [out dir]      (run `npm run preview` first)
// Writes links-trouble.png (Trouble lens, a refused session's card with its friction evidence), links-lineage.png
// (Lineage lens, a parent's card) and links-route.png (Compare from here: a recorded path with evidence). Prints what it saw.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { startHarness, launch, page$, root } from "./harness.mjs";

const home = process.argv[2], out = process.argv[3] ?? join(root, "docs/media");
if (!home) throw new Error("usage: node scripts/shot_links.mjs <home> [out dir]");
mkdirSync(out, { recursive: true });
const browser = await launch(chromium), H = await startHarness({ home });
const tid = (id) => `[data-testid="${id}"]`, seen = {};
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => localStorage.setItem("memory-atlas:settings", JSON.stringify({ version: 1, onboarded: true, window: "all", refresh: "0", pulse: false, include: { subagent: true }, arrange: { sessions: { rings: "source", lens: "trouble" } } })));
  const page = await ctx.newPage(), $ = page$(page), errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(H.url + "/");
  await page.waitForSelector(`${$.rootSel}[data-ready="1"]`, { timeout: 60000 });
  await $.dataset("sessions");
  await page.waitForFunction(() => document.querySelector('[data-testid="sort"] [data-id="trouble"]'), null, { timeout: 60000 }); // the connections arrive behind the map
  await $.seg("sort", "trouble"); await page.waitForTimeout(400);
  seen.sorts = await page.$$eval(`${tid("sort")} [data-id]`, (els) => els.map((e) => e.getAttribute("data-id")));
  seen.legend = await page.$$eval(`${tid("legend")} [data-group]`, (els) => els.map((e) => e.textContent));

  // a session a guard refused
  await page.click(`[data-pin="blocked"]`); await page.waitForTimeout(300);
  const lit = Number(await $.attr("lit")); seen.blockedLit = lit;
  const ids = await page.evaluate((sel) => document.querySelector(sel).__atlas.current.graph.leaves.map((n) => n.id), $.rootSel);
  const pick = async (id) => { const d = await $.dot(id, 3); await page.mouse.click(d.x, d.y); await page.waitForSelector(tid("card")); await page.waitForTimeout(300); };
  // open the first dot that is lit and has a friction section
  let opened = null;
  for (const id of ids.slice(0, 400)) {
    await pick(id).catch(() => null);
    if (await page.locator(tid("sec-friction")).count()) { opened = id; break; }
  }
  seen.friction = opened ? await page.locator(tid("sec-friction")).innerText() : null;
  await page.screenshot({ path: join(out, "links-trouble.png") });

  // lineage: a parent with recorded children, arcs to the children on the map
  await page.click(tid("clear")).catch(() => null);
  await $.seg("sort", "lineage"); await page.waitForTimeout(300);
  const parent = await page.evaluate(async (sel) => {
    const A = document.querySelector(sel).__atlas.current;
    return A.graph.leaves.map((n) => n.id);
  }, $.rootSel);
  let kid = null;
  for (const id of parent) { await pick(id).catch(() => null); if (await page.locator(`${tid("sec-lineage")} button`).count()) { kid = id; break; } }
  seen.lineage = kid ? await page.locator(tid("sec-lineage")).innerText() : null;
  await page.screenshot({ path: join(out, "links-lineage.png") });

  // compare: from this parent to one of its recorded children
  if (kid) {
    await page.click(tid("act-anchor"));
    await page.locator(`${tid("sec-lineage")} button`).first().click(); await page.waitForTimeout(400);
    await page.waitForSelector(tid("route"));
    seen.route = await page.locator(tid("route")).innerText();
    await page.locator(tid("route")).scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  }
  await page.screenshot({ path: join(out, "links-route.png") });
  seen.errors = errors;
} finally { H.stop(); await browser.close(); }
console.log(JSON.stringify(seen, null, 1));
