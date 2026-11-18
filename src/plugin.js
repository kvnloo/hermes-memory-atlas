// Memory Atlas: the Hermes desktop star map's data (learned skills + memories) drawn with the Sound Atlas
// radial renderer. Hub -> purpose wedge -> name family -> origin -> each skill/memory as a dot. Two views (Purpose,
// and Time: the star map's own axis), six colour lenses, the map as the filter (tap a wedge, the rest dims in place),
// watch-it-learn replay, hold-to-read, "since you last looked" and a live pulse when a skill gets used.
// It opens like the star map: a popup card over the app (scrim, Esc / backdrop click / X to close), not a page.
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button, Codicon, Dialog, DialogContent, DialogTitle, EmptyState, GlyphSpinner, PALETTE_AREA, TITLEBAR_AREAS, useQuery } from "@hermes/plugin-sdk";
import { createAtlas } from "../vendor/sound-atlas/atlas.js";
import { toAtlas, originOf } from "./memory-org.js";
import { PROOF } from "./taxonomy.js";

const ID = "memory-atlas";
let rest = null; // ctx.rest, bound in register()

// open/closed, shared by the titlebar button, the palette command and the popup
let isOpen = false;
const subs = new Set();
export const setOpen = (v) => { isOpen = typeof v === "function" ? v(isOpen) : v; subs.forEach((f) => f()); };
const useOpen = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => isOpen);

