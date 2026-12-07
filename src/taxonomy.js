// The purpose wheel: what a skill is FOR, round ring 1 (the way Sound Atlas lays moods round a circumplex).
// Neighbours relate, so angle means something. Order and hues are fixed: a wedge never changes colour or
// place when counts shift.
//
// Each wedge: id, name, ask (the legend's one-line meaning), hue [day, night], cats and words. A skill is filed
// by its category folder, its name tokens and its description (scored; name hits count most).
// Memories are filed by subject: the majority wedge of the skills they link to, else their own words.

export const WHEEL = [
  { id: "think", name: "Think", ask: "principles, reasoning, how to decide", hue: ["#6d4bc4", "#b59cff"],
    cats: ["principles"], words: "principle think reason reasoning decide decision why plan planning architect reflect sharpen premise teach explain tradeoff strategy brainstorm critique" },
  { id: "automate", name: "Automate", ask: "schedules, workflows, routines", hue: ["#c27c0e", "#ffbf4d"],
    cats: ["automation", "smart-home", "home"], words: "cron schedule scheduled workflow automation automate routine pipeline batch job trigger webhook home light lights thermostat tv reminder timer habit" },
  { id: "craft", name: "Craft", ask: "pictures, film, music, 3D, design", hue: ["#c2457a", "#ff86b8"],
    cats: ["creative", "media"], words: "blender render image images video film music song sound art design visual ui ux style theme svg animation 3d mesh texture storyboard palette color colour icon font typography photo draw sketch" },
  { id: "build", name: "Build", ask: "code, tests, git, shipping", hue: ["#4f5fb8", "#9aa8ff"],
    cats: ["software-development", "verification", "github"], words: "code coding test tests tdd e2e debug debugging git github pr fork branch merge commit review refactor typescript python node rust go build compile lint type release ship bug patch rebase" },
  { id: "agents", name: "Agents", ask: "Hermes, models, subagents, memory", hue: ["#2b8a93", "#5fd3dc"],
    cats: ["autonomous-ai-agents", "mlops"], words: "hermes agent agents model models routing llm subagent delegate swarm orchestration session profile gateway prompt memory skill skills mcp tool tools handoff context token inference" },
  { id: "operate", name: "Operate & secure", ask: "machines, secrets, uptime", hue: ["#d6453d", "#ff6b5f"],
    cats: ["devops", "operations", "security"], words: "secret secrets key keys password vault ssh device host network router disk cleanup backup restore service restart deploy server docker kubernetes monitor uptime log logs incident firewall" },
  { id: "research", name: "Research", ask: "finding out, sources, history", hue: ["#2f6fd6", "#6ea8ff"],
    cats: ["research", "data-science"], words: "research arxiv source sources study paper papers search find history corpus wiki benchmark eval evaluation survey citation dataset digest literature compare analysis analyze" },
  { id: "connect", name: "Connect", ask: "mail, calendar, docs, people", hue: ["#1f8a5b", "#4fd69a"],
    cats: ["email", "productivity", "apple", "social-media", "note-taking"], words: "email mail inbox calendar docs notes office word excel powerpoint pptx docx xlsx pdf meeting chat message messages contact contacts social post share slack discord telegram outline" },
];
export const WHEEL_BY_ID = Object.fromEntries(WHEEL.map((w, i) => [w.id, { ...w, i }]));

// Proof-shaped names (reviews, gates, audits): a pin that cuts across wedges, never a wedge.
export const PROOF = /-(qualification|receipts?|gates?|audit|evidence|verification|parity|proof|review|critic|harness|check)$/;

const words = new Map();
WHEEL.forEach((w) => { for (const t of w.words.split(/\s+/)) if (t) { if (!words.has(t)) words.set(t, []); words.get(t).push(w.id); } });
const cats = new Map(WHEEL.flatMap((w) => w.cats.map((c) => [c, w.id])));
const toks = (s) => String(s ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

// Skill -> wedge id, or null when nothing matched (the caller picks the fallback).
export function classify(n) {
  const score = new Map();
  const add = (id, w) => score.set(id, (score.get(id) ?? 0) + w);
  toks(n.id ?? n.label).forEach((t, k) => (words.get(t) ?? []).forEach((x) => add(x, k === 0 ? 3 : 2)));
  if (n.category && cats.has(n.category)) add(cats.get(n.category), 2.5);
  for (const t of new Set(toks(n.description))) (words.get(t) ?? []).forEach((x) => add(x, 0.6));
  let best = null, top = 0;
  for (const w of WHEEL) { const s = score.get(w.id) ?? 0; if (s > top) { top = s; best = w.id; } }
  return best;
}
