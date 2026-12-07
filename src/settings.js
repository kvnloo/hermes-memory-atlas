// What onboarding decides, and how each choice reaches the backend query and the map.
// Stored with ctx.storage under one key; `normalize` keeps old or damaged values loadable.
export const DATASETS = [
  { id: "skills", name: "Skills & memories", blurb: "What the agent has learned: every skill and memory, filed by purpose." },
  { id: "sessions", name: "Sessions", blurb: "Every stored conversation: where it ran, which model, how big." },
  { id: "tools", name: "Tool calls", blurb: "Each tool the agent used: how often, how recently, how often it failed." },
  { id: "traces", name: "Event traces", blurb: "Recent sessions step by step: ask, tool call, result." },
];
// Ring orders and lenses a data set offers before its data has loaded (the adapters own the real lists).
export const ARRANGE = {
  skills: { rings: [["purpose", "Purpose → family → origin"], ["origin", "Origin → purpose → family"]],
    lenses: [["path", "Rings"], ["purpose", "Purposes"], ["origin", "Origin"], ["declared", "Declared vs loaded"], ["time", "Time"], ["use", "Use"]] },
  sessions: { rings: [["source", "Source → model → week"], ["model", "Model → source → week"], ["week", "Week → source → model"]],
    lenses: [["path", "Rings"], ["source", "Source"], ["model", "Model"], ["lineage", "Lineage"], ["trouble", "Trouble"], ["time", "Time"], ["size", "Size"], ["tokens", "Tokens"], ["cost", "Cost"]] },
  tools: { rings: [["toolset", "Toolset → use → failures"], ["use", "Use → toolset → failures"], ["health", "Failures → toolset → use"]],
    lenses: [["path", "Rings"], ["toolset", "Toolset"], ["use", "Use"], ["health", "Failures"], ["recency", "Recency"], ["reach", "Reach"]] },
  traces: { rings: [["session", "Session → turn → kind"], ["kind", "Kind → session → turn"]],
    lenses: [["path", "Rings"], ["session", "Session"], ["kind", "Kind"], ["outcome", "Outcome"]] },
};
// The lens choices that make sense under a ring order: the ring-1 dimension is "Rings" itself.
export const lensOptions = (id, rings) => ARRANGE[id].lenses.filter(([l]) => l !== rings);
export const WINDOWS = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All time"]];
export const REFRESH = [["0", "Off"], ["10", "10 s"], ["20", "20 s"], ["60", "1 min"]];
export const DEFAULTS = Object.freeze({
  version: 1, onboarded: false,
  datasets: { skills: true, sessions: true, tools: true, traces: true },
  arrange: { skills: { rings: "purpose", lens: "path" }, sessions: { rings: "source", lens: "path" }, tools: { rings: "toolset", lens: "path" }, traces: { rings: "session", lens: "path" } },
  window: "30", include: { subagent: false, cron: false, hidden: false },
  previews: false, pulse: true, refresh: "20", theme: "app", density: "comfortable",
});
const oneOf = (v, list, d) => (list.includes(v) ? v : d);

export function normalize(raw) {
  const s = raw && typeof raw === "object" ? raw : {}, D = DEFAULTS, out = { version: 1, onboarded: !!s.onboarded };
  out.datasets = Object.fromEntries(DATASETS.map(({ id }) => [id, !!(s.datasets?.[id] ?? D.datasets[id])]));
  if (!Object.values(out.datasets).some(Boolean)) out.datasets.skills = true; // never an empty app
  out.arrange = Object.fromEntries(DATASETS.map(({ id }) => [id, {
    rings: oneOf(s.arrange?.[id]?.rings, ARRANGE[id].rings.map((r) => r[0]), D.arrange[id].rings),
    lens: oneOf(s.arrange?.[id]?.lens, ARRANGE[id].lenses.map((r) => r[0]), D.arrange[id].lens) }]));
  out.window = oneOf(String(s.window ?? ""), WINDOWS.map((w) => w[0]), D.window);
  out.include = { subagent: !!s.include?.subagent, cron: !!s.include?.cron, hidden: !!s.include?.hidden };
  // true: every event's text. "results": only what a tool returned (never what a person wrote); set by the tour
  // and by a saved setting, the setup switch is all or nothing.
  // "failures": only the tool results that read as failed (the error lines, nothing else).
  out.previews = s.previews === "results" || s.previews === "failures" ? s.previews : !!s.previews;
  out.pulse = s.pulse == null ? D.pulse : !!s.pulse;
  out.refresh = oneOf(String(s.refresh ?? ""), REFRESH.map((r) => r[0]), D.refresh);
  out.theme = oneOf(s.theme, ["app", "dark", "light"], D.theme);
  out.density = oneOf(s.density, ["comfortable", "compact"], D.density);
  return out;
}

export const shownDatasets = (s) => DATASETS.filter((d) => s.datasets[d.id]);
// Under a ring order, a lens that equals ring 1 is the rings themselves.
export const lensFor = (s, id) => { const a = s.arrange[id]; return a.lens === a.rings ? "path" : a.lens; };
export const modeOf = (s, appMode) => (s.theme === "app" ? (appMode === "light" ? "light" : "dark") : s.theme);
export const refreshMs = (s) => Number(s.refresh) * 1000;
// Layout the renderer gets: compact packs more rows per wedge on a smaller ring.
export const layoutOf = (s) => (s.density === "compact" ? { rows: 9, spacing: 12, minR: 200 } : { rows: 6, spacing: 15, minR: 240 });

// The backend path for a data set under these settings (the only thing settings change on the wire).
export function pathFor(id, s, extra = {}) {
  if (id === "skills") return "/graph";
  if (id === "links") { const l = new URLSearchParams(); l.set("days", s.window === "all" ? "0" : s.window); const i = Object.entries(s.include).filter(([, v]) => v).map(([k]) => k); if (i.length) l.set("include", i.join(",")); return `/links?${l}`; }
  const q = new URLSearchParams();
  q.set("days", s.window === "all" ? "0" : s.window);
  const inc = Object.entries(s.include).filter(([, v]) => v).map(([k]) => k);
  if (inc.length) q.set("include", inc.join(","));
  if (id !== "sessions" && s.previews === true) q.set("previews", "1");
  if (id === "traces" && (s.previews === "results" || s.previews === "failures")) q.set("previews", s.previews);
  if (id === "sessions") q.set("limit", "5000");
  if (id === "traces" && extra.session) q.set("session", extra.session);
  return `/${id}?${q}`;
}
