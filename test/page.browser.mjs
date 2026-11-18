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
const G0 = JSON.parse(await readFile(join(dist, "graph.json"), "utf8"));
// "since you last looked": pretend the map was last closed just before the 15 most recently active nodes
const seenAt = [...G0.nodes].map((x) => x.timestamp ?? 0).sort((a, b) => b - a)[15] + 1;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.addInitScript((v) => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem("memory-atlas.seen", String(v)); sessionStorage.setItem("seeded", "1"); } globalThis.__refetchMs = 1500; }, seenAt);
// live pulse: from the third fetch on, the graph reports one skill used just now
let fetches = 0;
await p.route("**/graph.json", async (r) => { fetches++; const g = structuredClone(G0); if (fetches > 2) { const n = g.nodes.find((x) => x.id === "github") ?? g.nodes.find((x) => x.kind !== "memory"); n.useCount = (n.useCount ?? 0) + 1; n.timestamp = Math.floor(Date.now() / 1000); } await r.fulfill({ json: g }); });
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
  const g = A.region; // the free map between the header and the rail
  return { buf: c.width === Math.round(c.clientWidth * devicePixelRatio), span: (Math.max(...xs) - Math.min(...xs)) / Math.min(g.w, g.h) }; });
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
await p.evaluate((v) => localStorage.setItem("memory-atlas.seen", String(v)), seenAt); // closing stamped "now"; look back again
await p.getByRole("button", { name: "Memory Atlas" }).click(); await p.waitForSelector("[data-testid=memory-atlas] canvas"); await p.waitForTimeout(1500);
f0 = await fitted(); ok(f0.buf && f0.span > 0.8, `map fitted on reopen ${JSON.stringify(f0)}`);
await magic(p, "desktop");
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

// a phone (390 px, touch): same map, the card becomes a bottom sheet
const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
const merrs = []; m.on("pageerror", (e) => merrs.push(e.message));
await m.goto(`${base}/index.html`); // first visit: nothing to compare against, so no "since" banner
await m.getByRole("button", { name: "Memory Atlas" }).click(); await m.waitForSelector("[data-testid=memory-atlas] canvas"); await m.waitForTimeout(1800);
const mv = await m.evaluate(() => { const r = document.querySelector("[data-testid=memory-atlas]").getBoundingClientRect(); const over = [...document.querySelectorAll("[data-testid=memory-atlas] button")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > r.right + 1 || b.left < r.left - 1) && getComputedStyle(e.parentElement).overflowX !== "auto"; }).length; return { w: r.width, over }; });
ok(mv.w <= 390 && mv.over === 0, `phone: popup fits 390px, no control spills out (${JSON.stringify(mv)})`);
ok(!(await m.getByTestId("since").count()), "phone: a first visit shows no since-you-last-looked banner");
await shot(m, "phone-overview");
await magic(m, "phone");
ok(!merrs.length, `phone: no page errors ${merrs.join(" | ")}`);
// REF_URL=<Sound Atlas page>: shoot the reference in matching states and dump every control's computed style
// for both apps into preview/dist/compare/ (the input a UI critic compares component by component)
if (process.env.REF_URL) await compare(process.env.REF_URL);
await b.close(); srv.close();
process.exit(fail.length ? 1 : 0);

