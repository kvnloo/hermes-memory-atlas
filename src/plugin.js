// Memory Atlas: the Hermes desktop star map's data (learned skills + memories) drawn with the Sound Atlas
// radial renderer. Hub -> category -> origin -> usage -> each skill/memory as a dot; tap a dot for its card
// and its related links, tap a group label to fly into it, pinch/scroll/drag like the music map.
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, EmptyState, GlyphSpinner, PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA, host, useQuery, useTheme } from "@hermes/plugin-sdk";
import { createAtlas } from "../vendor/sound-atlas/atlas.js";
import { toAtlas } from "./memory-org.js";

const ID = "memory-atlas", PATH = "/memory-atlas";
let rest = null; // ctx.rest, bound in register()

const fmtDate = (ts) => (ts ? new Date(ts * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "undated");
const css = (el, name, fb) => getComputedStyle(el).getPropertyValue(name).trim() || fb;

function Atlas({ data, mode, onSelect, selected, atlasRef }) {
  const wrap = useRef(null), canvas = useRef(null);
  useEffect(() => {
    const el = wrap.current;
    const palette = () => {
      const ink = getComputedStyle(el).color;
      return { bg: "transparent", ink, mute: css(el, "--ui-text-tertiary", css(el, "--ui-text-secondary", ink)), dim: css(el, "--ui-text-quaternary", ink),
        line: css(el, "--ui-stroke-secondary", ink), panel: css(el, "--ui-bg-elevated", "transparent") };
    };
    const A = createAtlas({ canvas: canvas.current, palette, onTap: (n) => onSelect(n ?? null) });
    atlasRef.current = A;
    canvas.current.__atlas = A; // handle for the browser test
    return () => { atlasRef.current = null; };
  }, []);
  useEffect(() => { atlasRef.current?.setTheme(mode); }, [mode]);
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
  return jsx("div", { ref: wrap, style: { position: "absolute", inset: 0 }, children: jsx("canvas", { ref: canvas, style: { width: "100%", height: "100%", display: "block", touchAction: "none" } }) });
}

function Card({ node, data, graph, onPick }) {
  const n = node.t.node, mem = n.kind === "memory";
  const card = mem ? (graph.memory ?? []).find((m) => m.title === n.label && (m.timestamp ?? null) === (n.timestamp ?? null)) ?? (graph.memory ?? []).find((m) => m.title === n.label) : null;
  const detail = useQuery({ queryKey: [ID, "node", n.id], queryFn: () => rest(`/node?id=${encodeURIComponent(n.id)}`), enabled: !mem, staleTime: 60_000 });
  const rel = data.related(n.id);
  const byId = new Map(data.tracks.map((t) => [t.id, t]));
  const muted = { color: "var(--ui-text-secondary)", fontSize: 12 };
  return jsxs("div", { style: { position: "absolute", right: 12, top: 12, bottom: 12, width: 320, overflow: "auto", padding: 14, borderRadius: 10,
    background: "var(--ui-bg-elevated, color-mix(in srgb, currentColor 6%, transparent))", border: "1px solid var(--ui-stroke-secondary)", backdropFilter: "blur(8px)" }, children: [
    jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      jsx("span", { style: { width: 10, height: 10, borderRadius: mem ? 2 : 10, transform: mem ? "rotate(45deg)" : "", background: data.org.byId[node.t.gid]?.night } }),
      jsx("strong", { style: { fontSize: 15, wordBreak: "break-word" }, children: n.label }), n.pinned ? jsx("span", { title: "pinned", children: "📌" }) : null] }),
    jsx("div", { style: muted, children: [mem ? (n.memorySource === "profile" ? "About you" : "Agent memory") : data.org.byId[node.t.gid]?.name, mem ? null : `${n.useCount} uses`, node.t.a[1], fmtDate(n.timestamp)].filter(Boolean).join(" · ") }),
    jsx("pre", { style: { whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.45, margin: "12px 0", maxHeight: 340, overflow: "auto" },
      children: mem ? card?.body ?? n.label : detail.isLoading ? "loading…" : detail.data?.content ? detail.data.content.slice(0, 4000) : "(no preview: enable the plugin's backend)" }),
    rel.length ? jsx("div", { style: { ...muted, margin: "8px 0 4px" }, children: `Linked (${rel.length})` }) : null,
    ...rel.slice(0, 40).map((id) => jsx("button", { key: id, onClick: () => onPick(id), style: { display: "block", width: "100%", textAlign: "left", background: "none", border: 0, padding: "3px 0", color: "inherit", cursor: "pointer", fontSize: 12 },
      children: `${byId.get(id)?.node.kind === "memory" ? "◆" : "●"} ${byId.get(id)?.title ?? id}` })),
  ] });
}

