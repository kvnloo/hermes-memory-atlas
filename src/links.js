// Recorded connections as a typed graph, built on the engine's graph.js (entityGraph, chains, route, lens). Pure, no DOM.
// The backend's /links payload is the evidence: every edge carries the row, message id or file it came from and a tier.
//   Recorded  a stored row says so (parent id, a tool call, a result that begins BLOCKED)
//   Declared  an author wrote it (related_skills in SKILL.md)
//   Order     the same call came again after a flagged result: sequence, not cause
// Similarity is never an edge: it stays in the scorers (similar.js) and is shown as resemblance.
// Three projections keep unrelated things from joining through a shared hub: Lineage, Friction and Know-how.
import { entityGraph, chains, route, lens } from "atlas-engine/core/graph";
import { neighbours } from "atlas-engine/core/similar";

// role says which way `from` reads: source = came from, part = holds. verb: [forward, backward] for the sentence.
export const KINDS = {
  spawned_by: { role: "source", verb: ["was spawned by", "spawned"] },
  refused_by: { role: "source", verb: ["was refused by", "refused"] },
  // order only: a repeat is not recorded derivation, so it never enters a chain (chains walk "source" edges only)
  retries: { role: "link", verb: ["repeated", "was repeated by"] },
  holds: { role: "part", verb: ["holds", "is part of"] },
  loaded: { role: "link", verb: ["loaded", "was loaded by"] },
  declares: { role: "link", verb: ["declares", "is declared by"] },
};
export const PROJECTIONS = {
  lineage: { name: "Lineage", types: ["spawned_by"], depth: 8 },
  friction: { name: "Friction", types: ["holds", "refused_by", "retries"], depth: 4 },
  knowhow: { name: "Know-how", types: ["loaded", "declares"], depth: 4 },   // lens and neighbours only: never a route
  declared: { name: "Declared", types: ["declares"], depth: 4 },
};
export const TIER_NOTE = { Recorded: "recorded in the store", Declared: "the author lists it", Order: "order only: it says the call came again, not why" };

const skillName = (id) => String(id).replace(/^skill:/, "");

// payload: the /links answer. sessions: the session rows on this map (id, title, ...), to name the session nodes.
export function buildLinks(payload, sessions = []) {
  const nodes = new Map();
  for (const n of payload?.nodes ?? []) if (n?.id) nodes.set(n.id, { ...n });
  for (const s of sessions) if (s?.id) nodes.set(String(s.id), { id: String(s.id), type: "session", label: s.title || `Session ${String(s.id).slice(-6)}`, state: "on-map", source: s.source });
  const edges = [];
  for (const e of payload?.edges ?? []) {
    // an end the payload does not hold (a parent outside the window) is named, never dropped silently
    for (const end of [e.from, e.to]) if (!nodes.has(end)) nodes.set(end, { id: end, type: end.startsWith("skill:") ? "skill" : "session", label: skillName(end), state: "off-map" });
    edges.push(e);
  }
  const all = [...nodes.values()];
  // a skill most sessions load joins everything and an opaque (redacted) one is no skill at all: neither carries a route
  const hub = (id) => nodes.get(id)?.hub || nodes.get(id)?.state === "redacted";
  const project = (name) => {
    const P = PROJECTIONS[name], keep = new Set(P.types);
    const es = edges.filter((e) => keep.has(e.type) && !(e.type === "loaded" && hub(e.to)));
    const used = new Set(es.flatMap((e) => [e.from, e.to]));
    // nodes with no edge in the projection are left out: route has no edge filter, so a smaller graph is the filter
    const G = entityGraph({ nodes: all.filter((n) => used.has(n.id)), edges: es }, KINDS);
    return G;
  };
  const G = {}; for (const name of Object.keys(PROJECTIONS)) G[name] = project(name);
  const full = entityGraph({ nodes: all, edges }, KINDS);
  const by = (id, type) => edges.filter((e) => e.type === type && (e.from === id || e.to === id));
  return { nodes, edges, G, full, coverage: payload?.coverage ?? {}, sessions: payload?.sessions ?? {}, hubShare: payload?.hubShare ?? 0.15, hub, by };
}

// "A was spawned by B (evidence)". The engine's say() hard-codes "came from / led to", so the sentence is built here
// from the edge type: the verb is the edge's own, and the evidence and tier stay on the line.
export function sentence(L, path, start) {
  let prev = start;
  return path.map(({ id, edge }) => {
    const fwd = edge.from === prev, K = KINDS[edge.type] ?? { verb: ["is linked to", "is linked to"] };
    const s = { from: prev, to: id, type: edge.type, tier: edge.tier, text: `${label(L, prev)} ${K.verb[fwd ? 0 : 1]} ${label(L, id)}`, evidence: edge.evidence };
    prev = id; return s;
  });
}
const label = (L, id) => L.nodes.get(id)?.label ?? skillName(id);

// How two things connect on the record: the first projection that holds a path, or an honest "no recorded connection".
export function explain(L, a, b) {
  if (a === b) return { found: false, same: true, lines: [] };
  // Lineage, then a shared guard rule. Never the know-how graph: two sessions that loaded the same skill are co-loaded, not
  // connected. Two skills compare on the authors' declared links only.
  const names = L.nodes.get(a)?.type === "skill" && L.nodes.get(b)?.type === "skill" ? ["declared"] : ["lineage", "friction"];
  for (const name of names) {
    const G = L.G[name], P = PROJECTIONS[name];
    if (!G.byId.has(a) || !G.byId.has(b)) continue;
    const path = route(G, a, b, { maxDepth: P.depth });
    if (path) return { found: true, projection: P.name, lines: sentence(L, path, a), via: path.map((p) => p.id) };
  }
  return { found: false, lines: [], note: "no recorded connection (a missing link is not recorded, not proof there is none)" };
}

