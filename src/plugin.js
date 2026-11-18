// Memory Atlas: the Hermes desktop star map's data (learned skills + memories) drawn with the Sound Atlas
// radial renderer. Hub -> purpose wedge -> name family -> origin -> each skill/memory as a dot. One Sort (Purposes, Time
// on the star map's own axis, Use, Origin) says where a dot sits, its colour and what the chips filter by; the map
// is the filter too (tap a wedge, the rest dims in place),
// watch-it-learn replay, hold-to-read, "since you last looked" and a live pulse when a skill gets used.
// It opens like the star map: a popup card over the app (scrim, Esc / backdrop click / X to close), not a page.
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button, Codicon, Dialog, DialogContent, DialogTitle, EmptyState, GlyphSpinner, PALETTE_AREA, TITLEBAR_AREAS, useQuery } from "@hermes/plugin-sdk";
import { createAtlas } from "../vendor/sound-atlas/atlas.js";
import { haptic, pressRing, HOLD, SLOP, FORCE } from "../vendor/sound-atlas/gestures.js";
import { toAtlas, makeSorts } from "./memory-org.js";
import { PROOF } from "./taxonomy.js";
import archivo from "../assets/fonts/ArchivoBlack-Regular.woff2";
import sans4 from "../assets/fonts/InstrumentSans-Regular.woff2";
import sans7 from "../assets/fonts/InstrumentSans-Bold.woff2";
import serif from "../assets/fonts/InstrumentSerif-Italic.woff2";
import mono from "../assets/fonts/IBMPlexMono-Regular.woff2";

const ID = "memory-atlas";
let rest = null; // ctx.rest, bound in register()

// open/closed, shared by the titlebar button, the palette command and the popup
let isOpen = false;
const subs = new Set();
export const setOpen = (v) => { isOpen = typeof v === "function" ? v(isOpen) : v; subs.forEach((f) => f()); };
const useOpen = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => isOpen);

