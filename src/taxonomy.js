// The purpose wheel: what a skill is FOR, round ring 1 like the Sound Atlas emotion circumplex (taxonomy.js FEELS).
// Neighbours relate, so angle means something. The order is the best of all 2,520 cyclic orders on a real 372-skill
// graph: 65 of its cross-wedge related_skills links land in the next wedge vs 36.9 for the mean order (1.76x);
// test/memory-org.test.mjs keeps it above 1.5x on the fixture.
// Order and hues are fixed: a wedge never changes colour or place when counts shift (the old scheme ranked by count).
//
// Each wedge: id, name, ask (the legend's one-line meaning), hue [day, night], and words. A skill is filed by its
// category, then its name tokens, then its SKILL.md description (scored; name hits count most).
// Memories are filed by subject: the majority wedge of the skills they link to, else "Remember".

export const WHEEL = [
  { id: "think", name: "Think", ask: "principles, reasoning, how to decide", hue: ["#6d4bc4", "#b59cff"],
    cats: ["pstack"], words: "principle think reason decide decision why how plan architect interrogate reflect sharpen design-space foundational laziness premise teach explain bro recall in-your-own-words correct taste critique critic" },
  { id: "products", name: "Your apps", ask: "the apps and sites you're building", hue: ["#c27c0e", "#ffbf4d"],
    cats: [], words: "dash garden room garden-room kingdom ace campus anki southpaw sport gev noop pomerado quackles glide lawnchair detent z0live omarchy neuroforge limitless app game site lab almanac" },
  { id: "craft", name: "Craft", ask: "pictures, film, music, 3D, design", hue: ["#c2457a", "#ff86b8"],
    cats: ["creative", "media"], words: "blender render image video film music song sound art design visual ui ux style theme svg comfyui manim p5js threejs gltf mesh texture moss plant botanical lighting scene animation motion fframes fframestudio launch showcase typography infographic diagram sketch quackles" },
  { id: "build", name: "Build", ask: "code, tests, git, shipping", hue: ["#4f5fb8", "#9aa8ff"],
    cats: ["software-development", "verification", "github"], words: "code coding test tests tdd e2e debug debugging git github pr fork branch merge commit review bugbot refactor typescript python node rust bend law laws proof proofs verify verification spike ci build release upstream contribution repo worktree harness gate gates receipts qualification lint" },
  { id: "agents", name: "Agents", ask: "Hermes, models, subagents, memory", hue: ["#2b8a93", "#5fd3dc"],
    cats: ["autonomous-ai-agents", "jev"], words: "hermes agent agents claude codex opencode fable advisor model models routing llm subagent delegate swarm arena orchestration session profile gateway memory skill skills tern omp acp mcp voice realtime prompt goal loop lane lanes vllm token" },
  { id: "operate", name: "Operate & secure", ask: "machines, phones, secrets, uptime", hue: ["#d6453d", "#ff6b5f"],
    cats: ["devops", "operations"], words: "secret secrets intake bws key keys password sudo token vault ssh tailnet tailscale adb phone android device k3s fleet host network router disk cleanup backup offsite restore recovery uptime service systemd install deploy vercel cloudflare gpu cuda pc desktop window display focus root pressure performance" },
  { id: "research", name: "Research", ask: "finding out, sources, history", hue: ["#2f6fd6", "#6ea8ff"],
    cats: ["research"], words: "research arxiv source sources evidence-backed study paper search find recall history dossier corpus frontier kb wiki benchmark eval evaluation survey council lineage provenance replay ecosystem audit forensics x-post geolocation" },
  { id: "connect", name: "Connect", ask: "mail, calendar, docs, people", hue: ["#1f8a5b", "#4fd69a"],
    cats: ["email", "productivity", "apple", "social-media", "note-taking"], words: "email mail inbox gmail calendar docs notion airtable office word excel powerpoint pptx docx xlsx pdf meeting teams discord telegram slack social x twitter xurl obsidian contacts job application" },
];
export const WHEEL_BY_ID = Object.fromEntries(WHEEL.map((w, i) => [w.id, { ...w, i }]));

// Proof-shaped names: a lens (cross-cutting, ~1/4 of skills), never a wedge.
export const PROOF = /-(qualification|receipts?|gates?|audit|evidence|verification|parity|proof|review|critic|harness|attestation|requalification)$/;

const words = new Map();
WHEEL.forEach((w) => { for (const t of w.words.split(/\s+/)) if (t && !words.has(t)) words.set(t, []); for (const t of w.words.split(/\s+/)) if (t) words.get(t).push(w.id); });
const cats = new Map(WHEEL.flatMap((w) => w.cats.map((c) => [c, w.id])));
const toks = (s) => String(s ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

// Skill -> wedge id, or null when nothing matched (the caller files it in "build" and the test counts it as unfiled).
export function classify(n) {
  const score = new Map();
  const add = (id, w) => score.set(id, (score.get(id) ?? 0) + w);
  const id = String(n.id ?? n.label ?? "");
  const nameT = toks(id);
  if (nameT.length > 1) for (const ids of [words.get(nameT.slice(0, 2).join("-")) ?? []]) ids.forEach((x) => add(x, 4)); // garden-room
  nameT.forEach((t, k) => (words.get(t) ?? []).forEach((x) => add(x, k === 0 ? 3 : 2)));
  if (n.category && cats.has(n.category)) add(cats.get(n.category), 2.5);
  for (const t of new Set(toks(n.description))) (words.get(t) ?? []).forEach((x) => add(x, 0.6));
  let best = null, top = 0;
  for (const w of WHEEL) { const s = score.get(w.id) ?? 0; if (s > top) { top = s; best = w.id; } }
  return best;
}
