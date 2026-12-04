// Sessions: every stored session in the window, from the plugin backend's /sessions (metadata only).
import { RAMP, TIME_BANDS, timeBand, hue, GREY } from "../palette.js";
import { assemble, pretty, fmtTime, fmtN, weekOf } from "./common.js";
import { buildLinks, descriptors, lineage, friction, skillsOf, similar, explain, TIER_NOTE } from "../links.js";

const taskOf = (title) => String(title ?? "").replace(/\s+#\d+$/, "").trim().toLowerCase();

export function buildSessions(payload, opts = {}) {
  const rows = (payload?.sessions ?? []).filter((s) => s && s.id);
  const latest = Math.max(0, ...rows.map((s) => s.last ?? s.started ?? 0));
  const hasCost = rows.some((s) => s.cost != null);
  // recorded connections (the /links payload), when the page has read it: lenses, descriptors and the card's evidence
  const L = opts.links ? buildLinks(opts.links, rows) : null;
  const grp = (list) => list.map(([id, name, ask], i) => { const [color, night] = id === "none" || id === "unread" ? GREY : hue(i); return { id, name, color, night, ask }; });
  const lineageOf = (t) => { const kin = L.by(t.id, "spawned_by"); return kin.some((e) => e.to === t.id) ? "spawned" : kin.some((e) => e.from === t.id) ? "child" : t.row.source === "subagent" ? "orphan" : "top"; };
  const troubleOf = (t) => { if (!(t.row.toolCalls > 0)) return "none"; const d = descriptors(L, t.id); return d?.blocks ? "blocked" : d?.retries ? "retried" : d?.flagged ? "flagged" : "clean"; };
  const wk = (s) => { const w = weekOf(s.started); return [String(w), "Week of " + new Date(w * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), -w]; };
  // descriptors from the connection pass; a session it did not read has none (unknown, never zero)
  const descM = (id) => { const d = L && descriptors(L, String(id)); return d ? { flagged: d.flagged, blocks: d.blocks, retries: d.retries } : {}; };
  const spec = {
    id: "sessions", title: "Sessions", noun: ["session", "sessions"],
    dims: {
      source: { name: "Source", legend: "where it ran", of: (s) => [s.source || "unknown", pretty(s.source || "unknown")], ask: () => "sessions started here" },
      model: { name: "Model", legend: "which model", of: (s) => [s.model || "unset", s.model || "No model"] },
      week: { name: "Week", legend: "when it started", of: wk, order: (id) => -Number(id), lens: false },
    },
    orders: [{ id: "source", name: "Source → model → week", rings: ["source", "model", "week"] }, { id: "model", name: "Model → source → week", rings: ["model", "source", "week"] },
      { id: "week", name: "Week → source → model", rings: ["week", "source", "model"] }],
    lenses: () => [
      { id: "time", name: "Time", legend: "long ago ↔ just now", groups: [...TIME_BANDS].reverse(), of: (t) => timeBand(t.ts, latest) },
      { id: "size", name: "Size", legend: "few ↔ many messages", key: "messages", bands: ["Tiny", "Short", "Medium", "Long", "Huge"], stops: RAMP.ember, color: true },
      { id: "tokens", name: "Tokens", legend: "light ↔ heavy", key: "tokens", bands: ["Light", "Modest", "Medium", "Heavy", "Heaviest"], stops: RAMP.frost, color: true },
      ...(L ? [
        { id: "lineage", name: "Lineage", legend: "who spawned whom, as recorded", of: lineageOf,
          groups: grp([["spawned", "Spawned others", "has recorded child sessions"], ["child", "Spawned by another", "has a recorded parent"], ["orphan", "Subagent, parent not recorded", "a subagent with no parent id in the store"], ["top", "Top-level", "not a subagent"]]) },
        { id: "trouble", name: "Trouble", legend: `flagged = a structured result reads as an error, not a verdict (${L.coverage.classifiable ?? "?"} of ${L.coverage.results ?? "?"} results are structured; the rest are not read)`, of: troubleOf,
          groups: grp([["blocked", "Refused by a guard", "a result began BLOCKED"], ["retried", "Repeated a flagged call", "same tool, same arguments, after a flagged result"], ["flagged", "Had flagged results", "a result read as an error"], ["clean", "No flagged result", "no structured result read as an error"], ["none", "No tool calls", "nothing to read"]]) },
      ] : []),
      ...(hasCost ? [{ id: "cost", name: "Cost", legend: "cheap ↔ costly", key: "cost", bands: ["Cheapest", "Cheap", "Medium", "Costly", "Costliest"], stops: RAMP.coin, color: true, none: "No cost recorded" }] : []),
    ],
    radius: (t) => t.ts || null,
    activity: (t) => { const age = latest - (t.row.last || t.ts || 0); return age < 3600 ? 1 - age / 3600 : 0; },
    item: (s) => ({ id: String(s.id), name: s.title || `Untitled ${String(s.id).slice(-6)}`, sub: `${s.messages ?? 0} messages`, ts: s.started ?? 0, born: s.started ?? 0,
      m: { messages: s.messages ?? 0, tokens: (s.tokensIn ?? 0) + (s.tokensOut ?? 0), cost: s.cost ?? null, ...descM(s.id) }, pinned: !!s.pinned }),
  };
  const built = assemble(spec, rows, opts);
  const byId = new Map(built.items.map((t) => [t.id, t]));
  // the same task run again: sessions that share a title (a trailing " #2" is the same task queued again)
  const runs = new Map();
  for (const s of rows) { const k = taskOf(s.title); if (k) runs.set(k, [...(runs.get(k) ?? []), String(s.id)]); }
  const sameAs = (s) => { const r = runs.get(taskOf(s.title)); return r && r.length > 1 ? r : null; };
  const sectionsFor = (t) => {
    const out = [], on = (id) => byId.has(id), pick = (id) => (on(id) ? id : null), d = descriptors(L, t.id), cov = L.coverage;
    const lin = lineage(L, t.id);
    const rows2 = [];
    for (const path of lin.up.slice(0, 2)) for (const s of path) rows2.push({ text: s.text, sub: s.evidence, pick: pick(s.to) });
    for (const k of lin.down.slice(0, 8)) rows2.push({ text: `${k.name} was spawned by this session`, sub: k.edge.evidence, pick: pick(k.id) });
    if (lin.down.length > 8) rows2.push({ text: `+${lin.down.length - 8} more spawned sessions` });
    if (!rows2.length && s_isSub(t)) rows2.push({ text: "Parent not recorded: this subagent session has no parent id in the store", tag: "Not recorded" });
    if (rows2.length) out.push({ id: "lineage", title: "Lineage", tag: "Recorded", note: `${TIER_NOTE.Recorded}. Only ${cov.children ?? 0} spawn links are recorded in this window; a missing parent is not recorded, never "root"`, rows: rows2 });
    const fr = friction(L, t.id);
    if (d && d.flagged) out.push({ id: "friction", title: "Friction", tag: fr.some((a) => a.repeat) ? "Recorded · Order" : "Recorded",
      note: `${d.flagged} of ${d.results} results read as errors (flagged, not a verdict; only structured results are read)${d.blocks ? ` · ${d.blocks} refused by a guard` : ""}`,
      rows: fr.slice(0, 8).map((a) => ({ text: a.rule ? `${a.name} was refused by: ${a.rule.label}` : `${a.name} ${a.state === "error" ? "returned an error" : ""}`.trim() + (a.repeat ? ", a repeat of an earlier flagged call" : ""), sub: a.rule?.evidence ?? a.repeat?.evidence })) });
    const sk = skillsOf(L, t.id);
    if (sk.length) out.push({ id: "skills", title: "Skills loaded", tag: "Recorded", note: "a load, not proof the skill was used or helped",
      rows: sk.slice(0, 8).map((k) => ({ text: `${k.name}${k.n > 1 ? ` ×${k.n}` : ""}${k.state === "redacted" ? " (opaque in this data)" : k.hub ? " (loaded by most sessions)" : ""}`, sub: k.evidence })) });
    const sim = similar(L, t, built.items);
    if (sim.length) out.push({ id: "similar", title: "Similar", tag: "Hypothesis", note: "resemblance on stated reasons, not a cause", rows: sim.map((x) => ({ text: x.name, sub: x.why, pick: x.id })) });
    return out;
  };
  const s_isSub = (t) => t.row.source === "subagent";
  return {
    ...built, total: payload?.total ?? rows.length, truncated: !!payload?.truncated, links: L, explain: L ? (a, b) => explain(L, a, b) : null,
    // arcs: the recorded parent and children that are dots on this map (direct, one type)
    related: (id) => (L ? L.by(id, "spawned_by").map((e) => (e.from === id ? e.to : e.from)).filter((x) => byId.has(x)) : []),
    pins: [{ id: "tools", label: "Used tools", test: (t) => (t.row.toolCalls ?? 0) > 0 }, { id: "children", label: "Delegated", test: (t) => !!t.row.parent },
      ...(L ? [{ id: "blocked", label: "Refused by a guard", test: (t) => (descriptors(L, t.id)?.blocks ?? 0) > 0 }, { id: "retried", label: "Repeated a flagged call", test: (t) => (descriptors(L, t.id)?.retries ?? 0) > 0 }] : [])],
    card: (t) => { const s = t.row, same = sameAs(s); return {
      kicker: [pretty(s.source), s.model].filter(Boolean).join(" · "), title: t.name,
      meta: [same ? `this task ran ${same.length} times (sessions with this title)` : null, `started ${fmtTime(s.started)}`, s.ended ? `ended ${fmtTime(s.ended)}` : "no end recorded", `${s.messages ?? 0} messages · ${s.toolCalls ?? 0} tool calls`,
        `${fmtN((s.tokensIn ?? 0))} tokens in · ${fmtN(s.tokensOut ?? 0)} out`, s.cost != null ? `cost $${Number(s.cost).toFixed(s.cost < 1 ? 3 : 2)}` : null, s.parent ? "spawned by another session" : null].filter(Boolean),
      chips: s.tools ?? [], chipsLabel: "Top tools", sections: L ? sectionsFor(t) : [],
      actions: [{ id: "open", label: "Open session", session: s.id }, { id: "trace", label: "Show its trace", trace: s.id },
        ...(same ? [{ id: "same", label: `Show all ${same.length} runs`, same }] : [])],
    }; },
  };
}
