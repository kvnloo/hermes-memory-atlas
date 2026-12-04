// Recorded connections on the engine's typed graph: edges with evidence, descriptors through the adapter contract,
// lenses, and route / say. Runs over the public-safe demo home (test/fixtures/demo-*.json, scripts/make_demo_fixtures.py):
// 341 sessions (gui and personal-email sessions dropped), 9 parent links among 122 subagent sessions, skill_view calls with redacted names, BLOCKED guard results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildLinks, explain, lineage, friction, skillsOf, similar, descriptors, KINDS, PROJECTIONS } from "../src/links.js";
import { chains } from "atlas-engine/core/graph";
import { buildView, check, orgFor, sorts, legend, litFor } from "../src/model.js";
import { normalize } from "../src/settings.js";

const fx = (name) => JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), "utf8"));
const LINKS = fx("demo-links"), SESSIONS = fx("demo-sessions"), SEED_LINKS = fx("links"), GRAPH = fx("graph");
const D = normalize({});
const L = buildLinks(LINKS, SESSIONS.sessions);
const sessions = () => buildView("sessions", SESSIONS, D, { links: LINKS });
const count = (type) => LINKS.edges.filter((e) => e.type === type).length;

test("every edge is evidenced and tiered, and the demo counts are the recorded ones", () => {
  assert.ok(LINKS.edges.length > 400);
  for (const e of LINKS.edges) { assert.ok(e.evidence && e.src, `${e.type} has evidence`); assert.ok(["Recorded", "Declared", "Order"].includes(e.tier)); assert.ok(KINDS[e.type], `${e.type} is a known kind`); }
  assert.equal(count("spawned_by"), 9);
  assert.equal(new Set(LINKS.edges.filter((e) => e.type === "spawned_by").map((e) => e.to)).size, 8);
  assert.equal(LINKS.edges.filter((e) => e.type === "loaded").reduce((n, e) => n + e.n, 0), LINKS.coverage.skill_calls);
  assert.equal(LINKS.coverage.skill_calls, 991);
  assert.equal(count("declares"), 56);
  assert.equal(LINKS.coverage.missing_targets, 9);
  assert.equal(count("refused_by"), LINKS.coverage.blocked);
  // 89 parse as whole JSON; 41 more are not valid JSON but state BLOCKED outright at their head, and are read from it
  assert.equal(LINKS.coverage.blocked, 130);
  // order, declared and recorded stay apart; similarity and tool succession are never edges
  assert.ok(LINKS.edges.filter((e) => e.type === "retries").every((e) => e.tier === "Order"));
  assert.ok(LINKS.edges.filter((e) => e.type === "declares").every((e) => e.tier === "Declared"));
  assert.ok(!LINKS.edges.some((e) => /similar|followed|co_?load|cluster/i.test(e.type)));
});

test("every projection builds with no unknown ends, and leaves hub and opaque skills out of routes", () => {
  for (const name of Object.keys(PROJECTIONS)) assert.deepEqual(L.G[name].errors, [], name);
  assert.deepEqual(L.full.errors, []);
  assert.ok(L.hub("skill:hermes-agent") && L.hub("skill:custom-skill"), "the 116-session skill and the redacted bucket are not routes");
  assert.ok(!L.G.knowhow.edges.some((e) => e.type === "loaded" && L.hub(e.to)));
});

test("lineage: chains climb spawned_by only, with the parent id as evidence", () => {
  const e = LINKS.edges.find((x) => x.type === "spawned_by");
  const up = lineage(L, e.from).up;
  assert.equal(up.length, 1);
  assert.equal(up[0][0].to, e.to);
  assert.match(up[0][0].text, /was spawned by/);
  assert.match(up[0][0].evidence, /parent_session_id/);
  assert.deepEqual(lineage(L, e.to).up, [], "a parent with no recorded parent has no chain: not recorded, never root");
  assert.ok(lineage(L, e.to).down.some((k) => k.id === e.from));
});