// The Sound Atlas web app's tokens (style.css :root): line = --line, line2 = --line2 (controls, sheet), ctl = chip
// fill, icon = round icon-button fill, sheet = --panel2. Dark unless the user flips it; the light pair is ours.
const THEMES = {
  dark: { bg: "#0d1112", ink: "#ece8df", off: "#cfcac0", mute: "#8f8a80", line: "#252c2e", line2: "#343c3e", ctl: "rgba(22,28,29,.94)", icon: "rgba(13,17,18,.62)", sheet: "#151a1b", sh: 0.35 },
  light: { bg: "#f4f2ed", ink: "#1b1a17", off: "#3a3833", mute: "#8a857a", line: "#e2ded5", line2: "#d3cec3", ctl: "rgba(251,250,247,.94)", icon: "rgba(244,242,237,.72)", sheet: "#fbfaf7", sh: 0.1 },
};
// Sound Atlas's faces (OFL, assets/fonts, Latin subset), under the exact names atlas.js draws its canvas labels with
const F = { sans: "'Instrument Sans', system-ui, sans-serif", mono: "'IBM Plex Mono', ui-monospace, monospace", brand: "'Archivo Black', sans-serif", serif: "'Instrument Serif', Georgia, serif" };
let fontsP = null;
const loadFonts = () => (fontsP ??= typeof FontFace === "undefined" ? Promise.resolve() : Promise.all([
  ["Archivo Black", archivo, {}], ["Instrument Sans", sans4, { weight: "400" }], ["Instrument Sans", sans7, { weight: "600 700" }],
  ["Instrument Serif", serif, { style: "italic" }], ["IBM Plex Mono", mono, {}],
].map(([f, u, d]) => new FontFace(f, `url(${u})`, d).load().then((x) => document.fonts.add(x)).catch(() => null))));
// one control language, from the reference rail: 28 px, radius 9, line2 border, filled, 600 12px Instrument Sans
const tokens = (th) => {
  // border longhands: React unsetting borderColor beside a `border` shorthand leaves currentColor, a white ring on unpicked chips
  const ctl = { boxSizing: "border-box", height: 28, flex: "none", display: "inline-flex", alignItems: "center", gap: 5, padding: "0 8px", borderRadius: 9, lineHeight: 1,
    borderWidth: 1, borderStyle: "solid", borderColor: th.line2, background: th.ctl, boxShadow: `0 2px 8px rgba(0,0,0,${th.sh})`, font: `600 12px ${F.sans}`, color: th.off, cursor: "pointer", whiteSpace: "nowrap" };
  return {
    ctl, on: (b) => (b ? { ...ctl, background: th.ink, borderColor: th.ink, color: th.bg } : ctl),
    icon: { boxSizing: "border-box", width: 32, height: 32, padding: 0, display: "grid", placeItems: "center", borderRadius: 16, background: th.icon, border: `1px solid ${th.line}`, color: th.mute, cursor: "pointer" },
    key: { flex: "none", font: `9px ${F.mono}`, letterSpacing: ".1em", textTransform: "uppercase", color: th.mute },
    count: { font: `9px ${F.mono}`, color: th.mute },
    sep: { flex: "none", width: 1, alignSelf: "stretch", margin: "7px 2px", background: th.line2 },
    meta: { font: `11px/1.5 ${F.mono}`, color: th.mute },
    fadeR: { maskImage: "linear-gradient(90deg, #000 calc(100% - 64px), transparent)", WebkitMaskImage: "linear-gradient(90deg, #000 calc(100% - 64px), transparent)" },
    fade: { maskImage: "linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 24px), transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 24px), transparent)" },
    sheet: { boxSizing: "border-box", borderRadius: 20, background: th.sheet, border: `1px solid ${th.line2}`, boxShadow: `0 -18px 50px rgba(0,0,0,${th.sh + 0.1})` },
  };
};
const svgI = (d) => jsx("svg", { viewBox: "0 0 20 20", width: 16, height: 16, "aria-hidden": true, children: jsx("path", { d, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }) });
const ICON = {
  refresh: "M15.5 7.5A6 6 0 1 0 16 11M16 3.5v4h-4", close: "M5 5l10 10M15 5L5 15",
  sun: "M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1.1 1.1M14.6 14.6l1.1 1.1M4.3 15.7l1.1-1.1M14.6 5.4l1.1-1.1",
  moon: "M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5z",
};
// Skill bodies are markdown: headings become small caps lines, emphasis marks go, the rest stays as written.
const mdLines = (txt, th) => txt.replace(/^---\n[\s\S]*?\n---\n*/, "").slice(0, 4000).split("\n").map((l, i) => {
  const h = l.match(/^#{1,6}\s+(.*)/), t = (h ? h[1] : l).replace(/\*\*|__|`/g, "");
  return h ? jsx("div", { key: i, style: { font: `600 12px ${F.sans}`, color: th.ink, margin: "10px 0 2px" }, children: t }) : jsx("div", { key: i, style: { minHeight: "0.7em" }, children: t });
});
const THEME_KEY = "memory-atlas.theme", SEEN_KEY = "memory-atlas.seen";
const fmtDate = (ts) => (ts ? new Date(ts * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "undated");
const narrowQ = () => globalThis.matchMedia?.("(max-width: 600px)").matches ?? false;

// Time view: centre the hub and leave room for the wedge names outside the rim (they read sideways, so width needs more).
// (the free region already excludes the legend, bottom bar and card, so the hub sits in what is left)
const fitTime = (A, ms) => { const r = A.region, h = A.graph.byId.get("f:" + A.graph.root.children[0]?.feel), R = h ? Math.hypot(h.x, h.y) : A.graph.R4;
  A.flyCam({ x: 0, y: 0, s: Math.max(0.05, Math.min((r.w / 2 - 78) / R, (r.h / 2 - 22) / R)) }, ms); };
// The free map: the canvas less the chrome drawn over it (legend above, rail below, card at the side or bottom).
const freeRegion = (canvas, chrome) => {
  const c = canvas.getBoundingClientRect(), rect = (k) => chrome.current[k]?.getBoundingClientRect(), L = rect("legend"), B = rect("bar"), K = rect("card"), phone = chrome.current.narrow;
  // on a phone the rail rides above the sheet, so the map ends at whichever is higher
  const top = L ? L.bottom - c.top + 8 : 0, bot = Math.min(B ? B.top - c.top - 8 : c.height, K && phone ? K.top - c.top - 8 : c.height), right = K && !phone ? K.left - c.left - 8 : c.width;
  return { x: 0, y: top, w: Math.max(80, right), h: Math.max(80, bot - top) };
};
function Atlas({ data, sort, mode, lens, lit, onSelect, onHold, selected, atlasRef, settled, chrome }) {
  const canvas = useRef(null), rings = useRef(null), fitted = useRef(null);
  useEffect(() => {
    // our 400-dot graph sits on the renderer's smallest world (R4 floor), so it is drawn at ~2x Sound Atlas's zoom:
    // thinner strokes bring its lines back to the reference's hairlines, family names wait until you zoom in
    const A = createAtlas({ canvas: canvas.current, region: () => freeRegion(canvas.current, chrome), stroke: 0.55, famLabelS: 0.62, declutter: true, node: 0.5,
      onTap: (n) => onSelect.current(n ?? null), onHold: (...a) => onHold.current(...a) });
    atlasRef.current = A;
    canvas.current.__atlas = A; // handle for the browser test
    loadFonts().then(() => atlasRef.current?.setTheme(chrome.current.mode)); // the canvas caches its labels: redraw once the faces are in
    return () => { atlasRef.current = null; };
  }, []);
  useEffect(() => { atlasRef.current?.setTheme(mode); }, [mode]);
  // atlas.js sizes its canvas from getBoundingClientRect, which the host dialog's zoom-in animation scales, and
  // ResizeObserver ignores the transform ending: re-measure once the popup settles, then fit the overview to it.
  useEffect(() => { const A = atlasRef.current; if (!A || !settled) return; A.resize(); if (!selected) A.fitAll(0); }, [settled]);
  // a refetch (live pulse) re-files the same dots without moving the camera; a new sort refiles them (every dot glides
  // to its new wedge: the same memories, regrouped) and re-fits
  useEffect(() => { const A = atlasRef.current; if (!A) return; A.setTracks(data.tracks, sort.org); if (fitted.current !== sort.id) { fitted.current = sort.id; sort.id === "time" ? fitTime(A, 700) : A.fitAll(700); } }, [data, sort]);
  useEffect(() => { atlasRef.current?.setLens(lens); }, [lens]);
  useEffect(() => {
    const A = atlasRef.current; if (!A) return;
    if (selected?.level === 4) {
      const rel = data.related(selected.id), me = selected.t, byId = A.graph.byId;
      // strongest to its own family, then its wedge, faintest across the wheel
      A.setLinks(selected.id, rel.map((id) => { const t = byId.get(id)?.t; return { id, w: !t ? 0.35 : t.gid === me.gid && t.a[1] === me.a[1] ? 1 : t.gid === me.gid ? 0.6 : 0.35 }; }));
      A.setLit([selected.id, ...rel]);
      A.focus(selected.id);
    } else { A.setLinks(null); A.setLit(lit); }
  }, [selected, data, lit]);
  // Time view: the star map's date rings, drawn over the canvas and kept on the camera each frame it moves
  useEffect(() => {
    if (sort.id !== "time") return;
    let raf = 0, key = "";
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const A = atlasRef.current, svg = rings.current; if (!A || !svg) return;
      const o = A.screenOf("root"), s = A.cam.s, R = A.graph.timeRings ?? [], k = `${o?.x}|${o?.y}|${s}|${R.length}|${mode}`;
      if (!o || k === key) return; key = k;
      const c = THEMES[mode].mute;
      svg.innerHTML = R.map(({ r, label }) => `<circle cx="${o.x}" cy="${o.y}" r="${r * s}" fill="none" stroke="${c}" stroke-opacity=".28" stroke-dasharray="2 5"/>` +
        `<text x="${o.x}" y="${o.y - r * s - 4}" fill="${c}" font-size="10" font-family="IBM Plex Mono, monospace" text-anchor="middle" opacity=".8">${label}</text>`).join("");
    };
    tick();
    return () => { cancelAnimationFrame(raf); if (rings.current) rings.current.innerHTML = ""; };
  }, [sort.id, mode]);
  return [
    jsx("canvas", { key: "c", ref: canvas, style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "none" } }),
    jsx("svg", { key: "r", ref: rings, "data-testid": "time-rings", style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } }),
  ];
}