// What led to a session (spawned_by chain up to its roots) and what it led to, from the lineage graph.
export function lineage(L, id) {
  const G = L.G.lineage;
  if (!G.byId.has(id)) return { up: [], down: [] };
  const up = chains(G, id, { types: ["spawned_by"], max: 4 }).map((p) => sentence(L, p, id));
  const l = lens(G, id, { perGroup: 24 }), kids = l.groups.find((g) => g.rel === "led to");
  return { up, down: kids ? kids.ids.map((k, i) => ({ id: k, edge: kids.edges[i], name: label(L, k) })) : [] };
}

// A session's friction: the attempts it holds, the rule that refused each, and the repeats (all with message ids).
export function friction(L, id) {
  const G = L.G.friction;
  if (!G.byId.has(id)) return [];
  const held = (G.out.get(id) ?? []).filter((e) => e.type === "holds").map((e) => e.b);
  return held.map((att) => {
    const node = G.byId.get(att);
    const rule = (G.out.get(att) ?? []).find((e) => e.type === "refused_by");
    const again = (G.out.get(att) ?? []).find((e) => e.type === "retries");
    return { id: att, name: node.label, state: node.state, rule: rule ? { id: rule.b, label: label(L, rule.b), evidence: rule.evidence } : null, repeat: again ? { of: again.b, evidence: again.evidence } : null };
  }).sort((x, y) => (y.state === "blocked") - (x.state === "blocked") || x.id.localeCompare(y.id));
}

// Skills a session loaded, with the hub / opaque ones named apart.
export function skillsOf(L, id) {
  return L.by(id, "loaded").filter((e) => e.from === id).map((e) => ({ id: e.to, name: skillName(e.to), n: e.n, evidence: e.evidence, hub: !!L.hub(e.to), state: L.nodes.get(e.to)?.state }));
}

// Descriptors of a session from the backend's per-session counts. null stays null: a session the pass did not
// read is "unmeasured", never zero.
export function descriptors(L, id) {
  const s = L.sessions[id];
  return s ? { results: s.results ?? 0, flagged: s.flagged ?? 0, blocks: s.blocks ?? 0, retries: s.retries ?? 0, skills: s.skills ?? 0 } : null;
}

// "Similar, with reasons": the engine's neighbours() over scorers that each state their evidence. Resemblance only:
// the page tags it Hypothesis and never draws it as a link. A pair no scorer can speak about is not offered.
export function scorers(L) {
  const loaded = new Map(), rules = new Map();
  for (const e of L.edges) if (e.type === "loaded" && !L.hub(e.to)) { if (!loaded.has(e.from)) loaded.set(e.from, new Set()); loaded.get(e.from).add(e.to); }
  const att = new Map(); for (const e of L.edges) if (e.type === "holds") att.set(e.to, e.from);
  for (const e of L.edges) if (e.type === "refused_by") { const s = att.get(e.from); if (!s) continue; if (!rules.has(s)) rules.set(s, new Set()); rules.get(s).add(e.to); }
  const parent = new Map(); for (const e of L.edges) if (e.type === "spawned_by") parent.set(e.from, e.to);
  // rarity weight: a skill few sessions load says more about two sessions than one many load
  const count = new Map(); for (const set of loaded.values()) for (const k of set) count.set(k, (count.get(k) ?? 0) + 1);
  const w = (k) => 1 / Math.log2(2 + (count.get(k) ?? 1));
  const jac = (A, B) => { if (!A?.size || !B?.size) return null; let i = 0, u = 0; const all = new Set([...A, ...B]); for (const k of all) { const wk = w(k); u += wk; if (A.has(k) && B.has(k)) i += wk; } return u ? i / u : null; };
  const kin = (a, b) => { const pa = parent.get(a), pb = parent.get(b); return pa === b || pb === a || (pa && pa === pb) ? 1 : null; };
  return [
    { id: "skills", w: 0.4, score: (a, b) => jac(loaded.get(a.id), loaded.get(b.id)), why: (a, b) => `both loaded ${[...(loaded.get(a.id) ?? [])].filter((k) => loaded.get(b.id)?.has(k)).slice(0, 2).map(skillName).join(", ")}` },
    { id: "rule", w: 0.35, score: (a, b) => { const A = rules.get(a.id), B = rules.get(b.id); return A && B ? ([...A].some((r) => B.has(r)) ? 1 : 0) : null; },
      why: (a, b) => `both refused by ${label(L, [...rules.get(a.id)].find((r) => rules.get(b.id).has(r))).slice(0, 48)}` },
    { id: "kin", w: 0.25, score: (a, b) => kin(a.id, b.id), why: () => "recorded parent, child or sibling" },
  ];
}
// score floor: neighbours() returns its top k even for unrelated items, so a pair needs a stated reason to appear.
export function similar(L, seed, pool, { k = 5, floor = 0.25 } = {}) {
  return neighbours(seed, pool, scorers(L), { k: k * 3, whyAt: 0.5, fallback: "" })
    .filter((r) => r.why && r.score >= floor).slice(0, k).map((r) => ({ id: r.t.id, name: r.t.name, why: r.why, score: r.score }));
}
