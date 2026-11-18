// Hermes learning graph -> Sound Atlas rings.
// Input: the payload of agent.learning_graph.build_learning_graph() (the same data the desktop star map draws).
// Output: atlas "tracks" (one per skill or memory) plus an `org` that atlas.js layout() files them under:
//   ring 1 = category (Memory first, then skill categories by size; the long tail folds into "Other")
//   ring 2 = origin   (skills: made by the agent / taught with /learn / installed and used; memory: notes / about you)
//   ring 3 = usage    (skills: uses band; memory: month written)
//   leaf   = the skill or memory, ordered oldest -> newest outward.

export const MAX_GROUPS = 12;
// Ring-1 hues (day, night), the Sound Atlas operation palette extended to 12.
const HUES = [
  ["#7b3fa0", "#c38bff"], ["#d6453d", "#ff6b5f"], ["#c27c0e", "#ffbf4d"], ["#2f6fd6", "#6ea8ff"],
  ["#1f8a5b", "#4fd69a"], ["#c2457a", "#ff86b8"], ["#2b8a93", "#5fd3dc"], ["#8a6d1f", "#e6c35a"],
  ["#4f5fb8", "#9aa8ff"], ["#a0522d", "#ff9f6b"], ["#3d7f2f", "#8fdc6e"], ["#5d6a8c", "#9aa8cc"],
];
const ORIGIN = {
  agent: ["agent", "agent-made", 0, [0, 6]],
  learn: ["learn", "/learn", 1, [14, 12]],
  used: ["used", "installed", 2, [-14, -8]],
  memory: ["memory", "agent notes", 0, [0, 6]],
  profile: ["profile", "about you", 1, [-16, 10]],
};
const BANDS = [[0, "unused"], [1, "1-4 uses"], [5, "5-19 uses"], [20, "20+ uses"]];
const pretty = (s) => (s === "skills" ? "Uncategorised" : s.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase()));
const month = (ts) => (ts ? new Date(ts * 1000).toISOString().slice(0, 7) : "undated");

export function toAtlas(graph) {
  const nodes = graph?.nodes ?? [];
  const counts = new Map();
  for (const n of nodes) counts.set(n.category, (counts.get(n.category) ?? 0) + 1);
  const ranked = [...counts.entries()].sort((a, b) => (a[0] === "memory" ? -1 : b[0] === "memory" ? 1 : b[1] - a[1] || a[0].localeCompare(b[0])));
  const keep = ranked.length > MAX_GROUPS ? ranked.slice(0, MAX_GROUPS - 1) : ranked;
  const kept = new Set(keep.map(([c]) => c));
  const groups = keep.map(([c]) => c);
  if (kept.size < ranked.length) groups.push("other");
  const byId = {};
  groups.forEach((id, i) => { const [color, night] = HUES[i % HUES.length]; byId[id] = { i, id, name: id === "other" ? "Other" : pretty(id), color, night, count: 0 }; });

  const memory = new Map((graph?.memory ?? []).map((m, i) => [i, m]));
  const tracks = nodes.map((n, i) => {
    const gid = kept.has(n.category) ? n.category : "other";
    byId[gid].count++;
    const origin = n.kind === "memory" ? (n.memorySource === "profile" ? "profile" : "memory") : n.createdBy === "agent" ? "agent" : n.createdBy === "learn" ? "learn" : "used";
    const band = BANDS.findLast(([lo]) => (n.useCount ?? 0) >= lo);
    return {
      id: n.id, title: n.label, node: n, gid,
      // atlas.js: `bpm` orders a style's leaves inner -> outer; `src` "web" rings the dot, "shortlist" enlarges it.
      bpm: n.timestamp ?? 0, src: n.pinned ? "shortlist" : n.createdBy === "agent" ? "web" : "",
      a: ORIGIN[origin], b: n.kind === "memory" ? [month(n.timestamp), month(n.timestamp), -(n.timestamp ?? 0)] : [band[1], band[1], band[0]],
      order: i,
    };
  });
  const org = { byId, of: (t) => t.gid, path: (t) => [t.a, t.b] };

  const adj = new Map();
  const link = (a, b) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); };
  for (const e of graph?.edges ?? []) { link(e.source, e.target); link(e.target, e.source); }
  const related = (id) => [...(adj.get(id) ?? [])];
  return { tracks, org, related, groups: groups.map((id) => byId[id]) };
}