// a dot's word in the current sort ("Often", "Taught") leads its card's key; under Purpose the key already starts with it
const wordOf = (S, t) => (S && S.id !== "purpose" ? S.groups.find((G) => G.id === S.of(t))?.name : null);
function Card({ node, data, graph, onPick, th, mode, narrow, cardRef, S, lens }) {
  const n = node.t.node, mem = n.kind === "memory";
  const card = mem ? (graph.memory ?? []).find((m) => m.title === n.label && (m.timestamp ?? null) === (n.timestamp ?? null)) ?? (graph.memory ?? []).find((m) => m.title === n.label) : null;
  const detail = useQuery({ queryKey: [ID, "node", n.id], queryFn: () => rest(`/node?id=${encodeURIComponent(n.id)}`), enabled: !mem, staleTime: 60_000 });
  const rel = data.related(n.id);
  const byId = new Map(data.tracks.map((t) => [t.id, t]));
  const G = data.org.byId[node.t.gid];
  const T = tokens(th), hue = (g) => (mode === "light" ? g?.color : g?.night);
  // the card's dots wear the colour they have on the map in this sort (gold under Use), not always the purpose hue
  const dotOf = (t) => (!t ? null : lens ? lens(t) : hue(S ? S.org.byId[S.of(t)] : data.org.byId[t.gid]));
  const place = narrow ? { left: 8, right: 8, bottom: 8, height: "46%" } : { right: 14, top: 10, bottom: 10, width: 400 };
  const body = mem ? card?.body ?? n.label : detail.isLoading ? "loading…" : detail.data?.content ?? "(no preview: enable the plugin's backend)";
  return jsxs("div", { ref: cardRef, "data-testid": "card", style: { position: "absolute", ...place, ...T.sheet, zIndex: 3, overflow: "auto", padding: "16px 18px", font: `13px/1.45 ${F.sans}` }, children: [
    jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      jsx("span", { style: { flex: "none", width: 9, height: 9, borderRadius: mem ? 2 : 9, transform: mem ? "rotate(45deg)" : "", background: dotOf(node.t) } }),
      jsx("span", { style: T.key, children: [wordOf(S, node.t), G?.name, node.t.a[1] !== G?.name ? node.t.a[1] : null].filter(Boolean).join(" · ") }),
      n.pinned ? jsx("span", { title: "pinned", style: T.key, children: "· pinned" }) : null,
      PROOF.test(n.id) ? jsx("span", { title: "a skill that proves things (reviews, gates, receipts, qualification)", style: { ...T.key, border: `1px solid ${th.line2}`, borderRadius: 9, padding: "3px 7px" }, children: "proof skill" }) : null] }),
    jsx("strong", { style: { display: "block", margin: "8px 0 6px", font: `italic 400 24px/1.1 ${F.serif}`, color: th.ink, wordBreak: "break-word" }, children: n.label }),
    jsx("div", { style: T.meta, children: [S?.id === "origin" ? null : node.t.origin, mem ? `saved ${fmtDate(n.timestamp)}` : `${n.useCount ?? 0} ${n.useCount === 1 ? "use" : "uses"}`].filter(Boolean).join(" · ") }),
    mem ? null : jsx("div", { style: T.meta, children: `learned ${fmtDate(n.createdAt ?? n.timestamp)} · last active ${fmtDate(n.timestamp)}` }),
    n.description ? jsx("div", { style: { margin: "12px 0 0", color: th.ink }, children: n.description }) : null,
    jsx("div", { "data-testid": "card-body", style: { margin: "12px 0", paddingTop: 10, borderTop: `1px solid ${th.line}`, fontSize: 12, color: mem ? th.ink : th.off, maxHeight: 340, overflow: "auto", overflowWrap: "anywhere" }, children: mdLines(body, th) }),
    rel.length ? jsx("div", { style: { ...T.key, margin: "4px 0 6px" }, children: `Linked · ${rel.length}` }) : null,
    ...rel.slice(0, 40).map((id) => { const t = byId.get(id);
      return jsxs("button", { key: id, onClick: () => onPick(id), style: { display: "flex", alignItems: "center", gap: 8, width: "100%", textAlign: "left", background: "none", border: 0, borderTop: `1px solid ${th.line}`, padding: "7px 0", color: th.off, cursor: "pointer", font: `13px ${F.sans}` },
        children: [jsx("span", { style: { flex: "none", width: 7, height: 7, borderRadius: t?.node.kind === "memory" ? 1.5 : 7, transform: t?.node.kind === "memory" ? "rotate(45deg)" : "", background: dotOf(t) } }), t?.title ?? id] }); }),
  ] });
}

