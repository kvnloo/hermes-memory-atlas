// Hermes learning graph -> Sound Atlas rings.
// Input: the payload of agent.learning_graph.build_learning_graph() (the same data the desktop star map draws), plus
// the plugin backend's description/createdAt. Output: atlas "tracks" (one per skill or memory) and an `org` that
// atlas.js layout() files them under:
//   ring 1 = purpose  the fixed wheel in taxonomy.js (Think, Your apps, Craft, ...): angle means what it's FOR.
//   ring 2 = family   the name prefix inside the wedge (principle-*, garden-room-*); one-offs share "more";
//                     memories are their own family in the wedge of the skills they mention ("filed by subject").
//   ring 3 = origin   agent-made / taught (/learn) / installed, split only when the family is big enough.
//   leaf   = the skill or memory, oldest -> newest outward.
// Views re-place the same leaves (atlas.js morphs every dot to its new spot): "purpose" is the wheel above; "time" is
// the desktop star map's own axis (radius = last active, oldest at the core, date rings) with angle kept = purpose.
import { WHEEL, WHEEL_BY_ID, classify } from "./taxonomy.js";

export const ORIGIN = { agent: [0, "agent-made"], learn: [1, "taught (/learn)"], used: [2, "installed"], memory: [0, "agent notes"], profile: [1, "about you"] };
const TINTS = [[0, 6], [14, 12], [-14, -8], [8, -10], [-8, 10], [18, 0], [-18, 4]];
const pretty = (s) => s.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
const tok = (id, k) => String(id).split(/[-_:]/)[k] ?? "";
export const originOf = (n) => (n.kind === "memory" ? (n.memorySource === "profile" ? "profile" : "memory") : n.createdBy === "agent" ? "agent" : n.createdBy === "learn" ? "learn" : "used");
const count = (xs, f) => xs.reduce((m, x) => { const k = f(x); return m.set(k, (m.get(k) ?? 0) + 1); }, new Map());
export const bornOf = (n) => n.createdAt ?? n.timestamp ?? 0; // first seen (backend createdAt), else last active

export function toAtlas(graph) {
  const nodes = graph?.nodes ?? [];
  const N = nodes.length;
  const adj = new Map();
  const link = (a, b) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); };
  for (const e of graph?.edges ?? []) { link(e.source, e.target); link(e.target, e.source); }
  const related = (id) => [...(adj.get(id) ?? [])];

  // ring 1: skills by purpose; memories by the majority wedge of the skills they link to, else their own words
  const wedge = new Map();
  for (const n of nodes) if (n.kind !== "memory") wedge.set(n.id, classify(n) ?? "build");
  for (const n of nodes) if (n.kind === "memory") {
    const votes = count(related(n.id).map((id) => wedge.get(id)).filter(Boolean), (w) => w);
    const top = [...votes.entries()].sort((a, b) => b[1] - a[1] || WHEEL_BY_ID[a[0]].i - WHEEL_BY_ID[b[0]].i)[0];
    wedge.set(n.id, top?.[0] ?? classify({ id: "", description: n.label }) ?? "agents");
  }
  const byId = {};
  WHEEL.forEach((w, i) => { byId[w.id] = { i, id: w.id, name: w.name, ask: w.ask, color: w.hue[0], night: w.hue[1], count: 0 }; });
  const gids = nodes.map((n) => wedge.get(n.id));

  // ring 2: name prefix inside the wedge; memories are one family per wedge
  const gN = count(gids, (g) => g);
  const famKey = (n) => tok(n.id, 0) || n.id;
  const keyN = count(nodes.map((n, i) => gids[i] + "|" + famKey(n)), (k) => k);
  const fam = nodes.map((n, i) => {
    const g = gids[i];
    if (n.kind === "memory") return ["~mem", "memories", 1e9 + 1];
    if (gN.get(g) <= 8) return ["all", byId[g].name, 0];
    const k = famKey(n), m = keyN.get(g + "|" + k);
    return m >= Math.max(3, Math.ceil(gN.get(g) / 12)) ? [k, pretty(k), -m] : ["more", "more", 1e9]; // a family is 1/12 of its wedge or folds into "more"
  });
  const famSize = count(fam.map((f, i) => gids[i] + "|" + f[0]), (k) => k);
  const famIdx = new Map();
  // ring 3: origin, split only for families of 12+ whose part is 4+; otherwise one tuft per family
  const partN = count(nodes.map((n, i) => gids[i] + "|" + fam[i][0] + "|" + originOf(n)), (k) => k);
  const tracks = nodes.map((n, i) => {
    const gid = gids[i], f = fam[i], fk = gid + "|" + f[0], o = originOf(n);
    byId[gid].count++;
    if (!famIdx.has(fk)) famIdx.set(fk, famIdx.size);
    const split = famSize.get(fk) >= 12 && partN.get(fk + "|" + o) >= 4;
    return {
      id: n.id, title: n.label, node: n, gid, origin: ORIGIN[o][1], born: bornOf(n),
      // atlas.js: `bpm` orders a style's leaves inner -> outer; `src` "web" rings the dot, "shortlist" enlarges it.
      bpm: n.timestamp ?? 0, src: n.pinned ? "shortlist" : n.createdBy === "agent" ? "web" : "",
      a: [f[0], f[1], f[2], TINTS[famIdx.get(fk) % TINTS.length]],
      b: split ? [o, ORIGIN[o][1], ORIGIN[o][0]] : [f[0], f[1], 0],
      order: i,
    };
  });
  // atlas.js packs each tuft in `rows` rows: the music map uses 7 for ~1.8k dots; a few hundred need 2 so the ring is
  // big enough that full view sits under atlas.js's ring-2 label zoom, like the music map's
  const org = { byId, of: (t) => t.gid, path: (t) => [t.a, t.b], rows: Math.max(2, Math.min(7, Math.round(N / 250))) };
  const groups = WHEEL.map((w) => byId[w.id]).filter((G) => G.count);
  return { tracks, org, related, groups, timeOrg: { ...org, place: placeByTime } };
}