async function compare(ref) {
  const out = join(dist, "compare"); await mkdir(out, { recursive: true });
  const { writeFile } = await import("node:fs/promises");
  const styles = (root) => [...document.querySelectorAll(`${root} :is(button,a,[role=button],small,strong,b,h1,h2,h3,h4,p,nav,header,section,label,input,select,span)`)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }).slice(0, 160).map((e) => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(), ps = getComputedStyle(e.parentElement);
    return { tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 40), text: (e.innerText || e.value || "").trim().replace(/\s+/g, " ").slice(0, 32), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
      font: `${s.fontWeight} ${s.fontSize}/${s.lineHeight} ${s.fontFamily.split(",")[0]}`, ls: s.letterSpacing, tt: s.textTransform, color: s.color, bg: s.backgroundColor, border: `${s.borderTopWidth} ${s.borderTopColor}`, radius: s.borderTopLeftRadius, pad: s.padding, gap: ps.gap, opacity: s.opacity, shadow: s.boxShadow === "none" ? "" : s.boxShadow.slice(0, 50) }; });
  const views = [["desktop", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.8125 }]];
  for (const [tag, o] of views) {
    // reference: overview, one feel picked (the filter), one track open (the sheet)
    const r = await b.newPage(o); await r.goto(ref); await r.waitForFunction(() => window.__sa?.A?.graph, null, { timeout: 60000 }); await r.waitForTimeout(2500);
    await r.screenshot({ path: join(out, `ref-${tag}-overview.png`) }); const ro = await r.evaluate(styles, "body");
    await r.locator("#chips .chip.feel").nth(1).click(); await r.waitForTimeout(1200);
    await r.screenshot({ path: join(out, `ref-${tag}-filter.png`) }); const rf = await r.evaluate(styles, "body");
    await r.evaluate(() => { const t = window.__sa.result?.[0] ?? window.__sa.all[0]; window.__sa.select(t); }); await r.waitForTimeout(1500);
    await r.screenshot({ path: join(out, `ref-${tag}-selected.png`) }); const rs = await r.evaluate(styles, "body");
    await r.close();
    // ours, same states
    const q = await b.newPage(o); await q.goto(`${base}/index.html`);
    await q.getByRole("button", { name: "Memory Atlas" }).click(); await q.waitForSelector("[data-testid=memory-atlas] canvas"); await q.waitForTimeout(2000);
    await q.screenshot({ path: join(out, `ours-${tag}-overview.png`) }); const oo = await q.evaluate(styles, "[role=dialog]");
    await q.locator("[data-area=craft]").click(); await q.waitForTimeout(900);
    await q.screenshot({ path: join(out, `ours-${tag}-filter.png`) }); const of = await q.evaluate(styles, "[role=dialog]");
    await q.locator("[data-area=craft]").click();
    const id = await q.evaluate(() => { const A = document.querySelector("[data-testid=memory-atlas] canvas").__atlas; const L = A.graph.leaves.find((n) => n.t.node.description); A.focus(L.id, 0); return L.id; }); await q.waitForTimeout(700);
    const xy = await q.evaluate((id) => { const c = document.querySelector("[data-testid=memory-atlas] canvas"), s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, id);
    if (tag === "phone") await q.touchscreen.tap(xy.x, xy.y); else await q.mouse.click(xy.x, xy.y); await q.waitForTimeout(1000);
    await q.screenshot({ path: join(out, `ours-${tag}-selected.png`) }); const os = await q.evaluate(styles, "[role=dialog]");
    await q.close();
    await writeFile(join(out, `styles-${tag}.json`), JSON.stringify({ ref: { overview: ro, filter: rf, selected: rs }, ours: { overview: oo, filter: of, selected: os } }, null, 1));
    ok(true, `compare ${tag}: shots + styles in ${out}`);
  }
}