// What changed since this map was last closed (localStorage): new = first seen after it, used = active after it.
// --- Sort: Sound Atlas's Sort pill and menu (app.js openSort / bloom, style.css .sortbtn / .sortmenu) -------------------
// The pill names the sort in the sort's own colours (Purpose letter by letter in wheel order, like "Emotions"; the
// others as their colour key). Tap: the menu opens and stays. Hold and slide: it opens under the finger, each row lights
// as you cross it, let go to choose. A chosen row's colour bleeds out of its coloured subtext and becomes its glass
// fill; the menu folds once the fill has landed, then every dot glides to its new wedge.
const AWAY = 24;
// Touch feel is Sound Atlas's own gestures.js (vendored): one haptic word per meaning (touch = a row crossed, press =
// a hold fired, keep = a choice committed), a weaker word never cuts a stronger one, iOS gets its system tick, and one
// ring grows under a held finger in the colour of what is held.
const hsl = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, H = !d ? 0 : M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [Math.round(((H * 60) + 360) % 360), s, l]; };
const lift = (h) => { const [H, S, L] = hsl(h); return `hsl(${H},${Math.round(S * 100)}%,${Math.round(Math.max(0.64, L) * 100)}%)`; }; // text on the dark rail: darkest stops still read
const stopsOf = (S, night) => S.groups.map((G) => (night ? lift(G.night) : G.color));
const inkOf = (S, night) => { const c = stopsOf(S, night); return `linear-gradient(90deg,${(c.length > 1 ? c : [c[0], c[0]]).join(",")})`; };
const glowOf = (S) => { const c = stopsOf(S, 1); return c[Math.floor(c.length / 2)]; };
const CSS = `
body>.press[aria-hidden=true]{--c:#5fd3dc;position:fixed;left:-36px;top:-36px;width:72px;height:72px;border-radius:50%;z-index:2147483000;pointer-events:none;opacity:0;
  border:2px solid var(--c);box-shadow:0 0 24px color-mix(in srgb,var(--c) 45%,transparent),inset 0 0 18px color-mix(in srgb,var(--c) 30%,transparent);transform:scale(.3)}
body>.press[aria-hidden=true].arm{animation:ma-press-arm .42s cubic-bezier(.3,.7,.3,1) forwards}
body>.press[aria-hidden=true].on{animation:ma-press-on .28s cubic-bezier(.34,1.56,.64,1) forwards}
body>.press[aria-hidden=true].out{animation:ma-press-out .22s ease-out forwards}
@keyframes ma-press-arm{from{opacity:0;transform:scale(.3)}to{opacity:.75;transform:scale(.85)}}
@keyframes ma-press-on{from{opacity:.75;transform:scale(.85)}to{opacity:1;transform:scale(1.12)}}
@keyframes ma-press-out{from{opacity:.6}to{opacity:0;transform:scale(1.5)}}
.ma-root{--ease:cubic-bezier(.2,.8,.2,1);--spring:cubic-bezier(.34,1.56,.64,1)}
.ma-root .ma-chip{transition:transform .2s var(--spring)}
.ma-root .ma-chip:active{transform:scale(.97)}
@media (prefers-reduced-motion:reduce){.ma-root *,.ma-root *::before,.ma-root *::after,.ma-menu,.ma-menu *::after,body>.press[aria-hidden=true]{animation:none!important;transition-duration:.01ms!important}}
.ma-root .lensink{background:var(--lens);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.ma-sort{flex:none;display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px 0 10px;border-radius:9px;border:1px solid var(--rim);background:var(--pill);color:var(--ink);
  box-shadow:0 4px 14px rgba(0,0,0,var(--sh2));-webkit-touch-callout:none;user-select:none;touch-action:pan-x;transition:transform .25s var(--spring);cursor:pointer;font:inherit}
.ma-sort .sk{font:9px 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.ma-sort b{font:700 12px 'Instrument Sans',sans-serif}
.ma-sort svg{width:10px;height:10px;transition:transform .25s var(--ease)}
.ma-sort:active,.ma-sort.arming{transform:scale(.94)}
.ma-sort.open svg{transform:rotate(180deg)}
.ma-menu{position:absolute;left:0;bottom:calc(100% + 2px);min-width:210px;padding:5px;border-radius:14px;background:var(--menu);border:1px solid var(--line2);z-index:6;
  box-shadow:0 18px 44px rgba(0,0,0,var(--sh3));transform-origin:18px 100%;opacity:0;transform:scale(.86) translateY(8px);transition:opacity .16s var(--ease),transform .26s var(--spring)}
.ma-menu.on{opacity:1;transform:none}
.ma-menu button{display:flex;align-items:baseline;justify-content:space-between;gap:12px;width:100%;padding:9px 10px;border:0;border-radius:9px;background:none;color:var(--ink);text-align:left;cursor:pointer;
  transition:background .12s,transform .2s var(--spring);position:relative;overflow:hidden;isolation:isolate;font:inherit}
.ma-menu button>*{position:relative;z-index:1}
.ma-menu button b{font:600 14px 'Instrument Sans',sans-serif}
.ma-menu button small{font:10px 'IBM Plex Mono',monospace;color:var(--mute);white-space:nowrap}
.ma-menu button.on b::after{content:" \\2713";color:var(--acc)}
.ma-menu .fill{position:absolute;inset:0;z-index:0;border-radius:inherit;background:var(--fill);opacity:0;transform-origin:0 0;pointer-events:none;transition:transform .38s cubic-bezier(.3,.8,.2,1),opacity .1s linear}
.ma-menu button.lit .fill{opacity:1}
.ma-menu button:not(.lit) .fill{transition:opacity .18s var(--ease)}
.ma-menu button.still .fill{transition:none}
.ma-menu .bleed{position:absolute;z-index:1;font:10px 'IBM Plex Mono',monospace;white-space:nowrap;filter:blur(2.5px);opacity:0;pointer-events:none;transform-origin:50% 50%}
.ma-menu button.bleeding .bleed{animation:ma-bleed .42s cubic-bezier(.2,.7,.2,1) both}
@keyframes ma-bleed{0%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(1.7,2.6)}}
.ma-menu button::after{content:"";position:absolute;inset:0;z-index:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s var(--ease);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.9) 22%,rgba(255,255,255,.9) 70%,transparent) 12px 2px/calc(100% - 24px) 1px no-repeat,
    radial-gradient(110% 80% at 24% -28%,rgba(255,255,255,.72),rgba(255,255,255,0) 62%),
    linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,.06) 46%,rgba(0,0,0,0) 54%,rgba(0,0,0,.06) 80%,rgba(255,255,255,.2));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.8),inset 0 -1px 1px rgba(255,255,255,.25),inset 0 -6px 10px -6px rgba(0,0,0,.25),inset 0 0 0 1px rgba(255,255,255,.2)}
.ma-menu button.lit::after{opacity:1}
.ma-menu button.lit{box-shadow:0 6px 18px rgba(0,0,0,.35),0 9px 22px -7px color-mix(in srgb,var(--glow) 65%,transparent);transition:background .12s,transform .3s var(--spring),box-shadow .3s}
.ma-menu button.hot{transform:scale(1.03)}
.ma-menu.picking button.on:not(.hot) .fill,.ma-menu.picking button.on:not(.hot)::after{opacity:.28}
.ma-menu.picking button.on:not(.hot){box-shadow:none}
.ma-menu button.inked b,.ma-menu button.inked b::after{color:#0d1112}
.ma-menu button.inked small.lensink{background:none;-webkit-text-fill-color:#0d1112;color:#0d1112;font-weight:600}
.ma-menu.picking button.on:not(.hot) b,.ma-menu.picking button.on:not(.hot) b::after{color:var(--ink)}
.ma-menu.picking button.on:not(.hot) small.lensink{background:var(--lens);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
`;
const useCss = () => useEffect(() => { if (document.getElementById("memory-atlas-css")) return; const el = document.createElement("style"); el.id = "memory-atlas-css"; el.textContent = CSS; document.head.appendChild(el); }, []);
const SORT_VARS = { dark: { "--pill": "rgba(22,28,29,.96)", "--rim": "rgba(236,232,223,.55)", "--menu": "#1b2223", "--acc": "#5fd3dc", "--sh2": ".5", "--sh3": ".6" },
  light: { "--pill": "rgba(251,250,247,.97)", "--rim": "rgba(27,26,23,.45)", "--menu": "#fbfaf7", "--acc": "#2b8a93", "--sh2": ".14", "--sh3": ".18" } };
