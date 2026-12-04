// Start the browser harness (scripts/serve.py: the preview page + this plugin's backend) for tests and the tour.
//   HERMES_PYTHON  a python that can import Hermes (hermes_state, fastapi, uvicorn). Required.
//   HERMES_SRC     optional: a hermes-agent source checkout to put on PYTHONPATH.
// The home to read is passed in by the caller. None: a temp home is seeded with synthetic data
// (scripts/seed_home.py). The ambient HERMES_HOME is never used, so tests cannot read a real profile.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const freePort = () => new Promise((res, rej) => { const s = createServer(); s.once("error", rej); s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => res(port)); }); });

export async function startHarness({ home = null, python = process.env.HERMES_PYTHON, sessions = 300 } = {}) {
  if (!python) throw new Error("set HERMES_PYTHON to a python that can import Hermes (for example the venv python of a hermes-agent checkout)");
  const env = { ...process.env };
  if (process.env.HERMES_SRC) env.PYTHONPATH = [process.env.HERMES_SRC, env.PYTHONPATH].filter(Boolean).join(":");
  if (!home) {
    home = mkdtempSync(join(tmpdir(), "matlas-home-"));
    const r = spawnSync(python, [join(root, "scripts/seed_home.py"), "--home", home, "--sessions", String(sessions)], { env: { ...env, HERMES_HOME: home }, encoding: "utf8" });
    if (r.status !== 0) throw new Error("seeding failed:\n" + r.stdout + r.stderr);
  }
  const port = await freePort();
  const proc = spawn(python, [join(root, "scripts/serve.py"), "--port", String(port), "--home", home], { env: { ...env, HERMES_HOME: home }, stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; proc.stdout.on("data", (d) => (log += d)); proc.stderr.on("data", (d) => (log += d));
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    if (proc.exitCode != null) throw new Error("harness server exited:\n" + log);
    try { const r = await fetch(url + "/api/plugins/memory-atlas/status"); if (r.ok) return { url, home, stop: () => proc.kill("SIGTERM"), status: await r.json() }; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 150));
  }
  proc.kill("SIGTERM"); throw new Error("harness server did not start:\n" + log);
}

// Headless Chromium. CHROME_PATH runs an installed Chrome instead of Playwright's download. CHROMIUM_ARGS adds launch flags for hosts where the stock launch fails (for example
// "--no-sandbox --in-process-gpu" when the caller itself runs inside an OS sandbox).
export const launch = (chromium, opts = {}) => chromium.launch({ headless: true, args: (process.env.CHROMIUM_ARGS ?? "").split(/\s+/).filter(Boolean), ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), ...opts });

// Drive the page the way the tests and the tour both need.
export const page$ = (page) => {
  const rootSel = '[data-testid="memory-atlas"]';
  const attr = (name) => page.getAttribute(rootSel, `data-${name}`);
  const ready = () => page.waitForSelector(`${rootSel}[data-ready="1"]`, { timeout: 15000 });
  const seg = (testid, id) => page.click(`[data-testid="${testid}"] [data-id="${id}"]`);
  const dataset = async (id) => { await seg("datasets", id); await page.waitForSelector(`${rootSel}[data-dataset="${id}"][data-ready="1"]`, { timeout: 15000 }); await page.waitForTimeout(250); };
  // screen position of a dot (by index among the leaves, or by id), after bringing it into view
  const dot = (pick = 0, zoom = 3) => page.evaluate(async ({ sel, pick, zoom }) => {
    const A = document.querySelector(sel).__atlas.current, leaves = A.graph.leaves;
    const n = typeof pick === "string" ? A.graph.byId.get(pick) : leaves[Math.min(leaves.length - 1, pick)];
    if (zoom) {
      A.zoomOn(n.id, zoom, 1); await new Promise((r) => setTimeout(r, 450));
      // a busy host can still be mid-animation: wait until the dot stops moving (two frames 100 ms apart agree)
      for (let i = 0, p = A.screenOf(n.id); i < 40; i++) {
        await new Promise((r) => setTimeout(r, 100)); const q = A.screenOf(n.id);
        if (Math.abs(q.x - p.x) < 0.5 && Math.abs(q.y - p.y) < 0.5) break; p = q;
      }
    }
    const c = document.querySelector(sel + " canvas").getBoundingClientRect(), s = A.screenOf(n.id);
    return { id: n.id, x: c.left + s.x, y: c.top + s.y };
  }, { sel: rootSel, pick, zoom });
  // how many distinct colours the canvas shows (a blank canvas has one)
  const inked = () => page.evaluate((sel) => { const c = document.querySelector(sel + " canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4 * 97) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); return seen.size; }, rootSel);
  const fit = () => page.evaluate((sel) => document.querySelector(sel).__atlas.current.fitAll(1), rootSel);
  return { rootSel, attr, ready, seg, dataset, dot, inked, fit };
};
