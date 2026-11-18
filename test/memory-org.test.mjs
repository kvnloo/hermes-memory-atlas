import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { toAtlas, placeByTime, dateRings, makeSorts } from "../src/memory-org.js";
import { WHEEL, classify, PROOF } from "../src/taxonomy.js";
import { layout } from "../vendor/sound-atlas/atlas.js";

// Synthetic graph in the build_learning_graph() shape (no real profile data in the repo).
const skill = (id, extra = {}) => ({ id, label: id, kind: "skill", timestamp: 1790000000, category: "skills", useCount: 3, state: "active", createdBy: null, pinned: false, ...extra });
const mem = (id, label, extra = {}) => ({ id, label, kind: "memory", memorySource: "memory", timestamp: 1794000000, category: "memory", useCount: 0, state: "active", createdBy: "memory", pinned: false, ...extra });
const graph = {
  nodes: [
    skill("principle-fix-root-causes", { category: "pstack", createdBy: "agent", useCount: 25 }), skill("blender-moss", { createdBy: "learn" }),
    skill("secret-intake-x"), skill("arxiv", { category: "research" }), skill("himalaya", { category: "email", description: "IMAP/SMTP email from terminal" }),
    skill("tern-keyboard-bugbash"), skill("github", { category: "software-development" }), skill("garden-room-core-planner"),
    mem("memory:0:a", "Prefers renders reviewed by pick and draw"), mem("memory:0:b", "Lives somewhere"),
  ],
  edges: [{ source: "principle-fix-root-causes", target: "github" }, { source: "memory:0:a", target: "blender-moss" }],
  memory: [],
};

test("the wheel is fixed: eight wedges, unique hues, always in the same order whatever the counts", () => {
  assert.deepEqual(WHEEL.map((w) => w.id), ["think", "products", "craft", "build", "agents", "operate", "research", "connect"]);
  assert.equal(new Set(WHEEL.flatMap((w) => w.hue)).size, 16);
  const { groups, org } = toAtlas(graph);
  for (const G of groups) assert.equal(org.byId[G.id].i, WHEEL.findIndex((w) => w.id === G.id));
});

test("skills are filed by purpose: category, then name, then description", () => {
  const by = Object.fromEntries(toAtlas(graph).tracks.map((t) => [t.id, t.gid]));
  assert.equal(by["principle-fix-root-causes"], "think"); assert.equal(by["blender-moss"], "craft");
  assert.equal(by["secret-intake-x"], "operate"); assert.equal(by.arxiv, "research"); assert.equal(by.himalaya, "connect");
  assert.equal(by["tern-keyboard-bugbash"], "agents"); assert.equal(by.github, "build"); assert.equal(by["garden-room-core-planner"], "products");
  assert.equal(classify({ id: "zzz" }), null);
});

test("memories are filed by subject: the wedge of the skills they link to, else their own words, else Agents", () => {
  const { tracks } = toAtlas(graph), by = Object.fromEntries(tracks.map((t) => [t.id, t]));
  assert.equal(by["memory:0:a"].gid, "craft"); // links blender-moss
  assert.equal(by["memory:0:b"].gid, "agents");
  assert.equal(by["memory:0:a"].a[0], "~mem");
  assert.equal(tracks.length, graph.nodes.length);
});

test("proof skills are a lens, never a wedge", () => {
  assert.ok(PROOF.test("tern-event-inspector-receipts") && PROOF.test("dash-circadian-notice-gates") && !PROOF.test("blender-lighting"));
});

test("families and origin split big wedges; edges are symmetric", () => {
  const fam = { nodes: [
    ...Array.from({ length: 9 }, (_, i) => skill("tern-keys-" + i, { createdBy: i < 5 ? "agent" : "learn" })),
    ...Array.from({ length: 13 }, (_, i) => skill("blender-moss-" + i, { createdBy: i < 6 ? "agent" : "learn" })),
  ], edges: [{ source: "tern-keys-0", target: "tern-keys-1" }] };
  const { tracks, related } = toAtlas(fam), by = Object.fromEntries(tracks.map((t) => [t.id, t]));
  assert.equal(by["blender-moss-0"].b[0], "agent"); assert.equal(by["blender-moss-9"].b[0], "learn");
  assert.equal(by["tern-keys-0"].src, "web"); assert.equal(by["tern-keys-6"].src, "");
  assert.deepEqual(related("tern-keys-1"), ["tern-keys-0"]); assert.deepEqual(related("zzz"), []);
});

test("the Sound Atlas layout places every node as a leaf under its wedge", () => {
  const { tracks, org } = toAtlas(graph);
  const g = layout(tracks, org);
  assert.equal(g.leaves.length, tracks.length);
  for (const t of tracks) assert.equal(g.byId.get(t.id).feel, t.gid);
  assert.equal(layout(toAtlas({ nodes: [], edges: [] }).tracks, org).leaves.length, 0);
});

