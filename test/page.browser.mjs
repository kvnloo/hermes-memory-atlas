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
const errs = []; p.on("pageerror", (e) => errs.push((e.stack || e.message).split("\n").slice(0, 4).join(" ")));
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
    // the Sort menu, open: the reference opens it only once its listening data has loaded (openSort -> soundReady)
    for (let i = 0; i < 4 && !(await r.locator("#sortmenu.on").count()); i++) { await r.waitForTimeout(i ? 4000 : 0); await r.locator("#sortbtn").click(); await r.waitForTimeout(700); }
    const refSort = await r.locator("#sortmenu.on").count(); if (!refSort) console.log(`skip compare ${tag}: reference Sort menu needs its listening data, which did not load`);
    await r.screenshot({ path: join(out, `ref-${tag}-sort.png`) }); const rso = await r.evaluate(styles, "body");
    if (refSort) { await r.locator("#sortbtn").click(); await r.waitForTimeout(400); }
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
    await q.keyboard.press("Escape"); await q.waitForTimeout(300); // Esc closes the popup; reopen clean (no card)
    if (!(await q.locator("[data-testid=memory-atlas]").count())) { await q.getByRole("button", { name: "Memory Atlas" }).click(); await q.waitForTimeout(1500); }
    await q.getByTestId("sort").click(); await q.waitForTimeout(700);
    await q.screenshot({ path: join(out, `ours-${tag}-sort.png`) }); const oso = await q.evaluate(styles, "[role=dialog]");
    await q.close();
    await writeFile(join(out, `styles-${tag}.json`), JSON.stringify({ ref: { overview: ro, filter: rf, selected: rs, sort: rso }, ours: { overview: oo, filter: of, selected: os, sort: oso } }, null, 1));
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
  const ring = await p.evaluate(() => [...document.querySelectorAll("[data-area]")].map((b) => getComputedStyle(b).borderTopColor));
  ok(new Set(ring).size === 1, `${tag}: an unpicked chip keeps the line2 border (${[...new Set(ring)].join(" / ")})`);
  // the map is the filter too: tap a wedge's hub
  if (tag === "desktop") { await A((A) => A.fitAll(0)); await p.waitForTimeout(400); await tap("f:think"); await p.waitForTimeout(900);
    ok((await p.locator("[data-area=think]").getAttribute("aria-pressed")) === "true", `${tag}: tapping the Think wedge on the map filters to it (${await count()})`);
    await p.locator("[data-area=think]").click(); await A((A) => A.fitAll(0)); await p.waitForTimeout(400); }
  // Sort (Sound Atlas's Sort pill): one choice refiles every dot, recolours it by the sort's meaning and re-words the chips
  const sortTo = async (id) => { await p.getByTestId("sort").click(); await p.waitForTimeout(350); await p.locator(`.ma-menu [data-sort=${id}]`).click(); await p.waitForTimeout(1600); };
  const name = await p.getByTestId("sort-name").evaluate((b) => ({ text: b.textContent, hues: new Set([...b.children].map((c) => getComputedStyle(c).color)).size }));
  ok(name.text === "Purposes" && name.hues === 8, `${tag}: the pill spells Purposes, one letter per wedge in its hue (${JSON.stringify(name)})`);
  await p.getByTestId("sort").click(); await p.waitForTimeout(400);
  const menu = await p.evaluate(() => { const m = document.querySelector(".ma-menu"), on = m?.querySelector("button.on"), r = m?.getBoundingClientRect(), pill = document.querySelector("[data-testid=sort]").getBoundingClientRect();
    return { rows: m?.querySelectorAll("[data-sort]").length, on: on?.dataset.sort, filled: on?.classList.contains("inked"), above: r && r.bottom <= pill.top + 1, opacity: m && getComputedStyle(m).opacity }; });
  ok(menu.rows === 4 && menu.on === "purpose" && menu.filled && menu.above && +menu.opacity > 0.9, `${tag}: the menu opens above the pill, the chosen row already filled (${JSON.stringify(menu)})`);
  if (tag === "desktop") await shot(p, `${tag}-sort-menu`);
  await p.getByTestId("sort").click(); await p.waitForTimeout(400);
  ok(!(await p.locator(".ma-menu").count()), `${tag}: tapping the pill again folds the menu`);
  const pos = async () => A((A) => Object.fromEntries(A.graph.leaves.map((n) => [n.id, [Math.round(n.x), Math.round(n.y)]])));
  const p0 = await pos();
  if (tag === "desktop") { await sortTo("time"); await A((A) => A.fitAll(0)); await p.waitForTimeout(500);
    const named = await A((A) => [...new Set(A.tags.filter((g) => g.id.startsWith("f:")).map((g) => g.id))]), why = await A((A) => JSON.stringify({ hub: A.screenOf("f:connect"), region: A.region, s: A.cam.s }));
    ok(named.length === 8, `${tag}: under Time every purpose hub keeps its name (${named.join(" ")}) ${named.length === 8 ? "" : why}`); await sortTo("purpose"); }
  for (const [id, want] of [["use", "never"], ["origin", "agent"]]) {
    await sortTo(id);
    const chips = await p.evaluate(() => [...document.querySelectorAll("[data-area]")].map((b) => [b.dataset.area, +b.textContent.match(/\d+$/)[0]]));
    const p1 = await pos(), moved = Object.keys(p1).filter((k) => String(p1[k]) !== String(p0[k])).length;
    ok(chips.some(([k]) => k === want) && chips.reduce((a, [, n]) => a + n, 0) === total && moved > total / 2,
      `${tag}: Sort ${id} re-words the chips (${chips.map(([k, n]) => k + " " + n).join(", ")}) and refiles ${moved} of ${total} dots`);
    if (tag === "desktop" || id === "use") await shot(p, `${tag}-sort-${id}`);
  }
  // the card's dot is the dot's colour in this sort (Origin), not its purpose hue
  { const id = await A((A) => A.graph.leaves.find((n) => n.t.node.kind !== "memory" && A.inView(n.id, 40)).id); await tap(id); await p.waitForTimeout(700);
    const cd = await p.evaluate(() => getComputedStyle(document.querySelector("[data-testid=card] span")).backgroundColor);
    const chipC = await p.evaluate(() => [...document.querySelectorAll("[data-area] span")].map((s) => getComputedStyle(s).backgroundColor));
    ok(chipC.includes(cd), `${tag}: the card's dot wears the dot's Origin colour (${cd} in ${[...new Set(chipC)].join(" ")})`);
    const ct = (await p.getByTestId("card").innerText()).toLowerCase(), on = await p.evaluate(() => [...document.querySelectorAll("[data-area]")].map((b) => b.textContent.replace(/\d+$/, "").trim().toLowerCase()));
    const dup = on.filter((w) => w && ct.split(w).length > 2);
    ok(!dup.length, `${tag}: under Origin the card says its origin once (${dup.join(",") || "ok"})`);
    const key = await p.evaluate(() => document.querySelectorAll("[data-testid=card] span")[1].textContent), names = await p.evaluate(() => [...document.querySelectorAll("[data-area]")].map((b) => b.childNodes[1].textContent));
    ok(names.includes(key.split(" · ")[0]), `${tag}: the card's key leads with the sort's word (${key})`);
    // a chip tap closes the card; tap it again to let the filter go
    const c0 = p.locator("[data-area]").first(); await c0.click(); await p.waitForTimeout(300); await c0.click(); await A((A) => A.fitAll(0)); await p.waitForTimeout(400); }
  // Proof is a pin (a name-suffix test says "a skill that proves things", not "proven"); it keeps across sorts
  const pc = p.getByTestId("proof"), pn = +(await pc.textContent()).match(/\d+$/)[0];
  await pc.click(); await p.waitForTimeout(700);
  ok((await count()) === `${pn} of ${total}` && /^Proof/.test(await pc.textContent()), `${tag}: the Proof skills pin filters to the proving skills (${await count()})`);
  await pc.click(); await p.waitForTimeout(300);
  if (tag === "desktop") { const pins = await p.evaluate(() => { const b = (s) => document.querySelector(s)?.getBoundingClientRect(), row = document.querySelector("[data-testid=sort]").parentElement.parentElement.getBoundingClientRect();
      return ["[data-testid=proof]", "[aria-label='Watch it learn']"].map((s) => { const r = b(s); return !!r && r.right <= row.right + 1 && r.left >= row.left; }); });
    ok(pins.every(Boolean), `${tag}: the pins sit outside the chip scroller, fully on screen (${pins})`); }
  if (tag === "desktop") { // hold the pill and slide: the menu opens under the finger, let go on a row to choose it
    // record the haptics: Sound Atlas's gestures.js, one word per meaning, a weaker word never cuts a stronger one
    await p.evaluate(() => { window.__vib = []; navigator.vibrate = (x) => (window.__vib.push([performance.now(), x]), true); });
    const b = await p.getByTestId("sort").boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.waitForTimeout(600);
    const r = await p.locator(".ma-menu [data-sort=use]").boundingBox(); await p.mouse.move(r.x + 30, r.y + r.height / 2, { steps: 6 }); await p.waitForTimeout(200);
    const hot = await p.locator(".ma-menu [data-sort=use]").getAttribute("class"), ringOn = await p.locator("body > .press[aria-hidden=true].on").count(); await p.mouse.up(); await p.waitForTimeout(1600);
    ok(ringOn, `${tag}: holding the pill locks the press ring`);
    const vib = await p.evaluate(() => window.__vib), at = vib.findIndex(([, x]) => x === 35), cut = vib.some(([t, x], i) => i > at && x === 12 && t - vib[at][0] < 55);
    ok(at >= 0 && !cut && vib.some(([, x]) => JSON.stringify(x) === "[16,60,30]"), `${tag}: hold = press buzz, rows tick without cutting it, a new sort = keep pulse (${JSON.stringify(vib.map(([, x]) => x))})`);
    ok(/hot/.test(hot) && /lit/.test(hot) && (await p.getByTestId("sort-name").textContent()) === "Use", `${tag}: hold-and-slide picks a sort on release (${hot})`);
  }
  // Time: the star map's axis as a sort
  await sortTo("time");
  const tv = await A((A) => { const L = A.graph.leaves.filter((n) => n.t.node.timestamp).sort((a, b) => a.t.node.timestamp - b.t.node.timestamp), r = (n) => Math.hypot(n.x, n.y), q = Math.floor(L.length / 4);
    return { inner: r(L[q]), outer: r(L[L.length - q]), rings: document.querySelectorAll("[data-testid=time-rings] circle").length }; });
  ok(tv.inner < tv.outer && tv.rings >= 2, `${tag}: Time sort puts older inside newer, ${tv.rings} date rings (${JSON.stringify(tv)})`);
  ok(await p.locator("[data-area=earlier], [data-area=day], [data-area=week]").count(), `${tag}: Time's chips filter by recency`);
  await shot(p, `${tag}-time`);
  await sortTo("purpose");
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
    const pr = await p.evaluate(() => { const r = document.querySelector("body > .press[aria-hidden=true]"); return r && { on: r.classList.contains("on"), c: r.style.getPropertyValue("--c") }; });
    ok(pr?.on && /^(#|rgb|hsl)/.test(pr.c), `${tag}: a held dot grows the press ring in its sort colour (${JSON.stringify(pr)})`);
    ok(await p.getByTestId("peek").count(), `${tag}: holding shows a reading card (${await p.getByTestId("peek").textContent().catch(() => "")})`);
    const pk = await p.getByTestId("peek").boundingBox();
    ok(pk && (pk.y + pk.height <= xy.y - 44 || pk.y >= xy.y + 44), `${tag}: the reading card clears the press ring under the finger (card ${pk && Math.round(pk.y)}..${pk && Math.round(pk.y + pk.height)}, finger ${Math.round(xy.y)})`);
    await shot(p, "hold"); await p.mouse.up(); await p.waitForTimeout(600);
    ok(await p.getByTestId("card").count(), `${tag}: letting go opens the full card`);
    await shot(p, "hold-open");
    await p.locator("[data-testid=memory-atlas] canvas").click({ position: { x: 5, y: 5 } }).catch(() => {});
    // holding a wedge's hub does what a tap does (filters to it) with the keep pulse, not a press that leads nowhere
    await A((A) => A.fitAll(0)); await p.waitForTimeout(400); await p.evaluate(() => { window.__vib = []; });
    const hx = await p.evaluate(() => { const c = document.querySelector("[data-testid=memory-atlas] canvas"), s = c.__atlas.screenOf("f:craft"), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; });
    await p.mouse.move(hx.x, hx.y); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(500);
    const hv = await p.evaluate(() => window.__vib.map(([, x]) => JSON.stringify(x)));
    ok((await p.locator("[data-area=craft]").getAttribute("aria-pressed")) === "true" && hv.includes("[16,60,30]") && !hv.includes("35"), `${tag}: holding a hub filters to its wedge with the keep pulse (${hv})`);
    await p.locator("[data-area=craft]").click(); await A((A) => A.fitAll(0)); await p.waitForTimeout(300);
    { await p.evaluate(() => { window.__vib = []; });
      const fam = await A((A) => [...A.graph.byId.values()].find((n) => n.level === 2 && A.inView(n.id, 60)).id), s0 = await A((A) => A.cam.s);
      const fx = await p.evaluate((id) => { const c = document.querySelector("[data-testid=memory-atlas] canvas"), s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, fam);
      await p.mouse.move(fx.x, fx.y); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(900);
      const fv = await p.evaluate(() => window.__vib.map(([, x]) => JSON.stringify(x))), s1 = await A((A) => A.cam.s);
      ok(s1 > s0 * 1.2 && fv.includes("[16,60,30]"), `${tag}: holding a family ring zooms to it with the keep pulse (s ${s0.toFixed(2)} -> ${s1.toFixed(2)}, ${fv})`);
      await A((A) => A.fitAll(0)); await p.waitForTimeout(300); }
    // live pulse: the next refetch reports a skill used just now
    await p.waitForSelector("[data-testid=pulse]", { timeout: 8000 }).catch(() => {});
    ok(await p.getByTestId("pulse").count(), `${tag}: live pulse names the skill just used (${await p.getByTestId("pulse").textContent().catch(() => "")})`);
    await shot(p, "pulse");
  } else {
    const leaf = await A((A) => { const L = A.graph.leaves.find((n) => n.t.node.description); A.focus(L.id, 0); return L.id; }); await p.waitForTimeout(600);
    await tap(leaf); await p.waitForTimeout(900);
    const cb = await p.getByTestId("card").boundingBox().catch(() => null);
    ok(cb && cb.width <= 390 && cb.y > 300, `${tag}: tapping a dot opens a bottom sheet (${JSON.stringify(cb)})`);
    // the rail rides above the sheet (you can still sort and filter) and no map name hides behind it
    await p.waitForTimeout(800);
    const rail = await p.evaluate(() => { const s = document.querySelector("[data-testid=sort]").getBoundingClientRect(), k = document.querySelector("[data-testid=card]").getBoundingClientRect(), c = document.querySelector("[data-testid=memory-atlas] canvas"), cr = c.getBoundingClientRect();
      const top = Math.min(...[...document.querySelectorAll("[data-area]")].map((b) => b.getBoundingClientRect().top), s.top) - cr.top;
      return { above: s.bottom <= k.top, under: c.__atlas.tags.filter((g) => g.y > top - 6).map((g) => g.id) }; });
    ok(rail.above && !rail.under.length, `${tag}: with a card open the rail sits above the sheet, no name behind it (${JSON.stringify(rail)})`);
    await shot(p, "phone-card");
  }
}