function SortName({ S, night }) {
  if (S.id !== "purpose") return jsx("b", { "data-testid": "sort-name", className: "lensink", style: { "--lens": inkOf(S, night) }, children: S.name });
  // one letter per wedge in wheel order ("Purposes" has 8, like "Emotions"); spread if the counts ever differ so every hue shows
  const c = stopsOf(S, night), L = S.name.length;
  return jsx("b", { "data-testid": "sort-name", children: [...S.name].map((ch, i) => jsx("span", { style: { color: c[L === c.length ? i : Math.round(i * (c.length - 1) / Math.max(1, L - 1))] }, children: ch }, i)) });
}
function SortPill({ sorts, S, onPick, night, acc }) {
  const [open, setOpen] = useState(null); // null | { held }
  const btn = useRef(null), menu = useRef(null), sm = useRef({ down: false, fired: false, hot: null, x: 0, y: 0, t: 0 });
  const bloom = (b, still = false) => { // layout px, not rects: the menu is still scaling in as it opens
    const f = b.querySelector(".fill"), sub = b.querySelector("small"), bl = b.querySelector(".bleed"), W = b.offsetWidth, H = b.offsetHeight; if (!f || !sub) return;
    const sx = sub.offsetLeft - 2, sy = sub.offsetTop - 1, sw = sub.offsetWidth + 4, sh = sub.offsetHeight + 2;
    if (bl) Object.assign(bl.style, { left: `${sub.offsetLeft}px`, top: `${sub.offsetTop}px` });
    clearTimeout(b._ink); b.classList.remove("lit", "inked", "bleeding"); b.classList.toggle("still", still);
    f.style.transform = still ? "" : `translate(${sx}px, ${sy}px) scale(${(sw / W).toFixed(4)}, ${(sh / H).toFixed(4)})`;
    void f.offsetWidth; f.style.transform = ""; b.classList.add("lit");
    if (still) b.classList.add("inked"); else { b.classList.add("bleeding"); b._ink = setTimeout(() => b.classList.contains("lit") && b.classList.add("inked"), 150); }
  };
  const light = (b) => { const m = sm.current; if (b === m.hot) return; m.hot?.classList.remove("hot", "lit", "inked"); m.hot = b;
    menu.current?.classList.toggle("picking", !!b && !b.classList.contains("on")); if (b) { b.classList.add("hot"); if (!b.classList.contains("on")) bloom(b); haptic("touch"); } };
  const close = () => { sm.current.hot = null; menu.current?.classList.remove("on"); setTimeout(() => setOpen((o) => (o?.closing ? null : o)), 180); setOpen((o) => (o ? { ...o, closing: true } : o)); };
  const choose = (b) => setTimeout(() => { close(); if (b.dataset.sort !== S.id) { haptic("keep"); onPick(b.dataset.sort); } }, 260); // let the fill land before the menu folds
  useEffect(() => { // mount: the chosen row sits filled with no motion, then the menu scales in from the pill
    if (!open || open.closing || !menu.current) return; const on = menu.current.querySelector("button.on"); if (on) bloom(on, true);
    void menu.current.offsetWidth; menu.current.classList.add("on");
    const out = (e) => { if (!e.target.closest?.(".ma-menu, .ma-sort")) close(); }; document.addEventListener("pointerdown", out, true);
    return () => document.removeEventListener("pointerdown", out, true);
  }, [open?.closing, !!open]);
  const away = (x, y) => { const d = (el) => { const r = el?.getBoundingClientRect(); return r ? Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) : 1e9; }; return Math.min(d(menu.current), d(btn.current)) > AWAY; };
  const disarm = () => { const m = sm.current; m.down = false; clearTimeout(m.t); clearTimeout(m.a); pressRing.hide(); btn.current?.classList.remove("arming"); };
  const fire = () => { const m = sm.current; clearTimeout(m.t); m.fired = true; haptic("press"); pressRing.fire(); setOpen({ held: true }); };
  const down = (e) => { if (e.button > 0) return; const m = sm.current; Object.assign(m, { down: true, fired: false, x: e.clientX, y: e.clientY, p0: e.pressure }); btn.current.setPointerCapture?.(e.pointerId); btn.current.classList.add("arming");
    m.a = setTimeout(() => m.down && pressRing.arm(m.x, m.y, acc), 110); m.t = setTimeout(fire, HOLD); };
  const move = (e) => { const m = sm.current; if (!m.down) return;
    // pressed harder, where the screen reports pressure: fire now
    if (!m.fired && e.pointerType !== "mouse" && m.p0 > 0 && e.pressure - m.p0 > FORCE) fire();
    if (m.fired) { if (away(e.clientX, e.clientY)) { disarm(); return close(); } light(document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".ma-menu [data-sort]") ?? null); }
    else if (Math.hypot(e.clientX - m.x, e.clientY - m.y) > SLOP) disarm(); }; // a scroll of the rail, not a press
  const up = (e) => { const m = sm.current; if (!m.down) return; const fired = m.fired; disarm();
    if (fired) { if (m.hot) choose(m.hot); return; } // let go on nothing: the menu stays for a tap
    if (e.type === "pointercancel" || Math.hypot(e.clientX - m.x, e.clientY - m.y) > SLOP) return;
    if (open && !open.closing) return close(); haptic("touch"); setOpen({ held: false }); };
  return jsxs("div", { style: { position: "relative", flex: "none" }, children: [
    jsxs("button", { ref: btn, "data-testid": "sort", className: `ma-sort${open && !open.closing ? " open" : ""}`, "aria-haspopup": "menu", "aria-expanded": !!open && !open.closing, "aria-label": `Sort the atlas by (now ${S.name})`,
      onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onContextMenu: (e) => e.preventDefault(),
      children: [jsx("span", { className: "sk", children: "Sort" }), jsx(SortName, { S, night }),
        jsx("svg", { viewBox: "0 0 10 10", "aria-hidden": true, children: jsx("path", { d: "M2 6.5 5 3.5l3 3", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" }) })] }),
    open ? jsx("div", { ref: menu, className: "ma-menu", role: "menu", onPointerDown: (e) => { const b = e.target.closest("[data-sort]"); if (b) light(b); },
      onClick: (e) => { const b = e.target.closest("[data-sort]"); if (!b) return; if (b !== sm.current.hot) light(b); choose(b); },
      children: sorts.map((X) => { const ink = inkOf(X, 1), txt = inkOf(X, night);
        return jsxs("button", { role: "menuitemradio", "aria-checked": X.id === S.id, "data-sort": X.id, className: X.id === S.id ? "on" : "", style: { "--fill": ink, "--glow": glowOf(X), "--lens": txt },
          children: [jsx("i", { className: "fill" }), jsx("i", { className: "bleed lensink", "aria-hidden": true, style: { "--lens": ink }, children: X.legend }), jsx("b", { children: X.name }), jsx("small", { className: "lensink", children: X.legend })] }, X.id); }) }) : null,
  ] });
}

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
  const [sortId, setSortId] = useState("purpose");
  // the filter, in the sort's language: chips (and hubs, when the hubs are the sort's groups) pick groups; in Time the
  // hubs are purpose wedges, so a hub tap there picks a purpose instead
  const [areas, setAreas] = useState(() => new Set());
  const [wedges, setWedges] = useState(() => new Set());
  const [since, setSince] = useState(false);
  const [proof, setProof] = useState(false); // the Proof skills pin: kept across sorts, like Since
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
  const sorts = useMemo(() => (data ? makeSorts(data) : null), [data]);
  const S = sorts?.find((x) => x.id === sortId) ?? sorts?.[0];
  // colour is the sort: its ring-1 groups carry their own hues, except Time, whose wedges are purposes but whose dots glow by recency
  const lens = useMemo(() => (S?.color ? S.color(night) : null), [S, night]);
  useCss();
  // the pulse glows the hub the dot sits under in the current sort
  const sortRef = useRef(null); sortRef.current = S;

  // live pulse: a refetch that shows a skill used since the last one glows its wedge and names it
  useEffect(() => {
    if (!data) return;
    const was = prev.current; prev.current = new Map(data.tracks.map((t) => [t.id, `${t.node.timestamp}|${t.node.useCount}`]));
    if (!was) return;
    const hot = data.tracks.filter((t) => was.get(t.id) !== prev.current.get(t.id));
    if (!hot.length) return;
    const t = hot.sort((a, b) => (b.node.timestamp ?? 0) - (a.node.timestamp ?? 0))[0];
    setPulse({ t, n: hot.length }); atlas.current?.setGlow(sortRef.current?.hubOf(t) ?? t.gid);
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
    if (areas.size) xs = xs.filter((t) => areas.has(S.of(t)));
    if (wedges.size) xs = xs.filter((t) => wedges.has(t.gid));
    if (since && delta) { const s = new Set(delta.ids); xs = xs.filter((t) => s.has(t.id)); }
    if (proof) xs = xs.filter((t) => PROOF.test(t.id));
    if (replay) xs = xs.filter((t) => t.born <= replay.t);
    return xs.length === data.tracks.length && !replay ? null : xs.map((t) => t.id);
  }, [data, S, areas, wedges, since, proof, delta, replay?.t]);

  // a new sort is a new vocabulary: the old picks don't exist in it, so the filter lets go as the dots refile
  const setSort = (id) => { setSel(null); setAreas(new Set()); setWedges(new Set()); setSortId(id); };
  const flip = (set, id) => { const n = new Set(set); n.has(id) ? n.delete(id) : n.add(id); return n; };
  const toggleArea = (id) => setAreas((s) => flip(s, id));
  const pick = (id) => setSel(atlas.current?.graph.byId.get(id) ?? null);
  const onSelect = useRef(null), onHold = useRef(null);
  // the map is the filter: tap a wedge to keep it lit (tap again to let it go), the hub to clear, a family to fly in
  onSelect.current = (n) => {
    if (!n || n.level === 0) { setSel(null); if (n) { setAreas(new Set()); setWedges(new Set()); } atlas.current?.fitAll(600); }
    else if (n.level === 4) setSel(n);
    else if (n.level === 1) { setSel(null); S.hubSort === S.id ? toggleArea(n.feel) : setWedges((w) => flip(w, n.feel)); atlas.current?.focus(n.id); }
    else { setSel(null); atlas.current?.focus(n.id); }
  };
  // hold to read: press and slide (the atlas's loupe spreads the dots), a card follows; let go to open it
  // the card stays on the last dot read while the finger crosses empty space, so letting go opens what you just read
  const peeked = useRef(null);
  onHold.current = (phase, n, x, y) => {
    const r = box.current?.getBoundingClientRect();
    // the ring under the finger wears the held dot's colour in the current sort
    const tone = n?.level === 4 ? (lens?.(n.t) ?? hue(S.groups.find((G) => G.id === S.of(n.t)) ?? S.groups[0])) : n ? hue(S.org.byId[n.feel]) ?? th.ink : null;
    // as in Sound Atlas: a held dot reads (press); a held hub or ring does what its tap does (filter or zoom) with keep;
    // the centre just lets the ring go, so a hold never buzzes for an action that doesn't come
    if (phase === "fire" && n?.level !== 4) { pressRing.hide(); if (n?.level > 0) { haptic("keep"); onSelect.current(n); } return; }
    if (phase === "arm") pressRing.arm(x, y, tone); else if (phase === "fire") { haptic("press"); pressRing.fire(tone); } else if (phase === "move") pressRing.move(x, y); else pressRing.hide();
    if ((phase === "fire" || phase === "move") && n?.level === 4 && r) { peeked.current = n; setPeek({ n, x: x - r.left, y: y - r.top, w: r.width, h: r.height }); }
    else if (phase === "end") { const m = n?.level === 4 ? n : peeked.current; peeked.current = null; setPeek(null); if (m) setSel(m); }
    else if (phase === "cancel") { peeked.current = null; setPeek(null); }
  };

  const T = tokens(th), hue = (G) => G && (mode === "light" ? G.color : G.night);
  // the free map is what the chrome leaves: atlas.js reads these rects for its camera, fits and edge tags
  const chrome = useRef({}); chrome.current.narrow = narrow; chrome.current.mode = mode;
  const at = (k) => (el) => { chrome.current[k] = el; };
  const top = jsxs("div", { key: "t", style: { position: "absolute", right: sel && !narrow ? 428 : 14, top: 10, display: "flex", gap: 10, zIndex: 4 }, children: [
    jsx("button", { "aria-label": "Refresh", title: "Refresh", onClick: () => { setSel(null); q.refetch(); }, style: T.icon, children: svgI(ICON.refresh) }),
    jsx("button", { "aria-label": `Switch to ${mode === "dark" ? "light" : "dark"} map`, title: `${mode === "dark" ? "Light" : "Dark"} map`, onClick: () => setMode(mode === "dark" ? "light" : "dark"), style: T.icon, children: svgI(mode === "dark" ? ICON.sun : ICON.moon) }),
    jsx("button", { "aria-label": "Close Memory Atlas", title: "Close (Esc)", onClick: onClose, style: T.icon, children: svgI(ICON.close) }),
  ] });
  let body;
  if (q.isLoading && !q.data) body = jsx("div", { key: "s", style: { display: "grid", placeItems: "center", height: "100%" }, children: jsx(GlyphSpinner, {}) });
  else if (q.error || !data) body = jsx(EmptyState, { key: "e", title: "Memory Atlas can't reach its backend", description: `Add "${ID}" to plugins.enabled in config.yaml and restart the gateway. (${q.error?.message ?? "no data"})` });
  else if (!data.tracks.length) body = jsx(EmptyState, { key: "e", title: "Nothing learned yet", description: "Skills the agent makes or uses, and the memories it keeps, appear here." });
  else {
    const N = data.tracks.length, shown = lit ? lit.length : N;
    const peekText = peek && (peek.n.t.node.description || (peek.n.t.node.kind === "memory" ? peek.n.t.node.label : ""));
    // the brand dot is the current sort's colour wheel
    const wheel = `conic-gradient(${S.groups.map((G) => hue(G)).concat(hue(S.groups[0])).join(",")})`;
    body = [
      jsx(Atlas, { key: "a", data, sort: S, mode, lens, lit, selected: sel, onSelect, onHold, atlasRef: atlas, settled, chrome }),
      // header: brand + count, and what is happening now (the live pulse)
      jsxs("div", { key: "l", ref: at("legend"), style: { position: "absolute", left: 14, top: 10, right: sel && !narrow ? 428 : 14, zIndex: 2, pointerEvents: "none" }, children: [
        jsxs("div", { style: { display: "flex", alignItems: "center", gap: 7, height: 32, marginRight: 130 }, children: [
          jsx("span", { style: { flex: "none", width: 11, height: 11, borderRadius: 11, background: wheel } }),
          jsx("b", { style: { font: `13px ${F.brand}`, letterSpacing: ".02em", textTransform: "uppercase" }, children: "Memory Atlas" }),
          jsx("small", { "data-testid": "count", style: { font: `11px ${F.mono}`, color: th.mute }, children: shown === N ? N : `${shown} of ${N}` })] }),
        pulse ? jsx("div", { style: { display: "flex", marginTop: 6 }, children: jsxs("div", { "data-testid": "pulse", role: "status", style: { ...T.ctl, cursor: "default" }, children: [
          jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: hue(S.groups.find((G) => G.id === S.of(pulse.t)) ?? S.groups[0]), boxShadow: `0 0 0 3px ${th.line2}` } }),
          jsx("small", { style: T.count, children: "just used" }), `${pulse.t.title}${pulse.n > 1 ? ` +${pulse.n - 1}` : ""}`] }) }) : null,
      ] }),
      // the rail, docked like Sound Atlas's: Sort, then the chips it names, then the pins (since, watch it learn).
      // One row on a wide window; on a phone the pill and pins are row 1 and the chips row 2, as in the reference.
      // The pill sits outside the scrolling chips so its menu (which opens above it) is never clipped.
      jsxs("div", { key: "b", ref: at("bar"), style: { position: "absolute", left: 10, right: sel && !narrow ? 428 : 10, bottom: sel && narrow ? "calc(46% + 16px)" : 10, display: "flex", flexDirection: "column", gap: 6, zIndex: 2 }, children: [
        replay ? jsxs("div", { "data-testid": "replay", style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          jsx("button", { "aria-label": replay.playing ? "Pause" : "Play", style: { ...T.ctl, width: 28, padding: 0, justifyContent: "center" }, onClick: () => setReplay((r) => ({ ...r, playing: !r.playing })), children: replay.playing ? "❚❚" : "▶" }),
          jsx("input", { type: "range", "aria-label": "Timeline", min: span[0], max: span[1], step: 3600, value: Math.round(replay.t), style: { flex: 1, minWidth: 80, accentColor: th.ink },
            onChange: (e) => setReplay({ t: +e.target.value, playing: false }) }),
          jsx("span", { style: { font: `11px ${F.mono}`, color: th.off, minWidth: 92, fontVariantNumeric: "tabular-nums" }, children: fmtDate(replay.t) }),
          jsx("button", { "aria-label": "Stop replay", style: { ...T.ctl, width: 28, padding: 0, justifyContent: "center" }, onClick: () => setReplay(null), children: svgI(ICON.close) }),
        ] }) : null,
        ...(() => {
          const chips = S.groups.map((G) => { const picked = areas.has(G.id);
            // like Sound Atlas, a chip flies the map to what it picks
            const onClick = () => { setSel(null); toggleArea(G.id); const next = new Set(areas); picked ? next.delete(G.id) : next.add(G.id); const A = atlas.current; if (!A) return; next.size ? A.flyToIds([...(S.hubSort === S.id ? [...next].map((id) => "f:" + id) : []), ...data.tracks.filter((t) => next.has(S.of(t))).map((t) => t.id)], 700) : A.fitAll(600); };
            return jsxs("button", { key: G.id, className: "ma-chip", "data-area": G.id, title: G.ask, "aria-pressed": picked, onClick,
              style: picked ? { ...T.ctl, background: hue(G), borderColor: hue(G), color: "#0d1112" } : T.ctl,
              children: [jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: picked ? "#0d1112" : hue(G) } }), G.name,
                jsx("small", { style: picked ? { ...T.count, color: "#0d1112", opacity: 0.75 } : T.count, children: G.count })] }); });
          // in Time a hub tap filters by purpose; the chip says so and lets it go (otherwise only the count would show it)
          if (wedges.size) chips.unshift(jsxs("button", { key: "wedges", className: "ma-chip", "data-testid": "wedges", title: "purposes picked on the map: tap to let go", onClick: () => setWedges(new Set()),
            style: { ...T.ctl, borderColor: SORT_VARS[mode]["--acc"], color: SORT_VARS[mode]["--acc"] }, children: [[...wedges].map((id) => data.org.byId[id]?.name).join(" · "), " ×"] }));
          const pins = [
            jsxs("button", { key: "pin-proof", className: "ma-chip", "data-testid": "proof", title: "skills that prove things: reviews, gates, receipts, qualification", "aria-pressed": proof,
              onClick: () => { setSel(null); setProof((v) => !v); if (!proof) atlas.current?.flyToIds(data.tracks.filter((t) => PROOF.test(t.id)).map((t) => t.id), 700); }, style: T.on(proof),
              children: [narrow || sel ? "Proof" : "Proof skills", jsx("small", { style: proof ? { ...T.count, color: th.bg, opacity: 0.75 } : T.count, children: data.tracks.filter((t) => PROOF.test(t.id)).length })] }),
            delta ? jsxs("button", { key: "pin-since", className: "ma-chip", "data-testid": "since", title: "Since you last looked", "aria-pressed": since, onClick: () => { setSince((v) => !v); if (!since) atlas.current?.flyToIds(delta.ids, 700); }, style: T.on(since),
              children: [narrow || sel ? "✦ Since" : "✦ Since you last looked", jsx("small", { style: since ? { ...T.count, color: th.bg, opacity: 0.75 } : T.count, children: `+${delta.fresh.length} · ${delta.used.length} used` })] }) : null,
            replay ? null : jsx("button", { key: "pin-watch", className: "ma-chip", "aria-label": "Watch it learn", onClick: () => { setSel(null); setReplay({ t: span[0], playing: true }); }, style: T.ctl, children: narrow || sel ? "▶ Learn" : "▶ Watch it learn" }),
          ].filter(Boolean);
          const pill = jsx(SortPill, { key: "sort", sorts, S, night, acc: SORT_VARS[mode]["--acc"], onPick: setSort });
          const scroll = (key, kids) => jsx("div", { key, style: { flex: 1, minWidth: 0, display: "flex", gap: 4, alignItems: "center", overflowX: "auto", scrollbarWidth: "none", margin: narrow ? "0 -10px 0 0" : 0, padding: narrow ? "0 10px 0 0" : "0 0 0 4px", ...(narrow ? T.fadeR : T.fade) }, children: kids });
          // pins sit outside the scroller (as in the reference) so 8+ chips never slide them offscreen
          if (!narrow) return [jsxs("div", { key: "row", style: { display: "flex", gap: 4, alignItems: "center" }, children: [pill, scroll("chips", chips), jsx("span", { key: "s1", style: T.sep }), ...pins] })];
          return [jsxs("div", { key: "r1", style: { display: "flex", gap: 4, alignItems: "center" }, children: [pill, jsx("span", { key: "sp", style: { flex: 1 } }), ...pins] }),
            jsx("div", { key: "r2", style: { display: "flex", margin: "0 -10px", padding: "0 10px" }, children: scroll("chips", chips) })];
        })(),
      ] }),
      peek ? jsxs("div", { key: "h", "data-testid": "peek", style: { position: "absolute", left: Math.max(8, Math.min(peek.x - 140, peek.w - 288)), ...(peek.y < 250 ? { top: peek.y + 52 } : { bottom: peek.h - peek.y + 52 }), width: 280, padding: "12px 14px",
        ...T.sheet, borderRadius: 14, pointerEvents: "none", zIndex: 5, font: `12px/1.4 ${F.sans}` }, children: [
        jsx("div", { style: T.key, children: [wordOf(S, peek.n.t), data.org.byId[peek.n.t.gid]?.name, peek.n.t.a[1], S?.id === "origin" ? null : peek.n.t.origin].filter(Boolean).join(" · ") }),
        jsx("strong", { style: { display: "block", margin: "4px 0", font: `italic 400 18px/1.1 ${F.serif}`, color: th.ink }, children: peek.n.t.title }),
        peekText ? jsx("div", { style: { color: th.off }, children: peekText.slice(0, 220) }) : null,
        jsx("div", { style: { ...T.key, marginTop: 8 }, children: "let go to open" }),
      ] }) : null,
      sel ? jsx(Card, { key: "c", node: sel, data, graph: q.data, onPick: pick, th, mode, narrow, cardRef: at("card"), S, lens }) : null,
    ];
  }
  const vars = { "--ink": th.ink, "--mute": th.mute, "--line2": th.line2, ...SORT_VARS[mode] };
  return jsxs("div", { ref: box, "data-testid": "memory-atlas", className: "ma-root", style: { ...vars, position: "relative", height, minHeight: 0, overflow: "hidden", background: th.bg, color: th.ink, colorScheme: mode, font: `13px ${F.sans}` }, children: [body, top].flat() });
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