function Page() {
  const { resolvedMode } = useTheme();
  const q = useQuery({ queryKey: [ID, "graph"], queryFn: () => rest("/graph"), staleTime: 30_000 });
  const data = useMemo(() => (q.data ? toAtlas(q.data) : null), [q.data]);
  const [sel, setSel] = useState(null);
  const atlas = useRef(null);
  const pick = (id) => setSel(atlas.current?.graph.byId.get(id) ?? null);
  const onSelect = (n) => { if (!n || n.level === 0) { setSel(null); atlas.current?.fitAll(600); } else if (n.level === 4) setSel(n); else { setSel(null); atlas.current?.focus(n.id); } };
  if (q.isLoading) return jsx("div", { style: { display: "grid", placeItems: "center", height: "100%" }, children: jsx(GlyphSpinner, {}) });
  if (q.error || !data) return jsx(EmptyState, { title: "Memory Atlas can't reach its backend", description: `Add "${ID}" to plugins.enabled in config.yaml and restart the gateway. (${q.error?.message ?? "no data"})` });
  if (!data.tracks.length) return jsx(EmptyState, { title: "Nothing learned yet", description: "Skills the agent makes or uses, and the memories it keeps, appear here." });
  return jsxs("div", { "data-testid": "memory-atlas", style: { position: "relative", height: "100%", minHeight: 300, overflow: "hidden" }, children: [
    jsx(Atlas, { data, mode: resolvedMode === "light" ? "light" : "dark", selected: sel, onSelect, atlasRef: atlas }),
    jsxs("div", { style: { position: "absolute", left: 12, top: 12, maxWidth: 260, pointerEvents: "none" }, children: [
      jsxs("div", { style: { fontWeight: 600, fontSize: 14 }, children: ["Memory Atlas ", jsx("span", { style: { color: "var(--ui-text-secondary)", fontWeight: 400 }, children: data.tracks.length })] }),
      jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8, pointerEvents: "auto" }, children: data.groups.map((G) => jsxs("button", {
        key: G.id, onClick: () => { setSel(null); atlas.current?.focus("f:" + G.id); },
        style: { display: "flex", alignItems: "center", gap: 5, fontSize: 11, padding: "2px 7px", borderRadius: 99, border: "1px solid var(--ui-stroke-secondary)", background: "none", color: "inherit", cursor: "pointer" },
        children: [jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: resolvedMode === "light" ? G.color : G.night } }), `${G.name} ${G.count}`] })) }),
      jsx("div", { style: { fontSize: 11, color: "var(--ui-text-secondary)", marginTop: 8 }, children: "ring 2 = origin · ring 3 = uses · outward = newer · ringed dot = agent-made" }),
    ] }),
    jsx("div", { style: { position: "absolute", left: 12, bottom: 12 }, children: jsx(Button, { size: "sm", variant: "ghost", onClick: () => { setSel(null); atlas.current?.fitAll(600); q.refetch(); }, children: "Refresh" }) }),
    sel ? jsx(Card, { node: sel, data, graph: q.data, onPick: pick }) : null,
  ] });
}

export default {
  id: ID,
  name: "Memory Atlas",
  description: "Everything your agent has learned (skills + memories), on the Sound Atlas radial map.",
  register(ctx) {
    rest = (p) => ctx.rest(p);
    ctx.registerMany([
      { id: "page", area: ROUTES_AREA, data: { path: PATH }, render: () => jsx(Page, {}) },
      { id: "nav", area: SIDEBAR_NAV_AREA, data: { path: PATH, label: "Memory Atlas", codicon: "star-full" } },
      { id: "open", area: PALETTE_AREA, data: { id: "memory-atlas.open", label: "Open Memory Atlas", keywords: ["memory", "skills", "learned", "constellation", "star"], run: () => host.navigate(PATH) } },
    ]);
  },
};
