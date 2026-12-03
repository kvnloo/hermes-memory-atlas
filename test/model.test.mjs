// The four data sets as radial-atlas adapters, and the onboarding settings that shape them.
// Runs over recorded backend answers for a synthetic seeded home (test/fixtures, scripts/make_fixtures.py).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildView, check, lensIdFor, orgFor, sorts, legend, litFor, replayOrder, sinceOf, signature, changed, topTools, timelineRows } from "../src/model.js";
import { short } from "../src/datasets/traces.js";
import { DEFAULTS, ARRANGE, DATASETS, normalize, pathFor, lensFor, lensOptions, shownDatasets, modeOf, refreshMs, layoutOf } from "../src/settings.js";

const fx = (name) => JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), "utf8"));
const PAYLOAD = { skills: fx("graph"), sessions: fx("sessions"), tools: fx("tools"), traces: fx("traces") };
const D = normalize({});
const view = (id, s = D) => buildView(id, PAYLOAD[id], s);
const ring1 = (b) => new Set(b.items.map((t) => t.path[0][0]));

for (const { id } of DATASETS) {
  test(`${id}: a valid adapter under every ring order`, () => {
    for (const [rings] of ARRANGE[id].rings) {
      const s = normalize({ arrange: { [id]: { rings } } });
      const b = view(id, s);
      assert.ok(b.items.length > 0, "has items");
      assert.deepEqual(check(b), [], `engine validation, rings=${rings}`);
      assert.equal(new Set(b.items.map((t) => t.id)).size, b.items.length, "unique ids");
      for (const t of b.items) assert.equal(t.path.length, 3, "three rings");
    }
  });

  test(`${id}: every lens organises every item and the legend counts add up`, () => {
    const b = view(id);
    for (const { id: lens } of sorts(b)) {
      const org = orgFor(b, lens), L = legend(b, org);
      assert.ok(L.length > 0, lens);
      assert.equal(L.reduce((n, g) => n + g.n, 0), b.items.length, `legend total under ${lens}`);
    }
  });

  test(`${id}: the ring order from onboarding changes ring 1`, () => {
    const orders = ARRANGE[id].rings.map(([rings]) => [...ring1(view(id, normalize({ arrange: { [id]: { rings } } })))].sort().join(","));
    assert.equal(new Set(orders).size, orders.length, "each order files the dots differently");
  });
}

test("skills: the purpose wheel is fixed and holds skills and memories", () => {
  const b = view("skills"), org = orgFor(b, "path");
  assert.deepEqual(org.groups.map((g) => g.name), ["Think", "Automate", "Craft", "Build", "Agents", "Operate & secure", "Research", "Connect"]);
  assert.ok(b.items.some((t) => t.kind === "memory") && b.items.some((t) => t.kind === "skill"));
  assert.equal(b.items.length, PAYLOAD.skills.nodes.length);
  const mem = b.items.filter((t) => t.kind === "memory").length; // the count names both kinds, never "N memories" for all
  assert.match(b.adapter.count(b.items), new RegExp(`^${b.items.length - mem} skills? · ${mem} memor(y|ies)$`));
});

test("sessions: metrics and the card come from the row, nothing invented", () => {
  const b = view("sessions"), t = b.items[0];
  assert.equal(b.items.length, PAYLOAD.sessions.sessions.length);
  assert.ok(t.m.messages >= 0 && "tokens" in t.m);
  const card = b.card(t);
  assert.equal(card.title, t.name);
  assert.ok(card.actions?.some((a) => a.id === "open"), "open the session in the app");
});

test("tools: one dot per tool with calls, reach and an inferred failure rate", () => {
  const b = view("tools");
  assert.equal(b.items.length, PAYLOAD.tools.tools.length);
  for (const t of b.items) { assert.ok(t.m.calls > 0); assert.ok(t.m.fail >= 0 && t.m.fail <= 1); }
  assert.ok(sorts(b).some((l) => l.id === "health"));
});

