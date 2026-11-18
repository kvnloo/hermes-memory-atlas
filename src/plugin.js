// Memory Atlas: the Hermes desktop star map's data (learned skills + memories) drawn with the Sound Atlas
// radial renderer. Hub -> area -> name family -> origin -> each skill/memory as a dot; tap a dot for its card
// and its related links, tap a group label to fly into it, pinch/scroll/drag like the music map.
// It opens like the star map: a popup card over the app (scrim, Esc / backdrop click / X to close), not a page.
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button, Codicon, Dialog, DialogContent, DialogTitle, EmptyState, GlyphSpinner, PALETTE_AREA, TITLEBAR_AREAS, useQuery } from "@hermes/plugin-sdk";
import { createAtlas } from "../vendor/sound-atlas/atlas.js";
import { toAtlas } from "./memory-org.js";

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
const THEME_KEY = "memory-atlas.theme";
const fmtDate = (ts) => (ts ? new Date(ts * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "undated");

function Atlas({ data, mode, onSelect, selected, atlasRef, settled }) {
  const canvas = useRef(null);
  useEffect(() => {
    const A = createAtlas({ canvas: canvas.current, onTap: (n) => onSelect(n ?? null) });
    atlasRef.current = A;
    canvas.current.__atlas = A; // handle for the browser test
    return () => { atlasRef.current = null; };
  }, []);
  useEffect(() => { atlasRef.current?.setTheme(mode); }, [mode]);
  // atlas.js sizes its canvas from getBoundingClientRect, which the host dialog's zoom-in animation scales, and
  // ResizeObserver ignores the transform ending: re-measure once the popup settles, then fit the overview to it.
  useEffect(() => { const A = atlasRef.current; if (!A || !settled) return; A.resize(); if (!selected) A.fitAll(0); }, [settled]);
  useEffect(() => { const A = atlasRef.current; if (!A) return; A.setTracks(data.tracks, data.org); A.fitAll(600); }, [data]);
  useEffect(() => {
    const A = atlasRef.current; if (!A) return;
    if (selected?.level === 4) {
      const rel = data.related(selected.id);
      A.setLinks(selected.id, rel.map((id) => ({ id, w: 1 })));
      A.setLit([selected.id, ...rel]);
      A.focus(selected.id);
    } else { A.setLinks(null); A.setLit(null); }
  }, [selected, data]);
  return jsx("canvas", { ref: canvas, style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "none" } });
}

function Card({ node, data, graph, onPick, th, mode }) {
  const n = node.t.node, mem = n.kind === "memory";
  const card = mem ? (graph.memory ?? []).find((m) => m.title === n.label && (m.timestamp ?? null) === (n.timestamp ?? null)) ?? (graph.memory ?? []).find((m) => m.title === n.label) : null;
  const detail = useQuery({ queryKey: [ID, "node", n.id], queryFn: () => rest(`/node?id=${encodeURIComponent(n.id)}`), enabled: !mem, staleTime: 60_000 });
  const rel = data.related(n.id);
  const byId = new Map(data.tracks.map((t) => [t.id, t]));
  const G = data.org.byId[node.t.gid];
  const muted = { color: th.mute, fontSize: 12 };
  return jsxs("div", { style: { position: "absolute", right: 12, top: 44, bottom: 12, width: 320, overflow: "auto", padding: 14, borderRadius: 10,
    background: th.panel, border: `1px solid ${th.line}`, backdropFilter: "blur(8px)" }, children: [
    jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      jsx("span", { style: { flex: "none", width: 10, height: 10, borderRadius: mem ? 2 : 10, transform: mem ? "rotate(45deg)" : "", background: mode === "light" ? G?.color : G?.night } }),
      jsx("strong", { style: { fontSize: 15, wordBreak: "break-word" }, children: n.label }), n.pinned ? jsx("span", { title: "pinned", children: "📌" }) : null] }),
    jsx("div", { style: muted, children: [G?.name, node.t.a[1] !== G?.name ? node.t.a[1] : null, node.t.origin, mem ? null : `${n.useCount ?? 0} uses`, fmtDate(n.timestamp)].filter(Boolean).join(" · ") }),
    jsx("pre", { style: { whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.45, margin: "12px 0", maxHeight: 340, overflow: "auto", fontFamily: "inherit" },
      children: mem ? card?.body ?? n.label : detail.isLoading ? "loading…" : detail.data?.content ? detail.data.content.slice(0, 4000) : "(no preview: enable the plugin's backend)" }),
    rel.length ? jsx("div", { style: { ...muted, margin: "8px 0 4px" }, children: `Linked (${rel.length})` }) : null,
    ...rel.slice(0, 40).map((id) => jsx("button", { key: id, onClick: () => onPick(id), style: { display: "block", width: "100%", textAlign: "left", background: "none", border: 0, padding: "3px 0", color: "inherit", cursor: "pointer", fontSize: 12 },
      children: `${byId.get(id)?.node.kind === "memory" ? "◆" : "●"} ${byId.get(id)?.title ?? id}` })),
  ] });
}

