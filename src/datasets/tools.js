// Tool calls: one dot per tool, aggregated by the backend's /tools from the newest sessions in the window.
// Outcomes (ok / error / refused) are inferred from the stored result text, and the card says so.
import { RAMP, TIME_BANDS, timeBand, band } from "../palette.js";
import { assemble, pretty, fmtTime } from "./common.js";

const USE = [["rare", "Rare", 5], ["some", "Some", 25], ["often", "Often", 100], ["heavy", "Heavy", Infinity]];
const HEALTH = { clean: band("clean", "Clean", "#4fd69a", "#1f8a5b", "no failed results"), flaky: band("flaky", "Some failures", "#ffbf4d", "#c27c0e", "under 10% failed"),
  failing: band("failing", "Failing", "#ff6b5f", "#d6453d", "10% or more failed"), unknown: band("unknown", "No results seen", "#8f8a80", "#8a857a", "calls without a stored result") };
const HEALTH_ORDER = ["clean", "flaky", "failing", "unknown"];
const useOf = (t) => USE.findIndex((u) => (t.calls ?? 0) < u[2]);
const healthOf = (t) => (t.failRate == null ? "unknown" : t.failRate === 0 ? "clean" : t.failRate < 0.1 ? "flaky" : "failing");

export function buildTools(payload, opts = {}) {
  const rows = (payload?.tools ?? []).filter((t) => t && t.name);
  const latest = Math.max(0, ...rows.map((t) => t.last ?? 0));
  const spec = {
    id: "tools", title: "Tool calls", noun: ["tool", "tools"],
    dims: {
      toolset: { name: "Toolset", legend: "which toolset", of: (t) => [t.toolset || "other", pretty(t.toolset || "other")] },
      use: { name: "Use", legend: "rare ↔ heavy", of: (t) => { const i = useOf(t); return [USE[i][0], USE[i][1], i]; }, order: (id) => USE.findIndex((u) => u[0] === id),
        fixed: Object.fromEntries(USE.map(([id, name], i) => [id, { hue: [`rgb(${RAMP.ember[i + 1].map((c) => Math.round(c * 0.72))})`, `rgb(${RAMP.ember[i + 1]})`], ask: name.toLowerCase() }])) },
      health: { name: "Failures", legend: "clean ↔ failing", of: (t) => { const h = healthOf(t); return [h, HEALTH[h].name, HEALTH_ORDER.indexOf(h)]; }, order: (id) => HEALTH_ORDER.indexOf(id),
        fixed: Object.fromEntries(HEALTH_ORDER.map((h) => [h, { hue: [HEALTH[h].color, HEALTH[h].night], ask: HEALTH[h].ask }])) },
    },
    orders: [{ id: "toolset", name: "Toolset → use → failures", rings: ["toolset", "use", "health"] }, { id: "use", name: "Use → toolset → failures", rings: ["use", "toolset", "health"] },
      { id: "health", name: "Failures → toolset → use", rings: ["health", "toolset", "use"] }],
    lenses: () => [
      { id: "recency", name: "Recency", legend: "long ago ↔ just now", groups: [...TIME_BANDS].reverse(), of: (t) => timeBand(t.ts, latest) },
      { id: "reach", name: "Reach", legend: "one session ↔ many", key: "sessions", bands: ["Narrow", "Few", "Several", "Many", "Everywhere"], stops: RAMP.frost, color: true },
    ],
    radius: (t) => t.m.calls,
    activity: (t) => { const age = latest - (t.ts || 0); return age < 3600 ? 1 - age / 3600 : 0; },
    item: (t) => ({ id: "tool:" + t.name, name: t.name, sub: `${t.calls} calls`, ts: t.last ?? 0, born: t.first ?? t.last ?? 0, m: { calls: t.calls, sessions: t.sessions, fail: t.failRate } }),
  };
  const built = assemble(spec, rows, opts);
  return {
    ...built, related: () => [], scanned: payload?.sessionsScanned ?? 0, truncated: !!payload?.truncated,
    pins: [{ id: "failing", label: "Has failures", test: (t) => (t.row.errors ?? 0) + (t.row.refused ?? 0) > 0 }],
    card: (t) => { const r = t.row; return {
      kicker: pretty(r.toolset || "other"), title: t.name,
      meta: [`${r.calls} calls in ${r.sessions} sessions`, r.results ? `${r.errors} errors · ${r.refused} refused of ${r.results} results (${Math.round((r.failRate ?? 0) * 100)}%)` : "no stored results", `last used ${fmtTime(r.last)}`],
      note: "Outcomes are inferred from the stored result text.",
      rows: (r.recent ?? []).map((c) => ({ title: c.title || "Untitled session", sub: [fmtTime(c.t), c.outcome, c.args?.text ?? (c.args?.keys?.length ? `args: ${c.args.keys.join(", ")}` : null)].filter(Boolean).join(" · "), trace: c.session, tone: c.outcome })),
      rowsLabel: "Recent calls",
    }; },
  };
}
