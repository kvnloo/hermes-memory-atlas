// Real-browser check of the plugin (preview host + real learning-graph JSON in preview/dist).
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
const shot = (p, name) => p.screenshot({ path: join(dist, "shots", name + ".png") });
const want = JSON.parse(await readFile(join(dist, "graph.json"), "utf8")).nodes.length;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
const errs = []; p.on("pageerror", (e) => errs.push(e.message));
await p.goto(`${base}/index.html`);
const popup = p.locator("[role=dialog][aria-label='Memory Atlas']");
ok(!(await popup.count()), "closed until asked");

// opens as a popup over the (light) app from the title-bar button, dark by default
await p.getByRole("button", { name: "Memory Atlas" }).click();
await p.waitForSelector("[data-testid=memory-atlas] canvas"); await p.waitForTimeout(1500);
const box = await popup.boundingBox();
ok(box && box.x > 10 && box.y > 30 && box.width < 1270 && box.height < 790, `popup is an inset card, not a page (${JSON.stringify(box)})`);
const fill = await p.locator("[data-testid=memory-atlas]").boundingBox();
ok(fill && fill.height > box.height * 0.9 && fill.width > box.width * 0.9, `map fills the popup (${JSON.stringify(fill)})`);
// fitted to the settled card: full-res canvas and the map spans most of it, on first open and on reopen
const fitted = () => p.evaluate(() => { const c = document.querySelector("[data-testid=memory-atlas] canvas"), A = c.__atlas;
  const xs = [...A.graph.byId.values()].filter((n) => n.level === 4).map((n) => A.screenOf(n.id).x);
  return { buf: c.width === Math.round(c.clientWidth * devicePixelRatio), span: (Math.max(...xs) - Math.min(...xs)) / c.clientHeight }; });
let f0 = await fitted(); ok(f0.buf && f0.span > 0.8, `map fitted on open ${JSON.stringify(f0)}`);
const bg = await p.locator("[data-testid=memory-atlas]").evaluate((e) => getComputedStyle(e).backgroundColor);
ok(bg === "rgb(13, 17, 18)", `dark by default on a light host (${bg})`);
const n = await p.evaluate(() => [...document.querySelector("canvas").__atlas.graph.byId.values()].filter((x) => x.level === 4).length);
ok(n === want, `${n}/${want} leaves laid out`);
await shot(p, "dark-overview");

// tap the most-used skill's dot
const id = await p.evaluate(() => { const A = document.querySelector("canvas").__atlas; const L = [...A.graph.byId.values()].filter((x) => x.level === 4 && x.t.node.kind !== "memory").sort((a, b) => (b.t.node.useCount ?? 0) - (a.t.node.useCount ?? 0))[0]; A.focus(L.id, 0); return L.id; });
await p.waitForTimeout(500);
const xy = await p.evaluate((id) => { const c = document.querySelector("canvas"), s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, id);
await p.mouse.click(xy.x, xy.y); await p.waitForTimeout(900);
const card = await popup.locator("strong").first().textContent().catch(() => null);
ok(!!card, `tap opened card: ${card}`);
await shot(p, "dark-selected");

await p.keyboard.press("Escape"); await p.waitForTimeout(200);
await p.getByRole("button", { name: "Memory Atlas" }).click(); await p.waitForSelector("[data-testid=memory-atlas] canvas"); await p.waitForTimeout(1500);
f0 = await fitted(); ok(f0.buf && f0.span > 0.8, `map fitted on reopen ${JSON.stringify(f0)}`);
// Esc closes; backdrop click closes; the palette command reopens
await p.keyboard.press("Escape"); await p.waitForTimeout(200);
ok(!(await popup.count()), "Esc closes");
await p.evaluate(() => __palette()); await p.waitForSelector("[role=dialog]");
await p.mouse.click(5, 400); await p.waitForTimeout(200);
ok(!(await popup.count()), "backdrop click closes; palette reopened it");

// the light toggle sticks across a reload
await p.getByRole("button", { name: "Memory Atlas" }).click(); await p.waitForSelector("[data-testid=memory-atlas] canvas");
await p.getByRole("button", { name: /switch to light/i }).click(); await p.waitForTimeout(1200);
await shot(p, "light-overview");
await p.reload(); await p.getByRole("button", { name: "Memory Atlas" }).click(); await p.waitForSelector("[data-testid=memory-atlas]");
const bg2 = await p.locator("[data-testid=memory-atlas]").evaluate((e) => getComputedStyle(e).backgroundColor);
ok(bg2 === "rgb(244, 242, 237)", `light choice persisted (${bg2})`);
await p.getByRole("button", { name: "Close Memory Atlas" }).click();
ok(!(await popup.count()), "X closes");
ok(!errs.length, `no page errors ${errs.join(" | ")}`);
await b.close(); srv.close();
process.exit(fail.length ? 1 : 0);