export function AtlasView({ mode, setMode, onClose, height = "100%", settled = 1 }) {
  const th = THEMES[mode];
  const q = useQuery({ queryKey: [ID, "graph"], queryFn: () => rest("/graph"), staleTime: 30_000 });
  const data = useMemo(() => (q.data ? toAtlas(q.data) : null), [q.data]);
  const [sel, setSel] = useState(null);
  const atlas = useRef(null);
  const pick = (id) => setSel(atlas.current?.graph.byId.get(id) ?? null);
  const onSelect = (n) => { if (!n || n.level === 0) { setSel(null); atlas.current?.fitAll(600); } else if (n.level === 4) setSel(n); else { setSel(null); atlas.current?.focus(n.id); } };
  const pill = { display: "flex", alignItems: "center", gap: 5, fontSize: 11, padding: "2px 8px", borderRadius: 99, border: `1px solid ${th.line}`, background: "none", color: "inherit", cursor: "pointer" };
  const top = jsxs("div", { key: "t", style: { position: "absolute", right: 10, top: 8, display: "flex", gap: 6, zIndex: 2 }, children: [
    jsx("button", { "aria-label": `Switch to ${mode === "dark" ? "light" : "dark"} map`, onClick: () => setMode(mode === "dark" ? "light" : "dark"), style: pill, children: mode === "dark" ? "☀" : "☾" }),
    jsx("button", { "aria-label": "Close Memory Atlas", onClick: onClose, style: { ...pill, fontSize: 13 }, children: "✕" }),
  ] });
  let body;
  if (q.isLoading) body = jsx("div", { key: "s", style: { display: "grid", placeItems: "center", height: "100%" }, children: jsx(GlyphSpinner, {}) });
  else if (q.error || !data) body = jsx(EmptyState, { key: "e", title: "Memory Atlas can't reach its backend", description: `Add "${ID}" to plugins.enabled in config.yaml and restart the gateway. (${q.error?.message ?? "no data"})` });
  else if (!data.tracks.length) body = jsx(EmptyState, { key: "e", title: "Nothing learned yet", description: "Skills the agent makes or uses, and the memories it keeps, appear here." });
  else body = [
    jsx(Atlas, { key: "a", data, mode, selected: sel, onSelect, atlasRef: atlas, settled }),
    jsxs("div", { key: "l", style: { position: "absolute", left: 14, top: 10, maxWidth: 280, pointerEvents: "none" }, children: [
      jsxs("div", { style: { fontWeight: 600, fontSize: 14 }, children: ["Memory Atlas ", jsx("span", { style: { color: th.mute, fontWeight: 400 }, children: data.tracks.length })] }),
      jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8, pointerEvents: "auto" }, children: data.groups.map((G) => jsxs("button", {
        key: G.id, onClick: () => { setSel(null); atlas.current?.focus("f:" + G.id); }, style: pill,
        children: [jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: mode === "light" ? G.color : G.night } }), `${G.name} ${G.count}`] })) }),
      jsx("div", { style: { fontSize: 11, color: th.mute, marginTop: 8 }, children: "ring 2 = name family · ring 3 = origin · outward = newer · ringed dot = agent-made" }),
    ] }),
    jsx("div", { key: "r", style: { position: "absolute", left: 12, bottom: 12 }, children: jsx("button", { style: pill, onClick: () => { setSel(null); atlas.current?.fitAll(600); q.refetch(); }, children: "Refresh" }) }),
    sel ? jsx(Card, { key: "c", node: sel, data, graph: q.data, onPick: pick, th, mode }) : null,
  ];
  return jsxs("div", { "data-testid": "memory-atlas", style: { position: "relative", height, minHeight: 0, overflow: "hidden", background: th.bg, color: th.ink, colorScheme: mode }, children: [body, top].flat() });
}

// Opens like the star map: a popup over the app, not a page. It is the host's own Dialog (SDK), so the scrim,
// z-order, focus trap, Esc and outside-click close match every other Hermes popup; only the size is ours.
export function Popup() {
  const open = useOpen();
  const [mode, setModeState] = useState(() => (globalThis.localStorage?.getItem(THEME_KEY) === "light" ? "light" : "dark"));
  const setMode = (m) => { setModeState(m); globalThis.localStorage?.setItem(THEME_KEY, m); };
  const inset = "calc(var(--titlebar-height, 38px) + 0.875rem)";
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