test("route + say: a recorded path reads in the edge's own words with its evidence, and a missing one says so", () => {
  const e = LINKS.edges.find((x) => x.type === "spawned_by");
  const r = explain(L, e.from, e.to);
  assert.ok(r.found && r.projection === "Lineage");
  assert.equal(r.lines[0].tier, "Recorded");
  assert.match(r.lines[0].text, /was spawned by/);
  // two sessions refused by the same guard rule connect through the friction projection: session holds attempt, refused by the rule
  const rule = LINKS.edges.find((x) => x.type === "refused_by"), att = (id) => LINKS.edges.find((x) => x.type === "holds" && x.to === id).from;
  const sibs = [...new Set(LINKS.edges.filter((x) => x.type === "refused_by" && x.to === rule.to).map((x) => att(x.from)))];
  assert.ok(sibs.length >= 2, "the rule hit several sessions");
  const f = explain(L, sibs[0], sibs[1]);
  assert.ok(f.found && f.projection === "Friction", JSON.stringify(f).slice(0, 200));
  assert.ok(f.lines.length <= 4 && f.lines.some((s) => s.type === "refused_by" && /message \d+ begins BLOCKED/.test(s.evidence)));
  // unrelated sessions: no recorded connection, never a guess
  const loose = SESSIONS.sessions.filter((s) => !L.by(s.id, "spawned_by").length && !friction(L, s.id).length && !skillsOf(L, s.id).some((k) => !k.hub)).slice(0, 2);
  const none = explain(L, loose[0].id, loose[1].id);
  assert.equal(none.found, false);
  assert.match(none.note, /no recorded connection/);
});

test("compare never routes through a shared skill or a repeat: co-loading is not a connection, order is not derivation", () => {
  const byS = new Map();
  for (const e of LINKS.edges.filter((x) => x.type === "loaded" && !L.hub(x.to))) byS.set(e.to, [...(byS.get(e.to) ?? []), e.from]);
  const pair = [...byS.values()].find((ss) => ss.length >= 2 && !explain(L, ss[0], ss[1]).found);
  assert.ok(pair, "two sessions that loaded the same non-hub skill, with no recorded path, read as no recorded connection");
  assert.equal(explain(L, pair[0], pair[1]).found, false);
  // a repeat is a link, so chains (source edges only) never climb through one
  const rep = LINKS.edges.find((x) => x.type === "retries");
  assert.equal(KINDS.retries.role, "link");
  assert.deepEqual(chains(L.G.friction, rep.from, { types: ["retries"] }), []);
  // two skills compare on declared links only
  const d = LINKS.edges.find((x) => x.type === "declares");
  const r = explain(L, d.from, d.to);
  assert.ok(r.found && r.projection === "Declared" && r.lines[0].tier === "Declared");
});

test("a mapped session's recorded parent counts even when the parent is outside the map", () => {
  const child = LINKS.edges.find((x) => x.type === "spawned_by");
  const only = { ...SESSIONS, sessions: SESSIONS.sessions.filter((s) => s.id !== child.to) }; // the parent is filtered out of the map
  const b = buildView("sessions", only, D, { links: LINKS });
  assert.equal(orgFor(b, "lineage").of(b.byId.get(child.from)), "child", "still a child with a recorded parent, not 'no parent id'");
  const rows = b.card(b.byId.get(child.from)).sections.find((s) => s.id === "lineage").rows;
  assert.ok(rows.some((r) => /was spawned by/.test(r.text) && r.pick === null), "named, off the map, not clickable");
});

test("flag reading stays on structured results and says how many it could read", () => {
  assert.ok(LINKS.coverage.classifiable > 0 && LINKS.coverage.classifiable <= LINKS.coverage.results);
  assert.match(sessions().adapter.lenses.find((l) => l.id === "trouble").legend, /structured/);
});

test("descriptors reach the adapter: blocks and retries sum to the backend's coverage, unknown stays unknown", () => {
  const b = sessions();
  assert.deepEqual(check(b), []);
  assert.equal(b.items.reduce((n, t) => n + (t.m.blocks ?? 0), 0), LINKS.coverage.blocked);
  assert.equal(b.items.reduce((n, t) => n + (t.m.retries ?? 0), 0), LINKS.coverage.retries);
  const unread = b.items.filter((t) => descriptors(L, t.id) == null);
  assert.ok(unread.length > 0 && unread.every((t) => !("blocks" in t.m)), "a session the pass did not read has no descriptor, not a zero");
  assert.ok(b.items.filter((t) => t.m.flagged != null).every((t) => descriptors(L, t.id).results >= descriptors(L, t.id).flagged), "every ratio has its denominator");
});