// The Sound Atlas web app's own colours (atlas.js pal()); dark unless the user flips it.
const THEMES = {
  dark: { bg: "#0d1112", ink: "#ece8df", mute: "#8f8a80", line: "#2a3033", panel: "rgba(16,21,22,.86)" },
  light: { bg: "#f4f2ed", ink: "#1b1a17", mute: "#8a857a", line: "#dedad1", panel: "rgba(250,249,246,.9)" },
};
const THEME_KEY = "memory-atlas.theme", SEEN_KEY = "memory-atlas.seen";
const fmtDate = (ts) => (ts ? new Date(ts * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "undated");
const narrowQ = () => globalThis.matchMedia?.("(max-width: 600px)").matches ?? false;

// Views move the dots (atlas.js morphs them); lenses only recolour them, in place.
export const VIEWS = [
  { id: "purpose", name: "Purpose", hint: "angle = what it's for · ring 2 = family · ring 3 = origin · outward = newer" },
  { id: "time", name: "Time", hint: "the star map's axis: core = oldest, rim = active now · angle = purpose" },
];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (a, b, k) => { const A = hex(a), B = hex(b), q = Math.round(Math.max(0, Math.min(1, k)) * 7) / 7; return "#" + A.map((x, i) => Math.round(x + (B[i] - x) * q).toString(16).padStart(2, "0")).join(""); };
const C = { // [day, night]
  skill: ["#2f6fd6", "#6ea8ff"], memory: ["#d9480f", "#ff9f43"], agent: ["#2b8a93", "#5fd3dc"], learn: ["#6d4bc4", "#b59cff"],
  used: ["#8a857a", "#8f8a80"], proof: ["#1f8a5b", "#4fd69a"], old: ["#c9cfdb", "#2c3a55"], new: ["#1d3a8a", "#dfe9ff"], cold: ["#d8cfb8", "#4a4030"], hot: ["#b35c00", "#ffcf5a"],
};
// Each lens: (data, night) -> { fn: track -> colour | null (neutral), key: [[label, colour]] }
export const LENSES = [
  { id: "area", name: "Area", make: () => ({ fn: null, key: [] }) },
  { id: "kind", name: "Kind", make: (d, k) => ({ fn: (t) => C[t.node.kind === "memory" ? "memory" : "skill"][k], key: [["skill", C.skill[k]], ["memory", C.memory[k]]] }) },
  { id: "age", name: "Age", make: (d, k) => {
    const ts = d.tracks.map((t) => t.node.timestamp ?? 0).filter(Boolean), t0 = Math.min(...ts), t1 = Math.max(...ts);
    return { fn: (t) => ramp(C.old[k], C.new[k], ((t.node.timestamp ?? t0) - t0) / Math.max(1, t1 - t0)), key: [["long ago", C.old[k]], ["active now", C.new[k]]] }; } },
  { id: "use", name: "Use", make: (d, k) => {
    const m = Math.sqrt(Math.max(1, ...d.tracks.map((t) => t.node.useCount ?? 0)));
    return { fn: (t) => (t.node.useCount ? ramp(C.cold[k], C.hot[k], Math.sqrt(t.node.useCount) / m) : null), key: [["unused", null], ["used once", C.cold[k]], ["most used", C.hot[k]]] }; } },
  { id: "origin", name: "Who made it", make: (d, k) => ({ fn: (t) => C[t.node.kind === "memory" ? "memory" : originOf(t.node)][k],
    key: [["agent-made", C.agent[k]], ["taught (/learn)", C.learn[k]], ["installed", C.used[k]], ["memory", C.memory[k]]] }) },
  { id: "proven", name: "Proven", make: (d, k) => ({ fn: (t) => (PROOF.test(t.id) ? C.proof[k] : null), key: [["receipts, gates, qualification", C.proof[k]]] }) },
];

// Time view: centre the hub and leave room for the wedge names outside the rim (they read sideways, so width needs more).
const fitTime = (A, ms) => { const r = A.region, h = A.graph.byId.get("f:" + A.graph.root.children[0]?.feel), R = h ? Math.hypot(h.x, h.y) : A.graph.R4;
  const T = 104, B = 74, s = Math.max(0.05, Math.min((r.w / 2 - 78) / R, ((r.h - T - B) / 2 - 22) / R)); // T, B: legend and bottom bar
  A.flyCam({ x: 0, y: -(T - B) / 2 / s, s }, ms); };
function Atlas({ data, view, mode, lens, lit, onSelect, onHold, selected, atlasRef, settled }) {
  const canvas = useRef(null), rings = useRef(null), fitted = useRef(null);
  useEffect(() => {
    const A = createAtlas({ canvas: canvas.current, onTap: (n) => onSelect.current(n ?? null), onHold: (...a) => onHold.current(...a) });
    atlasRef.current = A;
    canvas.current.__atlas = A; // handle for the browser test
    return () => { atlasRef.current = null; };
  }, []);
  useEffect(() => { atlasRef.current?.setTheme(mode); }, [mode]);
  // atlas.js sizes its canvas from getBoundingClientRect, which the host dialog's zoom-in animation scales, and
  // ResizeObserver ignores the transform ending: re-measure once the popup settles, then fit the overview to it.
  useEffect(() => { const A = atlasRef.current; if (!A || !settled) return; A.resize(); if (!selected) A.fitAll(0); }, [settled]);
  // a refetch (live pulse) re-files the same dots without moving the camera; a new view morphs and re-fits
  useEffect(() => { const A = atlasRef.current; if (!A) return; A.setTracks(data.tracks, view === "time" ? data.timeOrg : data.org); if (fitted.current !== view) { fitted.current = view; view === "time" ? fitTime(A, 600) : A.fitAll(600); } }, [data, view]);
  useEffect(() => { atlasRef.current?.setLens(lens); }, [lens]);
  useEffect(() => {
    const A = atlasRef.current; if (!A) return;
    if (selected?.level === 4) {
      const rel = data.related(selected.id);
      A.setLinks(selected.id, rel.map((id) => ({ id, w: 1 })));
      A.setLit([selected.id, ...rel]);
      A.focus(selected.id);
    } else { A.setLinks(null); A.setLit(lit); }
  }, [selected, data, lit]);
  // Time view: the star map's date rings, drawn over the canvas and kept on the camera each frame it moves
  useEffect(() => {
    if (view !== "time") return;
    let raf = 0, key = "";
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const A = atlasRef.current, svg = rings.current; if (!A || !svg) return;
      const o = A.screenOf("root"), s = A.cam.s, R = A.graph.timeRings ?? [], k = `${o?.x}|${o?.y}|${s}|${R.length}|${mode}`;
      if (!o || k === key) return; key = k;
      const c = THEMES[mode].mute;
      svg.innerHTML = R.map(({ r, label }) => `<circle cx="${o.x}" cy="${o.y}" r="${r * s}" fill="none" stroke="${c}" stroke-opacity=".28" stroke-dasharray="2 5"/>` +
        `<text x="${o.x}" y="${o.y - r * s - 4}" fill="${c}" font-size="10" text-anchor="middle" opacity=".8">${label}</text>`).join("");
    };
    tick();
    return () => { cancelAnimationFrame(raf); if (rings.current) rings.current.innerHTML = ""; };
  }, [view, mode]);
  return [
    jsx("canvas", { key: "c", ref: canvas, style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "none" } }),
    jsx("svg", { key: "r", ref: rings, "data-testid": "time-rings", style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } }),
  ];
}

