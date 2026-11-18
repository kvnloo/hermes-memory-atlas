// Hermes learning graph -> Sound Atlas rings.
// Input: the payload of agent.learning_graph.build_learning_graph() (the same data the desktop star map draws).
// Output: atlas "tracks" (one per skill or memory) plus an `org` that atlas.js layout() files them under, shaped like
// the music map (a few wedges, several families each, full tufts of dots) so it keeps that map's density:
//   ring 1 = area    Memory first, then skill categories; uncategorised skills that share a name prefix with many
//                    others (blender-*, tern-*) get their own area; the smallest areas fold into "Other".
//   ring 2 = family  the name prefix inside the area (principle-*, secret-intake-*); one-offs share "more".
//   ring 3 = origin  agent-made / taught (/learn) / installed, split only when the family is big enough.
//   leaf   = the skill or memory, oldest -> newest outward.

export const MAX_GROUPS = 8;
// Ring-1 hues (day, night), the Sound Atlas operation palette extended.
const HUES = [
  ["#7b3fa0", "#c38bff"], ["#d6453d", "#ff6b5f"], ["#c27c0e", "#ffbf4d"], ["#2f6fd6", "#6ea8ff"],
  ["#1f8a5b", "#4fd69a"], ["#c2457a", "#ff86b8"], ["#2b8a93", "#5fd3dc"], ["#8a6d1f", "#e6c35a"],
  ["#4f5fb8", "#9aa8ff"], ["#a0522d", "#ff9f6b"],
];
export const ORIGIN = { agent: [0, "agent-made"], learn: [1, "taught (/learn)"], used: [2, "installed"], memory: [0, "agent notes"], profile: [1, "about you"] };
const TINTS = [[0, 6], [14, 12], [-14, -8], [8, -10], [-8, 10], [18, 0], [-18, 4]];
const pretty = (s) => s.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
const tok = (id, k) => String(id).split(/[-_:]/)[k] ?? "";
export const originOf = (n) => (n.kind === "memory" ? (n.memorySource === "profile" ? "profile" : "memory") : n.createdBy === "agent" ? "agent" : n.createdBy === "learn" ? "learn" : "used");
const count = (xs, f) => xs.reduce((m, x) => { const k = f(x); return m.set(k, (m.get(k) ?? 0) + 1); }, new Map());

export function toAtlas(graph) {
  const nodes = graph?.nodes ?? [];
  const N = nodes.length;

  // ring 1
  const isLoose = (n) => n.kind !== "memory" && (!n.category || n.category === "skills");
  const prefixN = count(nodes.filter(isLoose), (n) => tok(n.id, 0));
  const big = Math.max(8, Math.ceil(N * 0.025));
  const areaOf = (n) => (n.kind === "memory" ? "memory" : !isLoose(n) ? n.category : prefixN.get(tok(n.id, 0)) >= big ? "~" + tok(n.id, 0) : "skills");
  const ranked = [...count(nodes, areaOf).entries()].sort((a, b) => (a[0] === "memory" ? -1 : b[0] === "memory" ? 1 : b[1] - a[1] || a[0].localeCompare(b[0])));
  const keep = ranked.length > MAX_GROUPS ? ranked.slice(0, MAX_GROUPS - 1) : ranked;
  const kept = new Set(keep.map(([c]) => c));
  const groups = keep.map(([c]) => c);
  if (kept.size < ranked.length) groups.push("other");
  const name = (id) => (id === "other" ? "Other" : id === "skills" ? "Uncategorised" : id === "memory" ? "Memory" : pretty(id.replace(/^~/, "")));
  const byId = {};
  groups.forEach((id, i) => { const [color, night] = HUES[i % HUES.length]; byId[id] = { i, id, name: name(id), color, night, count: 0 }; });
  const gidOf = (n) => (kept.has(areaOf(n)) ? areaOf(n) : "other");

  // ring 2: name prefix inside the area (for a "~x" area, the token after x); memory splits by origin
  const gids = nodes.map(gidOf);
  const gN = count(gids, (g) => g);
  const famKey = (n, g) => (n.kind === "memory" ? originOf(n) : tok(n.id, g.startsWith("~") ? 1 : 0) || n.id);
  const keyN = count(nodes.map((n, i) => gids[i] + "|" + famKey(n, gids[i])), (k) => k);
  const fam = nodes.map((n, i) => {
    const g = gids[i];
    if (n.kind === "memory") { const o = originOf(n); return [o, ORIGIN[o][1], ORIGIN[o][0]]; }
    if (gN.get(g) <= 8) return ["all", byId[g].name, 0];
    const k = famKey(n, g), m = keyN.get(g + "|" + k);
    return m >= Math.max(3, Math.ceil(gN.get(g) / 12)) ? [k, pretty(k), -m] : ["more", "more", 1e9]; // a family is 1/12 of its area or folds into "more"
  });
  const famSize = count(fam.map((f, i) => gids[i] + "|" + f[0]), (k) => k);
  const famIdx = new Map();
  // ring 3: origin, split only for families of 12+ whose part is 4+; otherwise one tuft per family
  const partN = count(nodes.map((n, i) => gids[i] + "|" + fam[i][0] + "|" + originOf(n)), (k) => k);
  const tracks = nodes.map((n, i) => {
    const gid = gids[i], f = fam[i], fk = gid + "|" + f[0], o = originOf(n);
    byId[gid].count++;
    if (!famIdx.has(fk)) famIdx.set(fk, famIdx.size);
    const split = n.kind !== "memory" && famSize.get(fk) >= 12 && partN.get(fk + "|" + o) >= 4;
    return {
      id: n.id, title: n.label, node: n, gid, origin: ORIGIN[o][1],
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

  const adj = new Map();
  const link = (a, b) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); };
  for (const e of graph?.edges ?? []) { link(e.source, e.target); link(e.target, e.source); }
  const related = (id) => [...(adj.get(id) ?? [])];
  return { tracks, org, related, groups: groups.map((id) => byId[id]) };
}
