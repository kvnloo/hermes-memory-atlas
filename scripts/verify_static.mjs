// Check a static demo URL in headless Chromium: all four views render with data, no console errors, a screenshot each.
//   node scripts/verify_static.mjs https://kvnloo.github.io/hermes-memory-atlas/ /path/to/shots
// CHROMIUM_ARGS="--no-sandbox --in-process-gpu" inside an OS sandbox.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { launch, page$ } from "./harness.mjs";

const [url, shots = "shots"] = process.argv.slice(2);
mkdirSync(shots, { recursive: true });
const browser = await launch(chromium);
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const problems = [];
page.on("console", (m) => { if (m.type() === "error") problems.push("console: " + m.text()); });
page.on("pageerror", (e) => problems.push("pageerror: " + e.message));
page.on("requestfailed", (r) => problems.push("requestfailed: " + r.url()));
page.on("response", (r) => { if (r.status() >= 400) problems.push(`http ${r.status()}: ${r.url()}`); });
const $ = page$(page);
await page.goto(url);
await $.ready();
const out = {};
for (const id of ["skills", "sessions", "tools", "traces"]) {
  if (id !== "skills") await $.dataset(id);
  await page.waitForTimeout(600);
  const colours = await $.inked();
  const leaves = await page.evaluate((sel) => document.querySelector(sel).__atlas.current.graph.leaves.length, $.rootSel);
  await page.screenshot({ path: join(shots, `${id}.png`) });
  out[id] = { leaves, colours };
  if (!leaves || colours < 3) problems.push(`${id}: empty (${leaves} dots, ${colours} colours)`);
}
console.log(JSON.stringify(out));
console.log(problems.length ? "PROBLEMS:\n" + problems.join("\n") : "OK: 0 console errors, 0 failed requests");
await browser.close();
process.exit(problems.length ? 1 : 0);