// The star map's axis, in the atlas: radius = last active (oldest at the core, newest at the rim, linear in time like
// the star map), angle = the leaf's purpose angle, so direction still means something. Wedge, family and origin
// nodes move just outside the rim, where they label the compass; the style bands become a thin rim arc.
// Called by atlas.js setTracks (host hook) after layout(); writes g.timeRings for the date-ring overlay.
export function placeByTime(g) {
  const L = g.leaves; if (!L.length) { g.timeRings = []; return; }
  const ts = L.map((n) => n.t.node.timestamp ?? 0).filter(Boolean);
  const t0 = Math.min(...ts), t1 = Math.max(...ts), R = g.R4, r0 = R * 0.08, span = Math.max(t1 - t0, 1);
  const rOf = (t) => r0 + (R - r0) * ((t || t0) - t0) / span;
  const seed = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  for (const n of L) { const r = rOf(n.t.node.timestamp), a = n.a + (seed(n.id) - 0.5) * g.step * 2.2; n.r = r; n.x = Math.cos(a) * r; n.y = Math.sin(a) * r; }
  const out = { 1: R + 120, 2: R + 62, 3: R + 34 };
  for (const n of g.byId.values()) if (n.level > 0 && n.level < 4) { n.x = Math.cos(n.a) * out[n.level]; n.y = Math.sin(n.a) * out[n.level]; }
  g.outer = R + 24; g.R4 = R + 8; // bands: a thin purpose-coloured rim
  g.timeRings = dateRings(t0, t1).map(([t, label]) => ({ r: rOf(t), label }));
}

// Adaptive date rings like the star map's time axis: days -> weeks -> months -> years, at most ~6.
export function dateRings(t0, t1) {
  const D = 86400, span = t1 - t0, out = [];
  const fmt = (t, o) => new Date(t * 1000).toLocaleDateString("en-US", o);
  if (span <= 0) return out;
  if (span < 10 * D) for (let t = Math.ceil(t0 / D) * D; t < t1; t += D) out.push([t, fmt(t, { month: "short", day: "numeric" })]);
  else if (span < 70 * D) { const w = 7 * D; for (let t = Math.ceil(t0 / w) * w; t < t1; t += w) out.push([t, fmt(t, { month: "short", day: "numeric" })]); }
  else { const d = new Date(t0 * 1000); d.setUTCDate(1); d.setUTCHours(0, 0, 0, 0); const step = span > 900 * D ? 12 : span > 400 * D ? 3 : 1;
    for (d.setUTCMonth(d.getUTCMonth() + 1); d.getTime() / 1000 < t1; d.setUTCMonth(d.getUTCMonth() + step)) out.push([d.getTime() / 1000, fmt(d.getTime() / 1000, step >= 12 ? { year: "numeric" } : { month: "short", year: "2-digit" })]); }
  const k = Math.ceil(out.length / 6);
  return out.filter((_, i) => i % k === 0);
}
