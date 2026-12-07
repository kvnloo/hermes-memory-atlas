// Skills & memories: the Hermes learning graph (the payload the desktop star map draws) as an atlas.
//   purpose  the fixed wheel in taxonomy.js: angle means what a skill is FOR
//   family   the name prefix inside a wedge (one-offs share "more"); memories are one family per wedge
//   origin   agent-made / taught / installed / notes
import { WHEEL, WHEEL_BY_ID, classify, PROOF } from "../taxonomy.js";
import { RAMP, TIME_BANDS, timeBand, band } from "../palette.js";
import { assemble, pretty, fmtDate } from "./common.js";
import { buildLinks, TIER_NOTE } from "../links.js";

const ORIGINS = {
  agent: band("agent", "Agent-made", "#7ee0c8", "#1f8a72", "the agent wrote it"), learn: band("learn", "Taught", "#e0a6ff", "#9a3fc4", "you taught it"),
  used: band("used", "Installed", "#c9c2b2", "#7d786e", "came installed"), memory: band("memory", "Agent notes", "#ff9f43", "#d9480f", "what the agent noted"),
  profile: band("profile", "About you", "#ffc2a0", "#b0552a", "what it knows about you"),
};
const ORIGIN_ORDER = Object.keys(ORIGINS);
export const originOf = (n) => (n.kind === "memory" ? (n.memorySource === "profile" ? "profile" : "memory") : n.createdBy === "agent" ? "agent" : n.createdBy === "learn" ? "learn" : "used");
const USE = [["never", "Never"], ["once", "Once"], ["few", "A few"], ["often", "Often"], ["constant", "Constantly"]];
const useBand = (n) => { const u = n.useCount ?? 0; return u <= 0 ? 0 : u === 1 ? 1 : u < 5 ? 2 : u < 20 ? 3 : 4; };
const count = (xs) => xs.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map());

