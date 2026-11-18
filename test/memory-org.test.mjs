import { test } from "node:test";
import assert from "node:assert/strict";
import { toAtlas, MAX_GROUPS } from "../src/memory-org.js";
import { layout } from "../vendor/sound-atlas/atlas.js";

// Synthetic graph in the build_learning_graph() shape (no real profile data in the repo).
const skill = (id, category, extra = {}) => ({ id, label: id, kind: "skill", timestamp: 1790000000, category, useCount: 3, state: "active", createdBy: null, pinned: false, ...extra });
const graph = {
  nodes: [
    skill("a", "research", { createdBy: "agent", useCount: 25 }), skill("b", "research"), skill("c", "creative", { createdBy: "learn", useCount: 0 }),
    { id: "memory:0:x", label: "Prefers short replies", kind: "memory", memorySource: "profile", timestamp: 1794000000, category: "memory", useCount: 0, state: "active", createdBy: "memory", pinned: false },
    ...Array.from({ length: 14 }, (_, i) => skill("t" + i, "cat" + i)),
  ],
  edges: [{ source: "a", target: "b" }, { source: "memory:0:x", target: "c" }],
  memory: [{ source: "profile", title: "Prefers short replies", body: "Prefers short replies", fingerprint: "x" }],
};

test("memory is ring 1's first group and the long tail folds into Other", () => {
  const { groups, tracks } = toAtlas(graph);
  assert.equal(groups[0].id, "memory");
  assert.equal(groups.length, MAX_GROUPS);
  assert.equal(groups.at(-1).id, "other");
  assert.equal(tracks.length, graph.nodes.length);
  assert.equal(groups.reduce((s, g) => s + g.count, 0), graph.nodes.length);
});

test("rings follow name families and origin", () => {
  const fam = { nodes: [
    ...Array.from({ length: 9 }, (_, i) => skill("tern-keys-" + i, "skills", { createdBy: i < 5 ? "agent" : "learn" })),
    ...Array.from({ length: 4 }, (_, i) => skill("tern-sync-" + i, "skills")),
    ...Array.from({ length: 13 }, (_, i) => skill("blender-moss-" + i, "skills", { createdBy: i < 6 ? "agent" : "learn" })),
    skill("solo", "skills"),
    { id: "memory:0:x", label: "m", kind: "memory", memorySource: "profile", timestamp: 1794000000, category: "memory", createdBy: "memory" },
  ], edges: [] };
  const { tracks, groups } = toAtlas(fam);
  const by = Object.fromEntries(tracks.map((t) => [t.id, t]));
  assert.deepEqual(groups.map((g) => g.name), ["Memory", "Blender", "Tern", "Uncategorised"]); // prefixes of 8+ get an area
  assert.equal(by["tern-keys-0"].a[1], "Keys"); assert.equal(by["tern-sync-0"].a[1], "Sync");
  assert.equal(by["blender-moss-0"].b[0], "agent"); assert.equal(by["blender-moss-9"].b[0], "learn"); // 13-dot family splits by origin
  assert.equal(by["tern-keys-0"].b[0], "keys"); // 9 dots: one tuft
  assert.equal(by["memory:0:x"].a[0], "profile");
  assert.equal(by["tern-keys-0"].src, "web"); assert.equal(by["tern-sync-0"].src, "");
});

test("edges are symmetric neighbours", () => {
  const { related } = toAtlas(graph);
  assert.deepEqual(related("a"), ["b"]); assert.deepEqual(related("b"), ["a"]); assert.deepEqual(related("c"), ["memory:0:x"]);
  assert.deepEqual(related("zzz"), []);
});

test("the Sound Atlas layout places every node as a leaf under its group", () => {
  const { tracks, org } = toAtlas(graph);
  const g = layout(tracks, org);
  assert.equal(g.leaves.length, tracks.length);
  for (const t of tracks) assert.equal(g.byId.get(t.id).feel, t.gid);
  assert.equal(g.root.children[0].feel, "memory");
});

test("an empty graph lays out without throwing", () => {
  const { tracks, org } = toAtlas({ nodes: [], edges: [] });
  assert.equal(layout(tracks, org).leaves.length, 0);
});
