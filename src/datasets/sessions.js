// Sessions: every stored session in the window, from the plugin backend's /sessions (metadata only).
import { RAMP, TIME_BANDS, timeBand } from "../palette.js";
import { assemble, pretty, fmtTime, fmtN, weekOf } from "./common.js";

const taskOf = (title) => String(title ?? "").replace(/\s+#\d+$/, "").trim().toLowerCase();

export function buildSessions(payload, opts = {}) {
  const rows = (payload?.sessions ?? []).filter((s) => s && s.id);
  const latest = Math.max(0, ...rows.map((s) => s.last ?? s.started ?? 0));
  const hasCost = rows.some((s) => s.cost != null);
  const wk = (s) => { const w = weekOf(s.started); return [String(w), "Week of " + new Date(w * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), -w]; };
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
      ...(hasCost ? [{ id: "cost", name: "Cost", legend: "cheap ↔ costly", key: "cost", bands: ["Cheapest", "Cheap", "Medium", "Costly", "Costliest"], stops: RAMP.coin, color: true, none: "No cost recorded" }] : []),
    ],
    radius: (t) => t.ts || null,
    activity: (t) => { const age = latest - (t.row.last || t.ts || 0); return age < 3600 ? 1 - age / 3600 : 0; },
    item: (s) => ({ id: String(s.id), name: s.title || `Untitled ${String(s.id).slice(-6)}`, sub: `${s.messages ?? 0} messages`, ts: s.started ?? 0, born: s.started ?? 0,
      m: { messages: s.messages ?? 0, tokens: (s.tokensIn ?? 0) + (s.tokensOut ?? 0), cost: s.cost ?? null }, pinned: !!s.pinned }),
  };
  const built = assemble(spec, rows, opts);
  // the same task run again: sessions that share a title (a trailing " #2" is the same task queued again)
  const runs = new Map();
  for (const s of rows) { const k = taskOf(s.title); if (k) runs.set(k, [...(runs.get(k) ?? []), String(s.id)]); }
  const sameAs = (s) => { const r = runs.get(taskOf(s.title)); return r && r.length > 1 ? r : null; };
  return {
    ...built, total: payload?.total ?? rows.length, truncated: !!payload?.truncated, related: () => [],
    pins: [{ id: "tools", label: "Used tools", test: (t) => (t.row.toolCalls ?? 0) > 0 }, { id: "children", label: "Delegated", test: (t) => !!t.row.parent }],
    card: (t) => { const s = t.row, same = sameAs(s); return {
      kicker: [pretty(s.source), s.model].filter(Boolean).join(" · "), title: t.name,
      meta: [same ? `this task ran ${same.length} times (sessions with this title)` : null, `started ${fmtTime(s.started)}`, s.ended ? `ended ${fmtTime(s.ended)}` : "no end recorded", `${s.messages ?? 0} messages · ${s.toolCalls ?? 0} tool calls`,
        `${fmtN((s.tokensIn ?? 0))} tokens in · ${fmtN(s.tokensOut ?? 0)} out`, s.cost != null ? `cost $${Number(s.cost).toFixed(s.cost < 1 ? 3 : 2)}` : null, s.parent ? "spawned by another session" : null].filter(Boolean),
      chips: s.tools ?? [], chipsLabel: "Top tools",
      actions: [{ id: "open", label: "Open session", session: s.id }, { id: "trace", label: "Show its trace", trace: s.id },
        ...(same ? [{ id: "same", label: `Show all ${same.length} runs`, same }] : [])],
    }; },
  };
}
