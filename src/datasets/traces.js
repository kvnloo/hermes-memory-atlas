// Event traces: the stored messages of the newest sessions (or one chosen session) in order:
// user turn -> assistant -> tool call -> result. Only what the session store has: no timings inside a tool, no
// spans; a call and its result are paired by the stored tool_call_id.
import { band } from "../palette.js";
import { assemble, fmtTime } from "./common.js";

const KINDS = { user: band("user", "User turns", "#6ea8ff", "#2f6fd6", "what was asked"), assistant: band("assistant", "Replies", "#b59cff", "#6d4bc4", "what the model said"),
  call: band("call", "Tool calls", "#ffbf4d", "#c27c0e", "tools the model reached for"), result: band("result", "Results", "#4fd69a", "#1f8a5b", "what came back") };
const KIND_ORDER = ["user", "assistant", "call", "result"];
const OUT = { ok: band("ok", "Worked", "#4fd69a", "#1f8a5b", "result looks fine"), error: band("error", "Errors", "#ff6b5f", "#d6453d", "result looks like an error"),
  refused: band("refused", "Refused", "#ffbf4d", "#c27c0e", "blocked or denied") };
const OUT_ORDER = ["ok", "error", "refused"];
// A ring name the map can draw whole: a long session title is cut with an ellipsis (the card keeps the full title).
export const short = (s, n = 28) => { const c = [...String(s ?? "").replace(/\s+/g, " ").trim()]; return c.length <= n ? c.join("") : c.slice(0, n - 1).join("").replace(/[\s…]+$/, "") + "…"; };
const label = (e) => (e.kind === "user" ? `Turn ${e.turn}` : e.kind === "assistant" ? "Reply" : e.name || e.kind);

export function buildTraces(payload, opts = {}) {
  const sessions = (payload?.sessions ?? []).filter((s) => s && s.id);
  const rows = [];
  sessions.forEach((s, si) => {
    const events = s.events ?? [];
    const outcome = new Map(events.filter((e) => e.kind === "result" && e.call).map((e) => [e.call, e.outcome]));
    events.forEach((e, i) => rows.push({ ...e, sid: s.id, si, i, stitle: s.title || `Untitled ${String(s.id).slice(-6)}`, out: e.kind === "result" ? e.outcome ?? null : e.kind === "call" ? outcome.get(e.call) ?? null : null }));
  });
  const spec = {
    id: "traces", title: "Event traces", noun: ["event", "events"],
    dims: {
      session: { name: "Session", legend: "which session", of: (e) => [e.sid, short(e.stitle), e.si], order: (id) => sessions.findIndex((s) => s.id === id) },
      turn: { name: "Turn", legend: "which user turn", of: (e) => [`${e.sid}:${e.turn}`, `Turn ${e.turn}`, e.turn], lens: false },
      kind: { name: "Kind", legend: "ask, reply, call, result", of: (e) => [e.kind, KINDS[e.kind]?.name ?? e.kind, KIND_ORDER.indexOf(e.kind)], order: (id) => KIND_ORDER.indexOf(id),
        fixed: Object.fromEntries(KIND_ORDER.map((k) => [k, { hue: [KINDS[k].color, KINDS[k].night], ask: KINDS[k].ask }])) },
    },
    orders: [{ id: "session", name: "Session → turn → kind", rings: ["session", "turn", "kind"] }, { id: "kind", name: "Kind → session → turn", rings: ["kind", "session", "turn"] }],
    lenses: () => [
      { id: "outcome", name: "Outcome", legend: "worked, error, refused", groups: OUT_ORDER.map((o) => OUT[o]), of: (t) => t.row.out, none: "Not a tool event" },
    ],
    radius: (t) => t.seq,
    item: (e) => ({ id: `${e.sid}#${e.i}`, name: label(e), sub: e.kind, ts: e.t ?? 0, born: e.t ?? 0, seq: e.i, sid: e.sid, kind: e.kind, m: { chars: e.chars ?? null } }),
  };
  const built = assemble(spec, rows, opts);
  const bySession = new Map(sessions.map((s) => [s.id, built.items.filter((t) => t.sid === s.id)]));
  return {
    ...built, sessions, bySession, truncated: !!payload?.truncated,
    related: (id) => { const t = built.items.find((x) => x.id === id); if (!t?.row.call) return []; return built.items.filter((x) => x.sid === t.sid && x.row.call === t.row.call && x.id !== id).map((x) => x.id); },
    pins: [{ id: "failed", label: "Failed", test: (t) => t.row.out === "error" || t.row.out === "refused" }],
    card: (t) => { const e = t.row; return {
      kicker: [KINDS[e.kind]?.name, `turn ${e.turn}`].join(" · "), title: t.name,
      meta: [e.stitle, e.t ? fmtTime(e.t) : null, e.chars != null ? `${e.chars} characters` : null, e.out ? `outcome: ${e.out} (inferred)` : null,
        e.args?.keys?.length ? `arguments: ${e.args.keys.join(", ")}` : null].filter(Boolean),
      body: e.preview ?? e.args?.text ?? null, bodyOff: e.preview == null && e.args?.text == null,
      actions: [{ id: "open", label: "Open session", session: e.sid }],
    }; },
  };
}
