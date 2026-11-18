// Real-browser check of the plugin page (preview host + real learning-graph JSON in preview/dist).
// node test/page.browser.mjs -> screenshots in preview/dist/shots, exits non-zero on any failed check.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join } from "node:path";
const dist = new URL("../preview/dist/", import.meta.url).pathname;
const srv = createServer(async (q, r) => { try { const p = join(dist, decodeURIComponent(new URL(q.url, "http://x").pathname)); r.setHeader("content-type", { ".js": "text/javascript", ".html": "text/html", ".json": "application/json" }[extname(p)] ?? "text/plain"); r.end(await readFile(p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const base = `http://127.0.0.1:${srv.address().port}`;
await mkdir(join(dist, "shots"), { recursive: true });
const fail = []; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fail.push(m); };
const b = await chromium.launch();
for (const theme of ["dark", "light"]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`${base}/index.html?theme=${theme}`);
  await p.waitForSelector("[data-testid=memory-atlas] canvas");
  await p.waitForTimeout(1200);
  const n = await p.evaluate(() => { const A = document.querySelector("canvas").__atlas; return [...A.graph.byId.values()].filter((x) => x.level === 4).length; });
  const want = JSON.parse(await readFile(join(dist, "graph.json"), "utf8")).nodes.length;
  ok(n === want, `${theme}: ${n}/${want} leaves laid out`);
  const painted = await p.evaluate(() => { const c = document.querySelector("canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 3; i < d.length; i += 16) if (d[i]) k++; return k; });
  ok(painted > 2000, `${theme}: canvas painted (${painted} px sampled)`);
  await p.screenshot({ path: join(dist, "shots", `${theme}-overview.png`) });
  if (theme === "dark") {
    // tap the most-linked skill's dot, like a user would
    const pt = await p.evaluate(() => { const A = document.querySelector("canvas").__atlas, g = JSON.parse(document.body.dataset.g ?? "null"); const leaves = [...A.graph.byId.values()].filter((x) => x.level === 4 && x.t.node.kind !== "memory"); const L = leaves.sort((a, b) => (b.t.node.useCount ?? 0) - (a.t.node.useCount ?? 0))[0]; A.focus(L.id, 0); return L.id; });
    await p.waitForTimeout(500);
    const xy = await p.evaluate((id) => { const A = document.querySelector("canvas").__atlas, s = A.screenOf(id), r = document.querySelector("canvas").getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, pt);
    await p.mouse.click(xy.x, xy.y);
    await p.waitForTimeout(900);
    const card = await p.locator("strong").first().textContent().catch(() => null);
    ok(!!card, `tap opened card: ${card}`);
    await p.screenshot({ path: join(dist, "shots", "dark-selected.png") });
    await p.locator("button", { hasText: /^Memory \d+/ }).click().catch(() => {});
    await p.waitForTimeout(1000);
    await p.screenshot({ path: join(dist, "shots", "dark-memory-wedge.png") });
  }
  ok(!errs.length, `${theme}: no page errors ${errs.join(" | ")}`);
  await p.close();
}
await b.close(); srv.close();
process.exit(fail.length ? 1 : 0);