function Card({ node, data, graph, onPick, th, mode, narrow }) {
  const n = node.t.node, mem = n.kind === "memory";
  const card = mem ? (graph.memory ?? []).find((m) => m.title === n.label && (m.timestamp ?? null) === (n.timestamp ?? null)) ?? (graph.memory ?? []).find((m) => m.title === n.label) : null;
  const detail = useQuery({ queryKey: [ID, "node", n.id], queryFn: () => rest(`/node?id=${encodeURIComponent(n.id)}`), enabled: !mem, staleTime: 60_000 });
  const rel = data.related(n.id);
  const byId = new Map(data.tracks.map((t) => [t.id, t]));
  const G = data.org.byId[node.t.gid];
  const muted = { color: th.mute, fontSize: 12 };
  const place = narrow ? { left: 8, right: 8, bottom: 8, height: "46%" } : { right: 12, top: 44, bottom: 12, width: 320 };
  return jsxs("div", { "data-testid": "card", style: { position: "absolute", ...place, zIndex: 3, overflow: "auto", padding: 14, borderRadius: 10,
    background: th.panel, border: `1px solid ${th.line}`, backdropFilter: "blur(8px)" }, children: [
    jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      jsx("span", { style: { flex: "none", width: 10, height: 10, borderRadius: mem ? 2 : 10, transform: mem ? "rotate(45deg)" : "", background: mode === "light" ? G?.color : G?.night } }),
      jsx("strong", { style: { fontSize: 15, wordBreak: "break-word" }, children: n.label }), n.pinned ? jsx("span", { title: "pinned", children: "📌" }) : null,
      PROOF.test(n.id) ? jsx("span", { title: "a proof skill (receipts, gates, qualification)", style: { ...muted, border: `1px solid ${th.line}`, borderRadius: 99, padding: "0 6px" }, children: "proven" }) : null] }),
    jsx("div", { style: muted, children: [G?.name, node.t.a[1] !== G?.name ? node.t.a[1] : null, node.t.origin, mem ? null : `${n.useCount ?? 0} uses`].filter(Boolean).join(" · ") }),
    jsx("div", { style: muted, children: mem ? `saved ${fmtDate(n.timestamp)}` : `learned ${fmtDate(n.createdAt ?? n.timestamp)} · last active ${fmtDate(n.timestamp)}` }),
    n.description ? jsx("div", { style: { fontSize: 13, margin: "10px 0 0", lineHeight: 1.4 }, children: n.description }) : null,
    jsx("pre", { style: { whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.45, margin: "12px 0", maxHeight: 340, overflow: "auto", fontFamily: "inherit", color: mem ? "inherit" : th.mute },
      children: mem ? card?.body ?? n.label : detail.isLoading ? "loading…" : detail.data?.content ? detail.data.content.replace(/^---\n[\s\S]*?\n---\n*/, "").slice(0, 4000) : "(no preview: enable the plugin's backend)" }),
    rel.length ? jsx("div", { style: { ...muted, margin: "8px 0 4px" }, children: `Linked (${rel.length})` }) : null,
    ...rel.slice(0, 40).map((id) => jsx("button", { key: id, onClick: () => onPick(id), style: { display: "block", width: "100%", textAlign: "left", background: "none", border: 0, padding: "3px 0", color: "inherit", cursor: "pointer", fontSize: 12 },
      children: `${byId.get(id)?.node.kind === "memory" ? "◆" : "●"} ${byId.get(id)?.title ?? id}` })),
  ] });
}