test("traces: events stay in order inside their session", () => {
  const b = view("traces");
  for (const [, list] of b.bySession) for (let i = 1; i < list.length; i++) assert.ok(list[i].seq > list[i - 1].seq);
  assert.ok(new Set(b.items.map((t) => t.kind)).has("call"));
  assert.match(topTools(b.items.map((t) => t.row))[0], /×\d+$/);
});

test("traces: a run of the same failure folds into one group; a long session title is cut for the map", () => {
  const ev = [{ kind: "user", turn: 1, t: 1, chars: 9 }];
  const fail = (i, name, sig = "aaaa") => { ev.push({ kind: "call", turn: 1, t: 2 + i, name, call: "c" + i, args: { keys: [] } }, { kind: "result", turn: 1, t: 2 + i, name, call: "c" + i, chars: 72, outcome: "error", sig }); };
  ev.push({ kind: "call", turn: 1, t: 2, name: "read_file", call: "ok1", args: { keys: [] } }, { kind: "result", turn: 1, t: 2, name: "read_file", call: "ok1", chars: 50, outcome: "ok", sig: "0k" });
  // three calls made at once, then their three results, then two more pairs: five of the same error
  ev.push(...[0, 1, 2].map((i) => ({ kind: "call", turn: 1, t: 3, name: "search_files", call: "p" + i, args: { keys: [] } })), ...[0, 1, 2].map((i) => ({ kind: "result", turn: 1, t: 3, name: "search_files", call: "p" + i, chars: 72, outcome: "error", sig: "aaaa" })));
  fail(10, "kanban_show"); fail(11, "read_file");
  fail(12, "terminal", "bbbb");                       // a different error: its own row
  fail(13, "read_file"); fail(14, "read_file");       // only two of the first error again: not a group
  ev.push({ kind: "assistant", turn: 1, t: 30, chars: 40 });
  fail(15, "read_file"); fail(16, "read_file"); fail(17, "read_file"); // after a reply: a new run
  const b = buildView("traces", { sessions: [{ id: "s1", title: "A very long session title that no map label could hold in one line… #2", source: "cli", events: ev }] }, D);
  const items = b.bySession.get("s1"), rows = timelineRows(items);
  const groups = rows.filter((r) => r.group).map((r) => r.group);
  assert.deepEqual(groups.map((g) => [g.n, g.out, g.members.length, g.names]), [[5, "error", 10, ["search_files", "kanban_show", "read_file"]], [3, "error", 6, ["read_file"]]]);
  assert.equal(rows.filter((r) => !r.group).length, items.length - 16, "every other event keeps its own row");
  assert.equal(rows.reduce((n, r) => n + (r.group ? r.group.members.length : 1), 0), items.length, "no event lost or doubled");
  assert.deepEqual(rows.flatMap((r) => (r.group ? r.group.members.map((m) => m.i) : [r.i])).slice().sort((x, y) => x - y), items.map((_, i) => i));
  assert.ok(groups[0].first < groups[0].last && groups[0].results.every((i) => items[i].kind === "result"));
  assert.equal(timelineRows(items, 99).some((r) => r.group), false);
  const name = b.items[0].path[0][1];
  assert.equal(name, short(name)); assert.ok([...name].length <= 28 && name.endsWith("…") && !name.endsWith("……"), name);
  assert.equal(short("Short title"), "Short title");
  assert.match(b.card(b.items[0]).meta[0], /#2$/, "the card keeps the whole title");
  // reading one session: only its events stay lit
  const two = buildView("traces", { sessions: [{ id: "s1", title: "one", events: ev }, { id: "s2", title: "two", events: ev.slice(0, 3) }] }, D);
  assert.equal(litFor(two, orgFor(two, "path"), { only: two.bySession.get("s2").map((t) => t.id) }).length, 3);
});

test("the opening lens follows settings, falling back to the rings", () => {
  const s = normalize({ arrange: { sessions: { rings: "model", lens: "size" }, skills: { rings: "origin", lens: "origin" } } });
  assert.equal(lensIdFor(view("sessions", s), s, "sessions"), "size");
  assert.equal(lensFor(s, "skills"), "path", "a lens equal to ring 1 is the rings");
  assert.equal(lensIdFor(view("sessions", s), s, "sessions", "nope"), "size");
  assert.equal(lensIdFor(view("sessions", s), s, "sessions", "time"), "time");
  assert.ok(!lensOptions("sessions", "model").some(([l]) => l === "model"));
});

test("map as filter, since-you-last-looked, replay and live pulse", () => {
  const b = view("skills"), org = orgFor(b, "path"), g = legend(b, org)[0];
  assert.equal(litFor(b, org, {}), null, "nothing picked: everything is lit");
  assert.equal(litFor(b, org, { groups: new Set([g.id]) }).length, g.n);
  const order = replayOrder(b);
  for (let i = 1; i < order.length; i++) assert.ok((order[i].born || 0) >= (order[i - 1].born || 0));
  const mid = order[Math.floor(order.length / 2)].born;
  const since = sinceOf(b, mid);
  assert.ok(since.length > 0 && since.length < b.items.length);
  assert.deepEqual(sinceOf(b, 0), []);
  const was = signature(b);
  assert.deepEqual(changed(was, b), []);
  was.set(b.items[3].id, "old");
  assert.deepEqual(changed(was, b).map((t) => t.id), [b.items[3].id]);
});

test("settings: defaults, repair of damaged values, never an empty app", () => {
  assert.deepEqual(normalize(null), normalize(DEFAULTS));
  assert.equal(D.onboarded, false);
  assert.equal(D.previews, false, "message text is off until asked for");
  const bad = normalize({ window: "9999", theme: "pink", density: 3, refresh: "1", datasets: { skills: false, sessions: false, tools: false, traces: false }, arrange: { tools: { rings: "x", lens: "y" } } });
  assert.equal(bad.window, "30"); assert.equal(bad.theme, "app"); assert.equal(bad.density, "comfortable"); assert.equal(bad.refresh, "20");
  assert.deepEqual(bad.arrange.tools, DEFAULTS.arrange.tools);
  assert.deepEqual(shownDatasets(bad).map((d) => d.id), ["skills"]);
  assert.deepEqual(shownDatasets(normalize({ datasets: { tools: false } })).map((d) => d.id), ["skills", "sessions", "traces"]);
});

test("settings -> backend query: window, included sessions, previews", () => {
  assert.equal(pathFor("skills", D), "/graph");
  assert.equal(pathFor("sessions", D), "/sessions?days=30&limit=5000");
  assert.equal(pathFor("tools", D), "/tools?days=30");
  const s = normalize({ window: "all", include: { subagent: true, cron: true }, previews: true });
  assert.equal(pathFor("tools", s), "/tools?days=0&include=subagent%2Ccron&previews=1");
  assert.equal(pathFor("traces", s, { session: "abc" }), "/traces?days=0&include=subagent%2Ccron&previews=1&session=abc");
  assert.doesNotMatch(pathFor("sessions", s), /previews/, "session lists never carry text");
  assert.doesNotMatch(pathFor("traces", normalize({ window: "7" })), /previews/);
});

test("settings -> look and motion", () => {
  assert.equal(modeOf(D, "light"), "light"); assert.equal(modeOf(D, "dark"), "dark");
  assert.equal(modeOf(normalize({ theme: "dark" }), "light"), "dark");
  assert.equal(refreshMs(normalize({ refresh: "0" })), 0); assert.equal(refreshMs(D), 20000);
  assert.ok(layoutOf(normalize({ density: "compact" })).rows > layoutOf(D).rows);
});