// The magic, on one open map: views, lenses, the map as the filter, since-you-last-looked, replay, hold-to-read, pulse.
async function magic(p, tag) {
  const A = (f, a) => p.evaluate(`(${f})(document.querySelector("[data-testid=memory-atlas] canvas").__atlas, ${JSON.stringify(a ?? null)})`);
  const count = () => p.getByTestId("count").textContent();
  const total = await A((A) => A.graph.leaves.length);
  const tap = async (id) => { const xy = await p.evaluate((id) => { const c = document.querySelector("[data-testid=memory-atlas] canvas"), s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, id);
    if (tag === "phone") await p.touchscreen.tap(xy.x, xy.y); else await p.mouse.click(xy.x, xy.y); };
  const dimmed = () => A((A) => A.graph.leaves.filter((n) => n.target < 1).length);

  if (tag === "desktop") {
    // since you last looked: the 15 most recently active, lit in place
    const since = p.getByTestId("since");
    ok(await since.count(), `${tag}: since-you-last-looked shows (${await since.textContent().catch(() => "")})`);
    await since.click(); await p.waitForTimeout(900);
    const c = await count(); ok(/^\d+ of \d+$/.test(c) && +c.split(" ")[0] >= 15, `${tag}: since lights what changed (${c})`);
    await shot(p, "since"); await since.click(); await p.waitForTimeout(300);
  }
  // the legend is the filter: one wedge stays lit, the rest dims where it is (nothing moves)
  const before = await A((A) => A.graph.leaves.map((n) => [n.x, n.y])), s0 = await A((A) => A.cam.s);
  const chip = p.locator("[data-area=craft]"), want = +(await chip.textContent()).match(/\d+$/)[0];
  await chip.click(); await p.waitForTimeout(700);
  ok((await count()) === `${want} of ${total}` && (await dimmed()) === total - want, `${tag}: Craft filter -> ${await count()}, ${await dimmed()} dimmed`);
  const after = await A((A) => A.graph.leaves.map((n) => [n.x, n.y]));
  ok(JSON.stringify(before) === JSON.stringify(after), `${tag}: filtering dims in place, no dot moves`);
  const s1 = await A((A) => A.cam.s); ok(s1 > s0 * 1.15, `${tag}: a chip flies the map to its area (zoom ${s0.toFixed(2)} -> ${s1.toFixed(2)})`);
  await shot(p, `${tag}-filter`);
  await chip.click(); await p.waitForTimeout(300);
  // the map is the filter too: tap a wedge's hub
  if (tag === "desktop") { await A((A) => A.fitAll(0)); await p.waitForTimeout(400); await tap("f:think"); await p.waitForTimeout(900);
    ok((await p.locator("[data-area=think]").getAttribute("aria-pressed")) === "true", `${tag}: tapping the Think wedge on the map filters to it (${await count()})`);
    await p.locator("[data-area=think]").click(); await A((A) => A.fitAll(0)); await p.waitForTimeout(400); }
  // lenses recolour, keyed
  for (const l of ["kind", "use", "origin", "proven"]) { await p.locator(`[data-lens=${l}]`).click(); await p.waitForTimeout(500);
    ok(await p.getByTestId("lens-key").count(), `${tag}: ${l} lens shows its key`); if (tag === "desktop" || l === "use") await shot(p, `${tag}-lens-${l}`); }
  await p.locator("[data-lens=area]").click();
  // Time: the star map's axis as a view
  await p.locator("[data-view=time]").click(); await p.waitForTimeout(1800);
  const tv = await A((A) => { const L = A.graph.leaves.filter((n) => n.t.node.timestamp).sort((a, b) => a.t.node.timestamp - b.t.node.timestamp), r = (n) => Math.hypot(n.x, n.y), q = Math.floor(L.length / 4);
    return { inner: r(L[q]), outer: r(L[L.length - q]), rings: document.querySelectorAll("[data-testid=time-rings] circle").length }; });
  ok(tv.inner < tv.outer && tv.rings >= 2, `${tag}: Time view puts older inside newer, ${tv.rings} date rings (${JSON.stringify(tv)})`);
  ok((await p.locator("[data-lens=kind]").getAttribute("aria-pressed")) === "true", `${tag}: Time view colours skills vs memories like the star map`);
  await shot(p, `${tag}-time`);
  await p.locator("[data-view=purpose]").click(); await p.waitForTimeout(1500);
  // watch it learn
  await p.getByRole("button", { name: "Watch it learn" }).click(); await p.waitForTimeout(4000);
  const mid = await count(); ok(/^\d+ of \d+$/.test(mid) && +mid.split(" ")[0] < total, `${tag}: replay mid-way lights only what existed (${mid})`);
  await shot(p, `${tag}-replay`);
  await p.waitForTimeout(9500);
  ok((await count()) === String(total), `${tag}: replay ends with everything lit (${await count()})`);
  await p.getByRole("button", { name: "Stop replay" }).click();
  if (tag === "desktop") {
    // hold to read: press on a dot, a card follows the loupe; let go to open it
    const id = await A((A) => { const L = A.graph.leaves.find((n) => n.t.node.description); A.focus(L.id, 0); return L.id; }); await p.waitForTimeout(400);
    await A((A) => A.flyCam({ ...A.cam, s: 0.9 }, 0)); await p.waitForTimeout(400);
    const xy = await p.evaluate((id) => { const c = document.querySelector("canvas"), s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, id);
    await p.mouse.move(xy.x, xy.y); await p.mouse.down(); await p.waitForTimeout(800);
    ok(await p.getByTestId("peek").count(), `${tag}: holding shows a reading card (${await p.getByTestId("peek").textContent().catch(() => "")})`);
    await shot(p, "hold"); await p.mouse.up(); await p.waitForTimeout(600);
    ok(await p.getByTestId("card").count(), `${tag}: letting go opens the full card`);
    await shot(p, "hold-open");
    await p.locator("[data-testid=memory-atlas] canvas").click({ position: { x: 5, y: 5 } }).catch(() => {});
    // live pulse: the next refetch reports a skill used just now
    await p.waitForSelector("[data-testid=pulse]", { timeout: 8000 }).catch(() => {});
    ok(await p.getByTestId("pulse").count(), `${tag}: live pulse names the skill just used (${await p.getByTestId("pulse").textContent().catch(() => "")})`);
    await shot(p, "pulse");
  } else {
    const leaf = await A((A) => { const L = A.graph.leaves.find((n) => n.t.node.description); A.focus(L.id, 0); return L.id; }); await p.waitForTimeout(600);
    await tap(leaf); await p.waitForTimeout(900);
    const cb = await p.getByTestId("card").boundingBox().catch(() => null);
    ok(cb && cb.width <= 390 && cb.y > 300, `${tag}: tapping a dot opens a bottom sheet (${JSON.stringify(cb)})`);
    await shot(p, "phone-card");
  }
}