// What changed since this map was last closed (localStorage): new = first seen after it, used = active after it.
function sinceOf(data, seen) {
  if (!seen) return null;
  const fresh = data.tracks.filter((t) => t.born > seen), used = data.tracks.filter((t) => t.born <= seen && (t.node.timestamp ?? 0) > seen);
  return fresh.length + used.length ? { fresh, used, ids: [...fresh, ...used].map((t) => t.id) } : null;
}

export function AtlasView({ mode, setMode, onClose, height = "100%", settled = 1 }) {
  const th = THEMES[mode], night = mode === "light" ? 0 : 1;
  const q = useQuery({ queryKey: [ID, "graph"], queryFn: () => rest("/graph"), staleTime: 15_000, refetchInterval: 20_000 });
  const data = useMemo(() => (q.data ? toAtlas(q.data) : null), [q.data]);
  const [sel, setSel] = useState(null);
  const [view, setViewState] = useState("purpose");
  const [lensId, setLensId] = useState("area");
  const [areas, setAreas] = useState(() => new Set()); // the filter: wedges picked on the map or the legend
  const [since, setSince] = useState(false);
  const [replay, setReplay] = useState(null); // { t, playing }
  const [peek, setPeek] = useState(null); // hold-to-read: { n, x, y }
  const [pulse, setPulse] = useState(null);
  const [narrow, setNarrow] = useState(narrowQ);
  const atlas = useRef(null), box = useRef(null), prev = useRef(null);
  const seen = useMemo(() => { const v = Number(globalThis.localStorage?.getItem(SEEN_KEY)); return Number.isFinite(v) && v > 0 ? v : null; }, []);
  useEffect(() => () => globalThis.localStorage?.setItem(SEEN_KEY, String(Math.floor(Date.now() / 1000))), []);
  useEffect(() => { const m = globalThis.matchMedia?.("(max-width: 600px)"); const f = () => setNarrow(m.matches); m?.addEventListener("change", f); return () => m?.removeEventListener("change", f); }, []);
  const delta = useMemo(() => (data ? sinceOf(data, seen) : null), [data, seen]);
  const span = useMemo(() => { if (!data?.tracks.length) return null; const b = data.tracks.map((t) => t.born).filter(Boolean); return [Math.min(...b), Math.max(...b)]; }, [data]);
  const lens = useMemo(() => (data ? LENSES.find((l) => l.id === lensId).make(data, night) : { fn: null, key: [] }), [data, lensId, night]);

  // live pulse: a refetch that shows a skill used since the last one glows its wedge and names it
  useEffect(() => {
    if (!data) return;
    const was = prev.current; prev.current = new Map(data.tracks.map((t) => [t.id, `${t.node.timestamp}|${t.node.useCount}`]));
    if (!was) return;
    const hot = data.tracks.filter((t) => was.get(t.id) !== prev.current.get(t.id));
    if (!hot.length) return;
    const t = hot.sort((a, b) => (b.node.timestamp ?? 0) - (a.node.timestamp ?? 0))[0];
    setPulse({ t, n: hot.length }); atlas.current?.setGlow(t.gid);
    const a = setTimeout(() => atlas.current?.setGlow(null), 1600), b = setTimeout(() => setPulse(null), 5000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [data]);

  // watch it learn: the dots light in the order they were first seen
  useEffect(() => {
    if (!replay?.playing || !span) return;
    let raf = 0; const t0 = performance.now(), from = replay.t >= span[1] ? span[0] : replay.t, ms = 12000 * (span[1] - from) / Math.max(1, span[1] - span[0]);
    const step = () => { const k = Math.min(1, (performance.now() - t0) / Math.max(ms, 1)); setReplay({ t: from + (span[1] - from) * k, playing: k < 1 }); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [replay?.playing, span]);

  const lit = useMemo(() => {
    if (!data) return null;
    let xs = data.tracks;
    if (areas.size) xs = xs.filter((t) => areas.has(t.gid));
    if (since && delta) { const s = new Set(delta.ids); xs = xs.filter((t) => s.has(t.id)); }
    if (replay) xs = xs.filter((t) => t.born <= replay.t);
    return xs.length === data.tracks.length && !replay ? null : xs.map((t) => t.id);
  }, [data, areas, since, delta, replay?.t]);

  const setView = (v) => { setSel(null); setViewState(v); setLensId(v === "time" ? "kind" : "area"); };
  const toggleArea = (id) => setAreas((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const pick = (id) => setSel(atlas.current?.graph.byId.get(id) ?? null);
  const onSelect = useRef(null), onHold = useRef(null);
  // the map is the filter: tap a wedge to keep it lit (tap again to let it go), the hub to clear, a family to fly in
  onSelect.current = (n) => {
    if (!n || n.level === 0) { setSel(null); if (n) setAreas(new Set()); atlas.current?.fitAll(600); }
    else if (n.level === 4) setSel(n);
    else if (n.level === 1) { setSel(null); toggleArea(n.feel); atlas.current?.focus(n.id); }
    else { setSel(null); atlas.current?.focus(n.id); }
  };
  // hold to read: press and slide (the atlas's loupe spreads the dots), a card follows; let go to open it
  // the card stays on the last dot read while the finger crosses empty space, so letting go opens what you just read
  const peeked = useRef(null);
  onHold.current = (phase, n, x, y) => {
    const r = box.current?.getBoundingClientRect();
    if ((phase === "fire" || phase === "move") && n?.level === 4 && r) { peeked.current = n; setPeek({ n, x: x - r.left, y: y - r.top, w: r.width }); }
    else if (phase === "end") { const m = n?.level === 4 ? n : peeked.current; peeked.current = null; setPeek(null); if (m) setSel(m); }
    else if (phase === "cancel") { peeked.current = null; setPeek(null); }
  };

  const pill = { display: "flex", alignItems: "center", gap: 5, fontSize: 11, padding: "2px 8px", borderRadius: 99, border: `1px solid ${th.line}`, background: "none", color: "inherit", cursor: "pointer", whiteSpace: "nowrap" };
  const on = (b) => (b ? { ...pill, background: th.ink, color: th.bg, borderColor: th.ink } : pill);
  const top = jsxs("div", { key: "t", style: { position: "absolute", right: 10, top: 8, display: "flex", gap: 6, zIndex: 4 }, children: [
    jsx("button", { "aria-label": "Refresh", title: "Refresh", onClick: () => { setSel(null); q.refetch(); }, style: pill, children: "↻" }),
    jsx("button", { "aria-label": `Switch to ${mode === "dark" ? "light" : "dark"} map`, onClick: () => setMode(mode === "dark" ? "light" : "dark"), style: pill, children: mode === "dark" ? "☀" : "☾" }),
    jsx("button", { "aria-label": "Close Memory Atlas", onClick: onClose, style: { ...pill, fontSize: 13 }, children: "✕" }),
  ] });
  let body;
  if (q.isLoading && !q.data) body = jsx("div", { key: "s", style: { display: "grid", placeItems: "center", height: "100%" }, children: jsx(GlyphSpinner, {}) });
  else if (q.error || !data) body = jsx(EmptyState, { key: "e", title: "Memory Atlas can't reach its backend", description: `Add "${ID}" to plugins.enabled in config.yaml and restart the gateway. (${q.error?.message ?? "no data"})` });
  else if (!data.tracks.length) body = jsx(EmptyState, { key: "e", title: "Nothing learned yet", description: "Skills the agent makes or uses, and the memories it keeps, appear here." });
  else {
    const N = data.tracks.length, shown = lit ? lit.length : N, V = VIEWS.find((v) => v.id === view);
    const peekText = peek && (peek.n.t.node.description || (peek.n.t.node.kind === "memory" ? peek.n.t.node.label : ""));
    body = [
      jsx(Atlas, { key: "a", data, view, mode, lens: lens.fn, lit, selected: sel, onSelect, onHold, atlasRef: atlas, settled }),
      jsxs("div", { key: "l", style: { position: "absolute", left: 14, top: 10, right: 110, maxWidth: 560, pointerEvents: "none", zIndex: 2 }, children: [
        jsxs("div", { style: { fontWeight: 600, fontSize: 14 }, children: ["Memory Atlas ", jsx("span", { "data-testid": "count", style: { color: th.mute, fontWeight: 400 }, children: shown === N ? N : `${shown} of ${N}` })] }),
        jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8, pointerEvents: "auto" }, children: data.groups.map((G) => jsxs("button", {
          key: G.id, "data-area": G.id, title: G.ask, "aria-pressed": areas.has(G.id), onClick: () => { setSel(null); toggleArea(G.id); },
          style: { ...pill, opacity: areas.size && !areas.has(G.id) ? 0.45 : 1, borderColor: areas.has(G.id) ? (night ? G.night : G.color) : th.line },
          children: [jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: mode === "light" ? G.color : G.night } }), `${G.name} ${G.count}`] })) }),
        delta ? jsx("button", { "data-testid": "since", onClick: () => { setSince((v) => !v); if (!since) atlas.current?.flyToIds(delta.ids, 700); },
          style: { ...on(since), marginTop: 8, pointerEvents: "auto", fontSize: 12 },
          children: `✦ Since you last looked: +${delta.fresh.length} new · ${delta.used.length} used` }) : null,
        pulse ? jsx("div", { "data-testid": "pulse", style: { ...pill, cursor: "default", marginTop: 6, width: "fit-content", background: th.panel },
          children: `● just used: ${pulse.t.title}${pulse.n > 1 ? ` (+${pulse.n - 1})` : ""}` }) : null,
      ] }),
      // bottom bar: view (moves dots), colour (recolours in place), watch it learn
      sel && narrow ? null : jsxs("div", { key: "b", style: { position: "absolute", left: 12, right: sel ? 344 : 12, bottom: 12, display: "flex", flexDirection: "column", gap: 6, zIndex: 2 }, children: [
        lens.key.length ? jsx("div", { "data-testid": "lens-key", style: { display: "flex", gap: 10, flexWrap: "wrap", fontSize: 11, color: th.mute }, children: lens.key.map(([k, c]) =>
          jsxs("span", { key: k, style: { display: "flex", alignItems: "center", gap: 4 }, children: [jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: c ?? th.line } }), k] })) }) : null,
        jsx("div", { style: { fontSize: 11, color: th.mute }, children: V.hint }),
        replay ? jsxs("div", { "data-testid": "replay", style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          jsx("button", { "aria-label": replay.playing ? "Pause" : "Play", style: pill, onClick: () => setReplay((r) => ({ ...r, playing: !r.playing })), children: replay.playing ? "❚❚" : "▶" }),
          jsx("input", { type: "range", "aria-label": "Timeline", min: span[0], max: span[1], step: 3600, value: Math.round(replay.t), style: { flex: 1, minWidth: 80, accentColor: th.ink },
            onChange: (e) => setReplay({ t: +e.target.value, playing: false }) }),
          jsx("span", { style: { fontSize: 12, minWidth: 92, fontVariantNumeric: "tabular-nums" }, children: fmtDate(replay.t) }),
          jsx("button", { "aria-label": "Stop replay", style: pill, onClick: () => setReplay(null), children: "✕" }),
        ] }) : null,
        jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center", overflowX: "auto", scrollbarWidth: "none", paddingBottom: 2 }, children: [
          jsx("span", { style: { fontSize: 11, color: th.mute }, children: "View" }),
          ...VIEWS.map((v) => jsx("button", { key: v.id, "data-view": v.id, "aria-pressed": view === v.id, onClick: () => setView(v.id), style: on(view === v.id), children: v.name })),
          jsx("span", { style: { fontSize: 11, color: th.mute, marginLeft: 6 }, children: "Colour" }),
          ...LENSES.map((l) => jsx("button", { key: l.id, "data-lens": l.id, "aria-pressed": lensId === l.id, onClick: () => setLensId(l.id), style: on(lensId === l.id), children: l.name })),
          replay ? null : jsx("button", { "aria-label": "Watch it learn", onClick: () => { setSel(null); setReplay({ t: span[0], playing: true }); }, style: { ...pill, marginLeft: 6 }, children: "▶ Watch it learn" }),
        ] }),
      ] }),
      peek ? jsxs("div", { key: "h", "data-testid": "peek", style: { position: "absolute", left: Math.max(8, Math.min(peek.x - 130, peek.w - 268)), top: Math.max(8, peek.y - 190), width: 260, padding: 10, borderRadius: 10,
        background: th.panel, border: `1px solid ${th.line}`, backdropFilter: "blur(8px)", pointerEvents: "none", zIndex: 5 }, children: [
        jsx("strong", { style: { fontSize: 13 }, children: peek.n.t.title }),
        jsx("div", { style: { fontSize: 11, color: th.mute }, children: [data.org.byId[peek.n.t.gid]?.name, peek.n.t.a[1], peek.n.t.origin].join(" · ") }),
        peekText ? jsx("div", { style: { fontSize: 12, marginTop: 6, lineHeight: 1.35 }, children: peekText.slice(0, 220) }) : null,
        jsx("div", { style: { fontSize: 10, color: th.mute, marginTop: 6 }, children: "let go to open" }),
      ] }) : null,
      sel ? jsx(Card, { key: "c", node: sel, data, graph: q.data, onPick: pick, th, mode, narrow }) : null,
    ];
  }
  return jsxs("div", { ref: box, "data-testid": "memory-atlas", style: { position: "relative", height, minHeight: 0, overflow: "hidden", background: th.bg, color: th.ink, colorScheme: mode }, children: [body, top].flat() });
}