test("lenses: Lineage and Trouble organise every dot, and the legend adds up", () => {
  const b = sessions(), names = sorts(b).map((s) => s.id);
  assert.ok(names.includes("lineage") && names.includes("trouble"));
  for (const lens of ["lineage", "trouble"]) {
    const org = orgFor(b, lens), total = legend(b, org).reduce((n, g) => n + g.n, 0);
    assert.equal(total, b.items.length, lens);
  }
  const lin = Object.fromEntries(legend(b, orgFor(b, "lineage")).map((g) => [g.id, g.n]));
  assert.equal(lin.child, 9);
  assert.equal(lin.spawned, 8);
  assert.equal(lin.child + lin.spawned + lin.orphan + lin.top, b.items.length);
  assert.equal(lin.orphan + lin.child, SESSIONS.sessions.filter((s) => s.source === "subagent").length, "113 subagent sessions have no recorded parent: named, not hidden");
  const tr = Object.fromEntries(legend(b, orgFor(b, "trouble")).map((g) => [g.id, g.n]));
  assert.ok(tr.blocked > 0 && tr.clean > 0);
  const lit = litFor(b, orgFor(b, "path"), { groups: new Set(), pins: new Set(["blocked"]) });
  assert.equal(lit.length, b.items.filter((t) => (t.m.blocks ?? 0) > 0).length);
});

test("arcs: the selected dot's recorded neighbours on the map, one type", () => {
  const b = sessions(), e = LINKS.edges.find((x) => x.type === "spawned_by");
  assert.ok(b.related(e.to).includes(e.from) || !b.byId.has(e.from));
  assert.ok(b.related(e.from).every((id) => b.byId.has(id)));
});

test("card: lineage, friction and loaded skills carry message ids; similar is tagged Hypothesis with a reason", () => {
  const b = sessions();
  const blocked = b.items.find((t) => (t.m.blocks ?? 0) > 0 && friction(L, t.id).some((a) => a.rule));
  const sec = Object.fromEntries(b.card(blocked).sections.map((s) => [s.id, s]));
  assert.equal(sec.friction.tag.split(" · ")[0], "Recorded");
  assert.ok(sec.friction.rows.some((r) => /message \d+ begins BLOCKED/.test(r.sub ?? "")));
  assert.match(sec.friction.note, /read as errors \(flagged, not a verdict; only structured results are read\)/);
  const child = b.items.find((t) => b.card(t).sections.some((s) => s.id === "lineage" && /parent_session_id/.test(s.rows[0].sub ?? "")));
  assert.ok(child);
  const withSim = b.items.map((t) => b.card(t).sections.find((s) => s.id === "similar")).find(Boolean);
  assert.ok(withSim && withSim.tag === "Hypothesis" && withSim.rows.every((r) => r.sub && r.pick));
  const sub = b.items.find((t) => t.row.source === "subagent" && !L.by(t.id, "spawned_by").length);
  assert.ok(b.card(sub).sections.some((s) => s.rows.some((r) => r.tag === "Not recorded")), "a subagent with no parent says so");
});

test("similar: shared non-hub skills, same guard rule or recorded kin; a pair with no stated reason is not offered", () => {
  const b = sessions();
  let n = 0;
  for (const t of b.items) {
    for (const r of similar(L, t, b.items)) { n++; assert.ok(r.why.length > 0 && r.score >= 0.25); assert.doesNotMatch(r.why, /hermes-agent|custom-skill/); }
  }
  assert.ok(n > 0);
});

test("skills: authors' related_skills become direct links, and a Declared vs loaded lens exists", () => {
  const b = buildView("skills", GRAPH, D, { links: LINKS });
  assert.deepEqual(check(b), []);
  assert.ok(sorts(b).some((s) => s.id === "declared"));
  const org = orgFor(b, "declared");
  assert.equal(legend(b, org).reduce((n, g) => n + g.n, 0), b.items.length);
});

test("without /links the maps are what they were: no lenses, no sections, no arcs", () => {
  const b = buildView("sessions", SESSIONS, D);
  assert.ok(!sorts(b).some((s) => s.id === "lineage"));
  assert.deepEqual(b.card(b.items[0]).sections, []);
  assert.deepEqual(b.related(b.items[0].id), []);
});

test("seeded fixture: retries are Order tier with both message ids", () => {
  const rep = SEED_LINKS.edges.filter((e) => e.type === "retries");
  assert.ok(rep.length >= 3);
  assert.ok(rep.every((e) => e.tier === "Order" && /identical arguments, message \d+ after result \d+/.test(e.evidence)));
});
