// What the page draws, with no DOM in it: settings + a backend payload -> a radial-atlas adapter, its items, the
// organisation for a lens, and what is lit. The page and the tests share these functions.
import { measure, organise, leafOrder, validateAdapter, validateItems } from "atlas-engine/core/adapter";
import { buildSkills } from "./datasets/skills.js";
import { buildSessions } from "./datasets/sessions.js";
import { buildTools } from "./datasets/tools.js";
import { buildTraces } from "./datasets/traces.js";
import { lensFor } from "./settings.js";

export const BUILD = { skills: buildSkills, sessions: buildSessions, tools: buildTools, traces: buildTraces };

// One data set under the user's settings: the ring order comes from onboarding.
// extras: { links } the /links payload, when it has been read (recorded connections, descriptors, evidence)
export function buildView(id, payload, settings, extras = {}) {
  const built = BUILD[id](payload, { rings: settings.arrange[id].rings, links: extras.links ?? null });
  measure(built.items, built.adapter); // percentiles for metric lenses (item.p)
  built.byId = new Map(built.items.map((t) => [t.id, t]));
  built.leafOrder = leafOrder(built.adapter);
  return built;
}
export const check = (built) => [...validateAdapter(built.adapter), ...validateItems(built.items, built.adapter)];

// The lens the map opens with (from settings), or `want` when the user picked one that this data offers.
export function lensIdFor(built, settings, id, want) {
  const ok = (l) => built.adapter.lenses.some((L) => L.id === l);
  if (want && ok(want)) return want;
  const l = lensFor(settings, id);
  return ok(l) ? l : "path";
}
export const orgFor = (built, lensId) => organise(built.adapter, lensId, built.items);
// The Sort pill: every lens, named; "path" wears the ring-1 name.
export const sorts = (built) => built.adapter.lenses.map((L) => ({ id: L.id, name: L.name, legend: L.legend ?? "" }));

// Ring-1 groups of an organisation that hold items, with counts (the legend and the map filter).
export function legend(built, org) {
  const n = new Map();
  for (const t of built.items) { const g = org.of(t); n.set(g, (n.get(g) ?? 0) + 1); }
  return org.groups.filter((G) => n.get(G.id)).map((G) => ({ id: G.id, name: G.name, color: G.color, night: G.night, ask: G.ask, n: n.get(G.id) }));
}

// Items first seen after `seen` (unix seconds): "since you last looked".
export const sinceOf = (built, seen) => (seen ? built.items.filter((t) => (t.born || 0) > seen).map((t) => t.id) : []);

// Replay order: the order things came to be (skills learned, sessions started, events happened).
export const replayOrder = (built) => [...built.items].sort((a, b) => (a.born || 0) - (b.born || 0) || (a.seq ?? 0) - (b.seq ?? 0) || String(a.id).localeCompare(String(b.id)));

// What stays lit: the picked groups, pins, "since" and the replay position all narrow it. null = everything.
export function litFor(built, org, { groups, pins, since, replay, only } = {}) {
  let ids = null;
  const keep = (test) => { ids = (ids ?? built.items).filter(test); };
  if (groups?.size) keep((t) => groups.has(org.of(t)));
  for (const p of built.pins ?? []) if (pins?.has(p.id)) keep(p.test);
  if (since) { const s = new Set(since); keep((t) => s.has(t.id)); }
  if (replay) { const s = new Set(replay); keep((t) => s.has(t.id)); }
  if (only) { const s = new Set(only); keep((t) => s.has(t.id)); } // traces: the session being read; the others dim
  return ids ? ids.map((t) => t.id) : null;
}

// Live pulse: items whose time or numbers changed between two loads of the same data set.
export const signature = (built) => new Map(built.items.map((t) => [t.id, `${t.ts}|${t.sub}`]));
export function changed(was, built) {
  if (!was) return [];
  return built.items.filter((t) => was.get(t.id) !== `${t.ts}|${t.sub}`).sort((a, b) => (b.ts || 0) - (a.ts || 0));
}

// A trace timeline's rows. Three or more results in a row that failed the same way (same outcome, same text by its
// digest) fold into one group with their calls, so a run of twenty identical errors is one row that says x20 and
// opens to show each. A user turn or a reply between two results ends the run.
export const failed = (e) => e.out === "error" || e.out === "refused";
export function timelineRows(items, min = 3) {
  const key = (t) => (t.row.kind === "result" && failed(t.row) ? `${t.row.out}|${t.row.sig ?? t.row.chars}` : null);
  const callAt = new Map(); items.forEach((t, i) => { if (t.row.kind === "call" && t.row.call) callAt.set(t.row.call, i); });
  const res = items.map((_, i) => i).filter((i) => items[i].row.kind === "result"), groupOf = new Map();
  const talk = (a, b) => { for (let i = a + 1; i < b; i++) if (items[i].row.kind === "user" || items[i].row.kind === "assistant") return true; return false; };
  for (let a = 0; a < res.length;) {
    const k = key(items[res[a]]); let b = a + 1;
    if (k) while (b < res.length && key(items[res[b]]) === k && !talk(res[b - 1], res[b])) b++;
    if (k && b - a >= min) {
      const g = { id: items[res[a]].id, out: items[res[a]].row.out, n: b - a, members: [], results: [] };
      for (let j = a; j < b; j++) { const c = callAt.get(items[res[j]].row.call); if (c != null && !groupOf.has(c)) groupOf.set(c, g); groupOf.set(res[j], g); g.results.push(res[j]); }
    }
    a = b;
  }
  const rows = [], seen = new Set();
  items.forEach((t, i) => {
    const g = groupOf.get(i);
    if (!g) { rows.push({ t, i }); return; }
    g.members.push({ t, i });
    if (!seen.has(g)) { seen.add(g); rows.push({ group: g }); }
  });
  for (const g of seen) {
    const n = new Map(); for (const i of g.results) n.set(items[i].name, (n.get(items[i].name) ?? 0) + 1);
    g.names = [...n.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([name]) => name);
    g.first = g.members[0].i; g.last = g.members[g.members.length - 1].i;
  }
  return rows;
}

// Top tools of one session, from its trace events.
export function topTools(events, k = 6) {
  const n = new Map();
  for (const e of events ?? []) if (e.kind === "call" && e.name) n.set(e.name, (n.get(e.name) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k).map(([name, c]) => `${name} ×${c}`);
}