// Opens like the star map: a popup over the app, not a page. It is the host's own Dialog (SDK), so the scrim,
// z-order, focus trap, Esc and outside-click close match every other Hermes popup; only the size is ours.
export function Popup() {
  const open = useOpen();
  const [mode, setModeState] = useState(() => (globalThis.localStorage?.getItem(THEME_KEY) === "light" ? "light" : "dark"));
  const setMode = (m) => { setModeState(m); globalThis.localStorage?.setItem(THEME_KEY, m); };
  const inset = narrowQ() ? "8px" : "calc(var(--titlebar-height, 38px) + 0.875rem)"; // a phone keeps the screen for the map
  // the host's dialog body is an auto-height box, so the map is given the shell's height (less its 1px border)
  const height = `calc(100vh - 2 * ${inset})`;
  const [settled, setSettled] = useState(0);
  useEffect(() => { if (!open) setSettled(0); }, [open]);
  return jsx(Dialog, { open, onOpenChange: setOpen, children: jsxs(DialogContent, {
    "aria-describedby": undefined, showCloseButton: false, bodyClassName: "p-0",
    onAnimationEnd: (e) => { if (e.target === e.currentTarget) setSettled((n) => n + 1); },
    style: { width: `calc(100vw - 2 * ${inset})`, maxWidth: "none", height, maxHeight: "none",
      overflow: "hidden", background: THEMES[mode].bg, borderColor: THEMES[mode].line },
    children: [
      jsx(DialogTitle, { key: "t", style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }, children: "Memory Atlas" }),
      jsx(AtlasView, { key: "v", mode, setMode, settled, height: `calc(${height} - 2px)`, onClose: () => setOpen(false) }),
    ] }) });
}

function TitlebarButton() {
  const open = useOpen();
  return jsxs("span", { style: { display: "contents" }, children: [
    jsx(Button, { size: "icon-titlebar", variant: "ghost", "aria-label": "Memory Atlas", title: "Memory Atlas", "aria-pressed": open, onClick: () => setOpen((v) => !v),
      children: jsx(Codicon, { name: "star-full" }) }),
    jsx(Popup, {}),
  ] });
}

export default {
  id: ID,
  name: "Memory Atlas",
  description: "Everything your agent has learned (skills + memories), on the Sound Atlas radial map.",
  register(ctx) {
    rest = (p) => ctx.rest(p);
    ctx.registerMany([
      // a title-bar slot stays mounted across pages, so the popup opens from anywhere (button, palette)
      { id: "titlebar", area: TITLEBAR_AREAS.right, render: () => jsx(TitlebarButton, {}) },
      { id: "open", area: PALETTE_AREA, data: { id: "memory-atlas.open", label: "Open Memory Atlas", keywords: ["memory", "skills", "learned", "constellation", "star", "atlas"], run: () => setOpen(true) } },
    ]);
  },
};