test("Time view: radius = last active (oldest at the core), angle stays on the purpose wedge, with date rings", () => {
  const nodes = Array.from({ length: 30 }, (_, i) => skill("arxiv-" + i, { category: "research", timestamp: 1780000000 + i * 86400 * 5 }));
  const { tracks, timeOrg } = toAtlas({ nodes, edges: [] });
  const P = layout(tracks, timeOrg), g = layout(tracks, timeOrg); placeByTime(g);
  const r = (id) => Math.hypot(g.byId.get(id).x, g.byId.get(id).y);
  assert.ok(r("arxiv-0") < r("arxiv-15") && r("arxiv-15") < r("arxiv-29"));
  assert.ok(r("arxiv-29") <= g.R4 + 1);
  const ang = (n) => Math.atan2(n.y, n.x), d = Math.abs(ang(g.byId.get("arxiv-5")) - ang(P.byId.get("arxiv-5")));
  assert.ok(Math.min(d, 2 * Math.PI - d) < P.step * 1.2, "a leaf keeps its purpose direction");
  assert.ok(g.timeRings.length >= 2 && g.timeRings.length <= 7);
  assert.ok(g.timeRings.every((x, i, a) => !i || x.r > a[i - 1].r));
  assert.deepEqual(dateRings(5, 5), []);
});

// On the real graph (preview/dist/graph.json, built locally, never committed): the wheel files almost everything,
// and linked skills land in the same or a neighbouring wedge far more often than under a random wedge order.
const real = new URL("../preview/dist/graph.json", import.meta.url);
test("real graph: >=95% filed, neighbour links >=1.5x a random order", { skip: !existsSync(real) && "no local graph.json" }, () => {
  const G = JSON.parse(readFileSync(real, "utf8")), skills = G.nodes.filter((n) => n.kind !== "memory");
  assert.ok(skills.filter((n) => classify(n)).length / skills.length >= 0.95);
  const w = new Map(toAtlas(G).tracks.map((t) => [t.id, t.gid])), cross = [];
  for (const e of G.edges) { const a = w.get(e.source), b = w.get(e.target); if (a && b && a !== b && !String(e.source).startsWith("memory")) cross.push([a, b]); }
  const adj = (order) => { const i = Object.fromEntries(order.map((id, k) => [id, k])), K = order.length; return cross.filter(([a, b]) => { const d = Math.abs(i[a] - i[b]); return d === 1 || d === K - 1; }).length; };
  const ids = WHEEL.map((x) => x.id); let sum = 0; const R = 400; let s = 7;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let k = 0; k < R; k++) { const o = [...ids]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } sum += adj(o); }
  assert.ok(adj(ids) >= 1.5 * (sum / R), `wheel ${adj(ids)} vs random ${(sum / R).toFixed(1)}`);
});

test("every sort files every dot once, and a dot sits in (and wears the colour of) the chip that filters it", () => {
  const data = toAtlas(graph), N = data.tracks.length, sorts = makeSorts(data);
  assert.deepEqual(sorts.map((S) => S.id), ["purpose", "time", "use", "origin"]); // Proof is a pin: a name-suffix test can't say "proven"
  assert.equal(sorts[0].name.length, sorts[0].groups.length, "the Purpose pill has one letter per wedge, like Emotions");
  // no tint keyed by an index: a +12 L on one wedge made "Often" wear "Constantly" (critic pass 4), and a family's
  // hue shift by first-seen order let a Build family wear Research's hue. Colour says the sort and nothing else.
  for (const S of sorts) assert.ok(data.tracks.every((t) => S.org.path(t).every((r) => !r[3] || (r[3][0] === 0 && r[3][1] === 0))), `${S.id}: no ring-2/ring-3 tint shifts hue or lightness`);
  const wheel = new Set(data.groups.flatMap((G) => [G.night, G.color]));
  for (const S of sorts.slice(1)) for (const G of S.groups) assert.ok(!wheel.has(G.night), `${S.id}: ${G.id} does not reuse a purpose hue (${G.night})`);
  const timeHubs = Object.values(sorts[1].org.byId).map((G) => G.night);
  assert.equal(new Set(timeHubs).size, 1, "under Time the purpose hubs go quiet, so recency owns the hue");
  for (const S of sorts) {
    assert.equal(S.groups.reduce((n, G) => n + G.count, 0), N, `${S.id}: chip counts add up to every dot`);
    assert.ok(S.groups.every((G) => G.count > 0 && /^#[0-9a-f]{6}$/.test(G.night) && /^#[0-9a-f]{6}$/.test(G.color)), `${S.id}: no empty chip, every chip has a day and night colour`);
    const g = layout(data.tracks, S.org); S.org.place?.(g);
    assert.equal(g.leaves.length, N, `${S.id}: all dots laid out`);
    if (S.hubSort === S.id) for (const L of g.leaves) assert.equal(L.feel, S.of(L.t), `${S.id}: ${L.id} sits in its chip's wedge`);
  }
  const by = Object.fromEntries(sorts.map((S) => [S.id, S]));
  const t = (id) => data.tracks.find((x) => x.id === id);
  assert.equal(by.use.of(t("principle-fix-root-causes")), "constant"); // 25 uses
  assert.equal(by.origin.of(t("blender-moss")), "learn");
  assert.equal(by.origin.of(t("memory:0:a")), "memory");
  assert.equal(by.time.of(t("memory:0:a")), "day"); // the latest activity is "now"
  assert.equal(by.time.of(t("arxiv")), "quarter"); // 46 days before the latest
  assert.equal(by.time.color(true)(t("memory:0:a")), "#ffffff"); // brightest = most recent, like the star map
});
