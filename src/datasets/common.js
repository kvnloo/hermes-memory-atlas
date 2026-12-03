// Shared shape of a data set: named dimensions (each files an item under [id, name, rank]) that the user can
// order into the three rings, plus lenses. `assemble` turns that into a radial-atlas adapter + items, so the
// same data draws differently when the onboarding picks another ring order.
import { hue, GREY } from "../palette.js";

export const pretty = (s) => String(s || "").replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
export const fmtDate = (t) => (t ? new Date(t * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "unknown");
export const fmtTime = (t) => (t ? new Date(t * 1000).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "unknown");
export const fmtN = (n) => (n == null ? "–" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n));
export const weekOf = (t) => { const d = new Date((t || 0) * 1000); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.getTime() / 1000; };

// Distinct values of a dimension, most items first, each with a hue (a fixed one from `fixed`, else by place).
export function groupsOf(rows, dim, fixed = {}) {
  const n = new Map(), names = new Map();
  for (const r of rows) { const [id, name] = dim.of(r); n.set(String(id), (n.get(String(id)) ?? 0) + 1); names.set(String(id), name); }
  const ids = [...n.keys()].sort((a, b) => (dim.order ? dim.order(a) - dim.order(b) : 0) || n.get(b) - n.get(a) || String(a).localeCompare(String(b)));
  return ids.map((id, i) => { const f = fixed[id], [color, night] = f?.hue ?? (id === "unset" || id === "unknown" || id === "other" ? GREY : hue(i)); return { id, name: String(names.get(id) || id), color, night, ask: f?.ask ?? dim.ask?.(id) ?? `${n.get(id)} here` }; });
}

// spec: { id, title, noun, dims: {id: {name, legend, of(row) -> [id, name, rank?], fixed?, order?, lens?}}, orders: [{id, name, rings: [d1, d2, d3]}],
//         lenses(rows) -> extra lenses, radius(item), activity(item), item(row) -> {id, name, sub, m, ts, ...} }
// -> { adapter (a radial-atlas adapter), items, order, orders }
export function assemble(spec, rows, opts = {}) {
  const order = spec.orders.find((o) => o.id === opts.rings) ?? spec.orders[0];
  const [d1, d2, d3] = order.rings.map((id) => ({ id, ...spec.dims[id] }));
  const groups = groupsOf(rows, d1, d1.fixed);
  const items = rows.map((r) => ({ ...spec.item(r), path: [d1.of(r), d2.of(r), d3.of(r)].map(([id, name, rank]) => [String(id), String(name || id), rank ?? 0]), row: r }));
  // every other dimension is a lens that regroups the same dots; the data set's own lenses follow
  const dimLenses = Object.entries(spec.dims).filter(([id, d]) => id !== d1.id && d.lens !== false).map(([id, d]) => {
    const g = groupsOf(rows, d, d.fixed);
    return { id, name: d.name, legend: d.legend, groups: g.length ? g : [{ id: "none", name: "None", color: GREY[0], night: GREY[1] }], of: (t) => String(d.of(t.row)[0]) };
  });
  const lenses = [{ id: "path", name: d1.name, legend: d1.legend }, ...dimLenses, ...(spec.lenses?.(rows) ?? [])];
  const adapter = {
    id: spec.id, title: spec.title, noun: spec.noun, caps: true, media: false, api: null, embedMissing: false,
    levels: [d1.name, d2.name, d3.name, spec.noun[0]],
    groups: groups.length ? groups : [{ id: "none", name: "Nothing yet", color: GREY[0], night: GREY[1], ask: "no data in this window" }],
    lenses, radius: spec.radius, activity: spec.activity, count: spec.count, // count(items) -> the count line, when one noun will not do
  };
  return { adapter, items, order, orders: spec.orders };
}

export const lensChoices = (built) => built.adapter.lenses.map((L) => ({ id: L.id, name: L.name, legend: L.legend ?? "" }));