export function buildSkills(graph, opts = {}) {
  const nodes = (graph?.nodes ?? []).filter((n) => n && n.id);
  const adj = new Map(), link = (a, b) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); };
  for (const e of graph?.edges ?? []) { link(e.source, e.target); link(e.target, e.source); }
  // the authors' related_skills, from /links (the learning graph may carry none): direct links between skills on this map
  const L = opts.links ? buildLinks(opts.links, []) : null, bare = (id) => String(id).replace(/^skill:/, "");
  const ids = new Set(nodes.map((n) => n.id));
  const declares = L ? L.edges.filter((e) => e.type === "declares") : [];
  // arcs and "Linked" show one type: the authors' declared links when /links has any, else the learning graph's own edges
  const dec = new Map(), dlink = (a, b) => { if (!dec.has(a)) dec.set(a, new Set()); dec.get(a).add(b); };
  for (const e of declares) { const a = bare(e.from), b = bare(e.to); if (ids.has(a) && ids.has(b)) { dlink(a, b); dlink(b, a); } }
  const dOut = (id) => declares.filter((e) => bare(e.from) === id), dIn = (id) => declares.filter((e) => bare(e.to) === id);
  const loadedIn = (id) => L?.nodes.get(`skill:${id}`)?.m?.loadSessions ?? null;
  const related = (id) => [...((dec.size ? dec : adj).get(id) ?? [])];
  const graphLinked = (id) => [...(adj.get(id) ?? [])]; // memories vote for a wedge through the learning graph, whatever the arcs show
  // purpose: skills by their words; memories by the majority wedge of the skills they link to
  const wedge = new Map();
  for (const n of nodes) if (n.kind !== "memory") wedge.set(n.id, classify(n) ?? "build");
  for (const n of nodes) if (n.kind === "memory") {
    const votes = [...count(graphLinked(n.id).map((id) => wedge.get(id)).filter(Boolean)).entries()].sort((a, b) => b[1] - a[1] || WHEEL_BY_ID[a[0]].i - WHEEL_BY_ID[b[0]].i)[0];
    wedge.set(n.id, votes?.[0] ?? classify({ id: "", description: n.label }) ?? "agents");
  }
  // family: a name prefix that holds 1/12 of its wedge (3+), else "more"
  const gN = count(nodes.map((n) => wedge.get(n.id))), key = (n) => String(n.id).split(/[-_:]/)[0] || n.id;
  const kN = count(nodes.map((n) => wedge.get(n.id) + "|" + key(n)));
  const family = (n) => {
    const g = wedge.get(n.id);
    if (n.kind === "memory") return ["~mem", "memories", 1e9];
    if (gN.get(g) <= 8) return ["all", WHEEL_BY_ID[g].name, 0];
    const k = key(n), m = kN.get(g + "|" + k);
    return m >= Math.max(3, Math.ceil(gN.get(g) / 12)) ? [k, pretty(k), -m] : ["more", "more", 1e8];
  };
  const latest = Math.max(0, ...nodes.map((n) => n.timestamp ?? 0));
  const spec = {
    id: "skills", title: "Skills & memories", noun: ["item", "items"],
    // two kinds of thing on one map: the count names both
    count: (items) => { const m = items.filter((n) => n.kind === "memory").length, k = items.length - m, w = (n, one, many) => `${n} ${n === 1 ? one : many}`; return [k ? w(k, "skill", "skills") : null, m ? w(m, "memory", "memories") : null].filter(Boolean).join(" · "); },
    dims: {
      purpose: { name: "Purposes", legend: "what it's for", of: (n) => { const w = WHEEL_BY_ID[wedge.get(n.id)]; return [w.id, w.name, w.i]; }, order: (id) => WHEEL_BY_ID[id]?.i ?? 99,
        fixed: Object.fromEntries(WHEEL.map((w) => [w.id, { hue: w.hue, ask: w.ask }])) },
      family: { name: "Family", legend: "name prefix", of: family, lens: false },
      origin: { name: "Origin", legend: "who put it there", of: (n) => { const o = originOf(n); return [o, ORIGINS[o].name, ORIGIN_ORDER.indexOf(o)]; }, order: (id) => ORIGIN_ORDER.indexOf(id),
        fixed: Object.fromEntries(ORIGIN_ORDER.map((o) => [o, { hue: [ORIGINS[o].color, ORIGINS[o].night], ask: ORIGINS[o].ask }])) },
    },
    orders: [{ id: "purpose", name: "Purpose → family → origin", rings: ["purpose", "family", "origin"] }, { id: "origin", name: "Origin → purpose → family", rings: ["origin", "purpose", "family"] }],
    lenses: () => [
      ...(L ? [{ id: "declared", name: "Declared vs loaded", legend: "what authors link ↔ what sessions loaded", none: "Memories",
        groups: [["both", "Linked and loaded", "an author links it and a session loaded it"], ["linked", "Linked, no load seen", "an author links it; none of the sessions on this map loaded it by a name this home knows (opaque loads and hidden sessions are not counted)"], ["loaded", "Loaded, not linked", "sessions on this map loaded it; no author links it"], ["neither", "Neither seen", "no link and no load seen"], ["unread", "Load count not read", "the connections pass has no count for it"]]
          .map(([id, name, ask], i) => ({ id, name, ask, color: `rgb(${RAMP.ember[Math.min(i, 4)].map((c) => Math.round(c * 0.72))})`, night: `rgb(${RAMP.ember[Math.min(i, 4)]})` })),
        of: (t) => { if (t.kind === "memory") return null; const n = loadedIn(t.id); if (n == null) return "unread"; const l = dOut(t.id).length + dIn(t.id).length > 0, s = n > 0; return l && s ? "both" : l ? "linked" : s ? "loaded" : "neither"; } }] : []),
      { id: "time", name: "Time", legend: "long ago ↔ just now", groups: [...TIME_BANDS].reverse(), of: (t) => timeBand(t.row.timestamp, latest) },
      { id: "use", name: "Use", legend: "never ↔ constantly", groups: USE.map(([id, name], i) => ({ id, name, color: `rgb(${RAMP.ember[i].map((c) => Math.round(c * 0.72))})`, night: `rgb(${RAMP.ember[i]})`, ask: name.toLowerCase() })),
        of: (t) => (t.row.kind === "memory" ? null : USE[useBand(t.row)][0]), none: "Memories" },
    ],
    radius: (t) => t.ts || null,
    activity: (t) => { const age = latest - (t.ts || 0); return age < 86400 ? 1 - age / 86400 : 0; },
    item: (n) => ({ id: String(n.id), name: n.label || n.id, sub: n.kind === "memory" ? "memory" : `${n.useCount ?? 0} uses`, kind: n.kind, ts: n.timestamp ?? 0,
      born: n.createdAt ?? n.timestamp ?? 0, m: { uses: n.kind === "memory" ? null : n.useCount ?? 0 }, pinned: !!n.pinned, proof: PROOF.test(String(n.id)) }),
  };
  const built = assemble(spec, nodes, opts);
  const sectionsFor = (t) => {
    const out = [], on = (id) => built.byId?.has(id) || ids.has(id), mk = (e, id) => { const n = L.nodes.get(`skill:${id}`); return { text: `${id}${n?.state === "missing" ? " (no SKILL.md in this home)" : ""}`, sub: e.evidence, pick: on(id) ? id : null }; };
    const o = dOut(t.id), i = dIn(t.id);
    if (o.length) out.push({ id: "declares", title: "Declares related", tag: "Declared", note: TIER_NOTE.Declared, rows: o.map((e) => mk(e, bare(e.to))) });
    if (i.length) out.push({ id: "declared_by", title: "Declared by", tag: "Declared", note: TIER_NOTE.Declared, rows: i.map((e) => mk(e, bare(e.from))) });
    const n = loadedIn(t.id), node = L.nodes.get(`skill:${t.id}`);
    if (n != null) out.push({ id: "loaded", title: "Loaded in sessions", tag: "Recorded", note: node?.hub ? "loaded by most sessions: left out of routes and similarity" : "a load, not proof the skill was used or helped", rows: [{ text: `${n} ${n === 1 ? "session" : "sessions"} in this window`, sub: `${L.coverage.skill_calls ?? 0} skill_view calls read, ${L.coverage.redacted_calls ?? 0} opaque` }] });
    return out;
  };
  return {
    ...built, links: L, related, source: graph?.source ?? "core",
    pins: [{ id: "proof", label: "Proof skills", test: (t) => t.proof }, { id: "memories", label: "Memories", test: (t) => t.kind === "memory" }],
    card: (t) => ({
      kicker: [built.adapter.groups.find((G) => G.id === t.path[0][0])?.name, t.kind === "memory" ? "memory" : ORIGINS[originOf(t.row)].name].filter(Boolean).join(" · "),
      title: t.name, meta: t.kind === "memory" ? [`saved ${fmtDate(t.ts)}`] : [`${t.row.useCount ?? 0} ${t.row.useCount === 1 ? "use" : "uses"}`, `learned ${fmtDate(t.born)}`, `last active ${fmtDate(t.ts)}`],
      note: t.row.description, sections: L && t.kind !== "memory" ? sectionsFor(t) : [], text: { path: `/node?id=${encodeURIComponent(t.id)}` }, links: related(t.id),
    }),
  };
}
