// src/plugin.js
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button, Codicon, Dialog, DialogContent, DialogTitle, EmptyState, GlyphSpinner, PALETTE_AREA, TITLEBAR_AREAS, useQuery } from "@hermes/plugin-sdk";

// vendor/sound-atlas/taxonomy.js
var FEELS = [
  { id: "drive", name: "Fired up", color: "#d6453d", night: "#ff6b5f", ask: "unstoppable, chasing, epic", words: ["driving", "intense", "action", "aggressive", "epic", "energetic", "powerful", "hard", "fast", "chase", "heroic", "battle"] },
  { id: "lift", name: "Joyful", color: "#c27c0e", night: "#ffbf4d", ask: "hopeful, sunny, rising", words: ["uplifting", "bright", "happy", "hopeful", "inspiring", "positive", "sunny", "optimistic", "triumphant", "joyful", "upbeat"] },
  { id: "play", name: "Playful", color: "#c2457a", night: "#ff86b8", ask: "giddy, cheeky, silly", words: ["bouncy", "humorous", "playful", "quirky", "fun", "silly", "cute", "comedy", "cartoon", "whimsical"] },
  { id: "groove", name: "Confident", color: "#2f6fd6", night: "#6ea8ff", ask: "cool, head-nodding, smooth", words: ["grooving", "groovy", "funky", "cool", "swing", "danceable", "rhythmic", "smooth", "dance"] },
  { id: "calm", name: "At peace", color: "#1f8a5b", night: "#4fd69a", ask: "relaxed, warm, safe", words: ["calming", "relaxed", "relaxing", "chill", "mellow", "peaceful", "gentle", "soft", "dreamy", "lofi", "warm", "tranquil"] },
  { id: "wonder", name: "Dreamy", color: "#7b3fa0", night: "#c38bff", ask: "awed, curious, floating", words: ["mysterious", "mystical", "magical", "ethereal", "space", "cosmic", "wonder", "fantasy", "floating", "atmospheric"] },
  { id: "sad", name: "Sad", color: "#5d6a8c", night: "#9aa8cc", ask: "heartbroken, wistful, alone", words: ["sad", "somber", "sombre", "melancholy", "melancholic", "grief", "mourning", "heartbreak", "lonely", "wistful", "longing", "tragic", "bittersweet", "nostalgic"] },
  { id: "shadow", name: "Tense", color: "#2b8a93", night: "#5fd3dc", ask: "uneasy, haunted, on edge", words: ["dark", "eerie", "unnerving", "suspenseful", "tense", "horror", "ominous", "creepy", "haunting"] }
];
var FAMILY_TINT = { electronic: [16, 6], retro: [26, 12], beats: [10, -8], ambient: [4, 16], cinematic: [-6, -13], rockpop: [-12, -5], jazzfunk: [-18, 4], world: [-26, 10] };
var toRgb = (c) => {
  let m = /^#([0-9a-f]{6})$/i.exec(c);
  if (m) {
    const v = parseInt(m[1], 16);
    return [v >> 16, v >> 8 & 255, v & 255];
  }
  m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(c);
  if (m) return m.slice(1).map(Number);
  m = /^hsl\(([\d.]+),\s*([\d.]+)%,\s*([\d.]+)%\)$/.exec(c);
  if (m) return { h: +m[1], s: +m[2], l: +m[3] };
  return null;
};
function shade(c, [dh, dl] = [0, 0]) {
  let v = toRgb(c);
  if (!v) return c;
  if (Array.isArray(v)) {
    const [r, g, b] = v.map((x) => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    v = { h: h * 60, s: s * 100, l: l * 100 };
  }
  return `hsl(${Math.round((v.h + dh + 360) % 360)},${Math.round(v.s)}%,${Math.round(Math.max(18, Math.min(88, v.l + dl)))}%)`;
}
var FAMILIES = [
  { id: "electronic", name: "Electronic", re: /electr|synth|edm|techno|house|trance|chip|8.?bit|dubstep|dnb|drum.?and.?bass|idm|glitch|disco|dance|club|future|electronica/, styles: [
    ["chiptune", "Chiptune", /chip|8.?bit|16.?bit|nes\b|game ?boy|retro ?game|video ?game|arcade|square ?wave/],
    ["synthwave", "Synthwave", /synthwave|outrun|retrowave|80s|eighties|vaporwave|retro ?synth/],
    ["dance", "House & Dance", /house|edm|club|dance|disco|techno|trance|four.?on/],
    ["breaks", "Breaks & Bass", /dubstep|dnb|drum.?and.?bass|breakbeat|breaks|jungle|bass ?music|trap/],
    ["electropop", "Electro Pop", /electro.?pop|synth.?pop|pop|future ?bass|indietronica/],
    ["idm", "Glitch & IDM", /idm|glitch|experimental|minimal|clicks/],
    ["electronica", "Electronica", /./]
  ] },
  { id: "cinematic", name: "Cinematic", re: /soundtrack|cinematic|orchestr|film|trailer|score|classical|strings|epic|symphon/, styles: [
    ["epic", "Epic & Trailer", /epic|trailer|heroic|battle|anthem|triumph|brass/],
    ["suspense", "Suspense", /suspense|tension|horror|thriller|eerie|creepy|dark/],
    ["piano", "Piano", /piano/],
    ["orchestral", "Orchestral", /orchestr|strings|symphon|classical|violin|cello|choir/],
    ["adventure", "Adventure", /./]
  ] },
  { id: "rockpop", name: "Rock & Pop", re: /rock|pop|indie|punk|metal|surf|guitar|band/, styles: [
    ["rock", "Rock", /rock|metal|punk|grunge|distort/],
    ["surf", "Surf & Retro", /surf|rockabilly|60s|garage/],
    ["indie", "Indie", /indie|alternative|acoustic/],
    ["pop", "Pop", /./]
  ] },
  { id: "jazzfunk", name: "Jazz & Funk", re: /jazz|funk|blues|swing|soul|lounge|bossa|r.?n.?b/, styles: [
    ["funk", "Funk & Soul", /funk|soul|r.?n.?b|disco/],
    ["swing", "Swing", /swing|big ?band|ragtime/],
    ["blues", "Blues", /blues/],
    ["lounge", "Lounge", /lounge|bossa|cocktail|easy/],
    ["jazz", "Jazz", /./]
  ] },
  { id: "beats", name: "Beats", re: /hip.?hop|lo.?fi|trip.?hop|beat|rap|urban|boom.?bap|downtempo/, styles: [
    ["lofi", "Lo-fi", /lo.?fi|chill.?hop|study|vinyl/],
    ["triphop", "Trip-hop & Downtempo", /trip.?hop|downtempo|chill/],
    ["hiphop", "Hip-hop", /./]
  ] },
  { id: "ambient", name: "Ambient", re: /ambient|drone|atmospher|pad|meditat|new ?age|soundscape|space/, styles: [
    ["space", "Space", /space|cosmic|stars|sci.?fi|galax/],
    ["drone", "Drone & Texture", /drone|texture|noise|dark ?ambient/],
    ["pads", "Pads & Calm", /./]
  ] },
  { id: "world", name: "World & Folk", re: /world|folk|celtic|latin|african|asian|reggae|ska|medieval|acoustic|ethnic|tribal|middle ?east|irish/, styles: [
    ["celtic", "Celtic & Medieval", /celtic|irish|medieval|ren faire|renaissance|lute/],
    ["latin", "Latin", /latin|salsa|tango|bossa|mexic|spanish|flamenco/],
    ["reggae", "Reggae & Ska", /reggae|ska|dub\b/],
    ["asia", "Asia & Middle East", /asian|japan|chin|india|arab|middle ?east|koto|sitar/],
    ["folk", "Folk & Acoustic", /./]
  ] },
  { id: "retro", name: "Retro & Fun", re: /silent|polka|ragtime|holiday|christmas|musical|vaudeville|circus|comedy|cartoon/, styles: [
    ["silent", "Silent Film", /silent|ragtime|vaudeville/],
    ["holiday", "Holiday", /holiday|christmas|xmas|halloween/],
    ["cartoon", "Cartoon & Circus", /./]
  ] }
];
var familyById = Object.fromEntries(FAMILIES.map((f) => [f.id, f]));
var feelById = Object.fromEntries(FEELS.map((f) => [f.id, f]));

// vendor/sound-atlas/dance.js
var REST = Object.freeze({ k: 1, da: 0, spread: 0, hop: 0, jit: 0, tw: 0, open: 0 });
var TAU = Math.PI * 2;
var hit = (x, d) => Math.exp(-x * d);
var frac = (x) => x - Math.floor(x);
var smooth = (x) => x * x * (3 - 2 * x);
var att = (ph, A, d) => {
  const p = frac(ph + A);
  return p < A ? smooth(p / A) : Math.exp(-(p - A) * d);
};
var attOf = (tune) => 0.045 * (tune.bpm > 0 ? tune.bpm : 100) / 60;
var TEMPO_MID = { slow: 75, mid: 102, up: 125, fast: 147, rush: 175 };
var TEMPO_LO = { slow: 0, mid: 90, up: 115, fast: 135, rush: 160 };
var wheel = (a, b) => {
  const d = Math.abs(a - b) % 12;
  return Math.min(d, 12 - d);
};
var BANDS = ["slow", "mid", "up", "fast", "rush"];
var bandOf = (bpm) => BANDS.findLast((g) => bpm >= TEMPO_LO[g]) ?? "slow";
function tempoPerBar(gid, bpm) {
  if (!(bpm > 0) || !TEMPO_MID[gid]) return 0;
  const d = BANDS.indexOf(gid) - BANDS.indexOf(bandOf(bpm));
  return d >= 0 ? Math.min(16, 4 * 2 ** d) : Math.max(1, 4 / 2 ** -d);
}
var zoomDamp = (s, fit = 0.12) => {
  if (s <= fit) return 1;
  const fade = s <= 0.95 ? 1 : Math.max(0, 1 - Math.log(s / 0.95) / Math.log(2.6 / 0.95));
  return (fit / s) ** 1.5 * fade;
};
function pose(lens, gid, gi, pos, tune = {}) {
  if (gid === "none" || !Number.isFinite(pos)) return REST;
  const ph = frac(pos), i = Math.floor(pos), bar = frac(pos / 4), acc = (i % 4 + 4) % 4 === 0 ? 1 : 0.65, A = attOf(tune);
  const kick = att(ph, A, 7) * acc, off = att(frac(pos + 0.5), A, 7), hat = att(frac(pos * 4), A * 4, 9);
  if (!lens || lens === "feel") {
    switch (gid) {
      case "drive": {
        const w0 = 0.85 - A, dip = ph > w0 ? 0.012 * Math.sin(Math.PI * (ph - w0) / (1 - w0)) : 0;
        return { ...REST, k: 1 + 0.065 * att(ph, A, 5) * acc - dip };
      }
      case "lift":
        return { ...REST, k: 1 + 0.055 * Math.cos(Math.PI * ph) ** 2 };
      // round bounce cresting ON the beat
      case "play":
        return { ...REST, k: 1 + 0.04 * off, hop: 4 * off };
      // skips on the off-beat
      case "groove": {
        const c = Math.cos(Math.PI * pos);
        return { ...REST, da: 0.03 * Math.tanh(3 * c) / Math.tanh(3), k: 1 + 0.014 * kick };
      }
      // swagger: dwell at each side
      case "calm":
        return { ...REST, k: 1 + 0.06 * (0.5 - 0.5 * Math.cos(TAU * pos / 8)) };
      // slow, so big: breathes over two bars
      case "wonder":
        return { ...REST, da: 0.035 * Math.sin(TAU * pos / 8), tw: 0.7 };
      case "sad":
        return { ...REST, k: 1 - 0.08 * (bar < 0.15 ? Math.sin(Math.PI / 2 * (bar / 0.15)) : hit(bar - 0.15, 2.4)) };
      // a soft sigh, not a flinch
      case "shadow":
        return { ...REST, k: 1 - 0.04 * att(ph, A, 12), jit: 1.5 };
      default:
        return { ...REST, k: 1 + 0.03 * kick };
    }
  }
  if (lens === "tempo") {
    const n = tempoPerBar(gid, tune.bpm);
    if (!n) return REST;
    const d = Math.abs(Math.log2(n / 4)), amp = d === 0 ? 0.06 : d === 1 ? 0.04 : 0.028;
    return { ...REST, k: 1 + amp * att(frac(bar * n), A * n / 4, 6) };
  }
  if (lens === "key") {
    const d = tune.key ? wheel(+gid, tune.key) : 6;
    if (d <= 1) return { ...REST, k: 1 + (d ? 0.04 : 0.06) * kick };
    if (d === 2) return { ...REST, k: 1 + 0.03 * off };
    return REST;
  }
  const v = Math.max(0, Math.min(1, gi / 4));
  if (lens === "bright") return { ...REST, k: 1 + 0.06 * (1 - v) * att(ph, A, 3) * acc + 0.045 * v * hat, tw: v * hat };
  if (lens === "busy") {
    const per = [0.25, 0.5, 1, 2, tune.bpm > 120 ? 3 : 4][Math.round(v * 4)];
    return { ...REST, k: 1 + 0.05 * att(frac(pos * per), A * per, 6) };
  }
  if (lens === "width") {
    const e = att(ph, A, 4) * acc, j = Math.round(v * 4);
    return { ...REST, spread: [-0.015, -8e-3, 0.01, 0.025, 0.045][j] * e, open: [-0.25, -0.1, 0.15, 0.45, 0.9][j] * e };
  }
  return { ...REST, k: 1 + 0.03 * kick };
}
var TUFT = Object.freeze({ hz: 2.2, zeta: 0.32, gain: 14 });
var FEEL_TUFT = { drive: [1.3, 0.6], lift: [1, 0.25], play: [1.6, 0.2], groove: [0.8, 0.4], calm: [0.5, 0.8], wonder: [0.4, 0.6], sad: [0.5, 1], shadow: [2.5, 0.1] };
function tuftOf(lens, gid, gi, bpm) {
  const base = Math.min(3.6, Math.max(1.2, 1.32 * (bpm > 0 ? bpm : 100) / 60));
  if (!lens || lens === "feel") {
    const [F, z] = FEEL_TUFT[gid] ?? [1, TUFT.zeta];
    return { hz: base * F, zeta: z };
  }
  if (lens === "bright") {
    const v = Math.max(0, Math.min(1, gi / 4));
    return { hz: base * (0.7 + 1.8 * v), zeta: 0.45 - 0.3 * v };
  }
  return { hz: base, zeta: TUFT.zeta };
}
function tuft(s, k, da, dt, hz = TUFT.hz, zeta = TUFT.zeta) {
  if (!s) return { y: k, v: 0, a: da, va: 0, spread: 0 };
  const w = TAU * hz, c = 2 * zeta * w, t = Math.min(Math.max(dt, 0), 0.1), n = Math.ceil(t / 4e-3), h = n ? t / n : 0;
  for (let j = 0; j < n; j++) {
    s.v += (w * w * (k - s.y) - c * s.v) * h;
    s.y += s.v * h;
    s.va += (w * w * (da - s.a) - c * s.va) * h;
    s.a += s.va * h;
  }
  const e = TUFT.gain * (s.y - k);
  s.spread = Math.max(-0.3, Math.min(1, (e < 0 ? e / 2 : e) + 6 * Math.abs(s.a - da)));
  return s;
}
function seedOf(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

// vendor/sound-atlas/atlas.js
var ROWS = 7;
var SPACING = 15;
var GAP_FEEL = 5;
var GAP_STYLE = 1.4;
var DOT = 4.4;
var TAU2 = Math.PI * 2;
var C2D = globalThis.CanvasRenderingContext2D?.prototype;
if (C2D && !C2D.roundRect) C2D.roundRect = function(x, y, w, h, r) {
  r = Math.min(+r || 0, w / 2, h / 2);
  this.moveTo(x + r, y);
  this.arcTo(x + w, y, x + w, y + h, r);
  this.arcTo(x + w, y + h, x, y + h, r);
  this.arcTo(x, y + h, x, y, r);
  this.arcTo(x, y, x + w, y, r);
  this.closePath();
};
var easeIO = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
var easeOutBack = (x) => {
  const c = 1.4;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
var reduced = !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function layout(tracks, org = null) {
  const root = { id: "root", level: 0, name: "Sound Atlas", children: [], a: 0, x: 0, y: 0 };
  const byId = /* @__PURE__ */ new Map([["root", root]]);
  const node = (id, level, name, parent, extra) => {
    let n = byId.get(id);
    if (!n) {
      n = { id, level, name, parent, children: [], ...extra };
      byId.set(id, n);
      parent.children.push(n);
    }
    return n;
  };
  const groups = /* @__PURE__ */ new Map();
  const keyOf = org ? (t) => {
    const [a, b] = org.path(t);
    return `${org.of(t)}|${a[0]}|${b[0]}`;
  } : (t) => `${t.feel}|${t.family}|${t.style}`;
  for (const t of tracks) {
    const k = keyOf(t);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  const styles = [];
  const add = (top, topName, l2, l2name, l3, l3name, list, tint) => {
    const fn = node("f:" + top, 1, topName, root, { feel: top });
    const fa = node(`a:${top}:${l2}`, 2, l2name, fn, { feel: top, family: l2, tint });
    const st = node(`s:${top}:${l2}:${l3}`, 3, l3name, fa, { feel: top, family: l2, style: l3, tint });
    list.sort((a, b) => (a.bpm ?? 999) - (b.bpm ?? 999) || a.title.localeCompare(b.title));
    st.tracks = list;
    styles.push(st);
  };
  if (org) {
    const rows2 = [...groups.values()].map((list) => {
      const t = list[0], [a, b] = org.path(t), G = org.byId[org.of(t)];
      return { G, a, b, list };
    });
    rows2.sort((x, y) => x.G.i - y.G.i || x.a[2] - y.a[2] || String(x.a[0]).localeCompare(y.a[0]) || x.b[2] - y.b[2] || String(x.b[0]).localeCompare(y.b[0]));
    for (const r of rows2) add(r.G.id, r.G.name, r.a[0], r.a[1], r.b[0], r.b[1], r.list, r.a[3]);
  } else for (const F of FEELS) for (const Fa of FAMILIES) for (const [sid, sname] of Fa.styles) {
    const list = groups.get(`${F.id}|${Fa.id}|${sid}`);
    if (list) add(F.id, F.name, Fa.id, Fa.name, sid, sname, list, FAMILY_TINT[Fa.id]);
  }
  let slots = 0, last = null;
  const rows = org?.rows ?? ROWS;
  for (const st of styles) {
    st.cols = Math.max(1, Math.ceil(st.tracks.length / rows));
    slots += st.cols + (st.feel !== last ? GAP_FEEL : GAP_STYLE);
    last = st.feel;
  }
  const step = TAU2 / Math.max(slots, 1);
  const R4 = Math.max(240, slots * SPACING / TAU2);
  const radii = [0, R4 * 0.3, R4 * 0.55, R4 * 0.8, R4];
  const leaves = [];
  let slot = 0;
  last = null;
  for (const st of styles) {
    slot += st.feel !== last ? GAP_FEEL : GAP_STYLE;
    last = st.feel;
    st.a0 = -Math.PI / 2 + slot * step;
    st.a1 = st.a0 + (st.cols - 1) * step;
    st.tracks.forEach((t, k) => {
      const row = Math.floor(k / st.cols), col = k % st.cols, a = st.a0 + col * step, r = R4 + 14 + row * SPACING * 0.92;
      const leaf = { id: t.id, level: 4, name: t.title, t, parent: st, children: [], feel: st.feel, tint: st.tint, a, r, x: Math.cos(a) * r, y: Math.sin(a) * r };
      byId.set(t.id, leaf);
      st.children.push(leaf);
      leaves.push(leaf);
    });
    st.rm = R4 + 14 + (Math.ceil(st.tracks.length / st.cols) - 1) * SPACING * 0.46;
    slot += st.cols;
  }
  const angle = (n) => n.level === 4 ? n.a : n.level === 3 ? (n.a0 + n.a1) / 2 : (angle(n.children[0]) + angle(n.children[n.children.length - 1])) / 2;
  for (const n of byId.values()) if (n.level > 0 && n.level < 4) {
    n.a = angle(n);
    n.x = Math.cos(n.a) * radii[n.level];
    n.y = Math.sin(n.a) * radii[n.level];
  }
  return { root, byId, leaves, styles, R4, radii, step, outer: R4 + 14 + rows * SPACING, colors: org?.byId ?? null };
}
var GROUPS = 16;
var rowOff = (n) => n.parent?.rm && n.r ? (n.r - n.parent.rm) * ((n.pr ?? Math.hypot(n.px ?? n.x, n.py ?? n.y)) / n.r) : 0;
function glDance(gl) {
  const sh = (type, src2) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src2);
    gl.compileShader(s);
    return s;
  };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `precision highp float;
attribute vec4 p; attribute vec4 c; attribute vec4 q; // q: undanced parent x, y; group index; offset from the tuft's middle row
uniform vec4 m; uniform vec2 u; uniform vec4 A[${GROUPS}]; uniform vec4 B[${GROUPS}]; uniform vec4 C[${GROUPS}]; uniform float dpos;
varying float r; varying vec4 col;
const float TAU = 6.2831853;
float rnd(float s, float n) { return fract(sin(s * 9301.17 + n * 49.297) * 43758.5453); }
float wrp(float d) { return d - TAU * floor(d / TAU + 0.5); }
void main() {
  int i = int(q.z); vec4 P = A[i], Q = B[i], T = C[i]; // P: k, da, spread, ac; Q: hop, jit, tw, step; T: the tuft's k, da, stretch
  // dance.js tufts: rows spread about the tuft's middle row, columns about the stalk's angle (as atlas.js place())
  float a0 = atan(p.y, p.x), ap = atan(q.y, q.x), st = T.z * (0.8 + 0.4 * p.w);
  float a = ap + wrp(a0 - ap) * (1.0 + 0.35 * st) + T.y + wrp(a0 - P.w) * P.z;
  float rr = (length(p.xy) - q.w) * T.x + q.w * (1.0 + st) + Q.x * (p.w < 0.5 ? 1.0 : -0.6);
  vec2 w = vec2(cos(a), sin(a)) * rr + (vec2(rnd(p.w, Q.w), rnd(p.w + 0.37, Q.w)) - 0.5) * 2.0 * Q.y;
  vec2 v = w * m.xy + m.zw;
  gl_Position = vec4(v.x / u.x * 2.0 - 1.0, 1.0 - v.y / u.y * 2.0, 0.0, 1.0);
  r = p.z * (1.0 + 0.6 * Q.z * (0.5 + 0.5 * sin(TAU * (dpos / 4.0 + p.w)))) * m.x;
  gl_PointSize = 2.0 * r + 1.0; col = c;
}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision mediump float; varying float r; varying vec4 col;void main() { float q = length((gl_PointCoord - 0.5) * (2.0 * r + 1.0)); gl_FragColor = col * clamp(r + 0.5 - q, 0.0, 1.0); }"));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const U = (k) => gl.getUniformLocation(pr, k), uM = U("m"), uU = U("u"), uA = U("A"), uB = U("B"), uC = U("C"), uD = U("dpos");
  const aP = gl.getAttribLocation(pr, "p"), aC = gl.getAttribLocation(pr, "c"), aQ = gl.getAttribLocation(pr, "q");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const k of [aP, aC, aQ]) gl.enableVertexAttribArray(k);
  gl.vertexAttribPointer(aP, 4, gl.FLOAT, false, 48, 0);
  gl.vertexAttribPointer(aC, 4, gl.FLOAT, false, 48, 16);
  gl.vertexAttribPointer(aQ, 4, gl.FLOAT, false, 48, 32);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  const rgb = /* @__PURE__ */ new Map(), probe = document.createElement("canvas").getContext("2d");
  const parse = (c) => {
    let v = rgb.get(c);
    if (v) return v;
    probe.fillStyle = "#000";
    probe.fillStyle = c;
    const s = probe.fillStyle;
    v = s[0] === "#" ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255).concat(1) : s.match(/[\d.]+/g).map(Number).map((x, i) => i < 3 ? x / 255 : x);
    if (v.length < 4) v.push(1);
    rgb.set(c, v);
    return v;
  };
  const pa = new Float32Array(GROUPS * 4), pb = new Float32Array(GROUPS * 4), pc = new Float32Array(GROUPS * 4);
  let count2 = 0, groups = [], src = null;
  return {
    get src() {
      return src;
    },
    clear() {
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    // set: { b: Map("colour|alpha" -> nodes) } with each node's undanced px, py and base radius br; parents hold still.
    load(set, seedOf2) {
      src = set;
      groups = [];
      let n = 0;
      for (const ns of set.b.values()) n += ns.length;
      const f = new Float32Array(n * 12);
      let o = 0;
      for (const [k, ns] of set.b) {
        const i = k.lastIndexOf("|"), al = +k.slice(i + 1);
        if (al < 0.02) continue;
        const c = parse(k.slice(0, i)), a = al * c[3];
        for (const d of ns) {
          let gi = groups.indexOf(d.feel);
          if (gi < 0) {
            gi = groups.length;
            groups.push(d.feel);
          }
          f.set([d.px, d.py, d.br, d.seed ??= seedOf2(d.id), c[0] * a, c[1] * a, c[2] * a, a, d.parent?.vx ?? 0, d.parent?.vy ?? 0, Math.min(gi, GROUPS - 1), rowOff(d)], o);
          o += 12;
        }
      }
      count2 = o / 12;
      gl.bufferData(gl.ARRAY_BUFFER, f.subarray(0, o), gl.STATIC_DRAW);
    },
    dance(t, w, h, poses, dpos) {
      pa.fill(0);
      pb.fill(0);
      pc.fill(0);
      for (let i = 0; i < groups.length && i < GROUPS; i++) {
        const P = poses?.get(groups[i]);
        if (!P) {
          pc[i * 4] = 1;
          continue;
        }
        const T = P.T;
        pa.set([P.k, P.da, P.spread, P.ac], i * 4);
        pb.set([P.hop, P.jit, P.tw, P.step], i * 4);
        pc.set(T ? [T.y, T.a, (T.spread || 0) + (P.open || 0)] : [P.k, P.da, 0], i * 4);
      }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(uM, t.a, t.d, t.e, t.f);
      gl.uniform2f(uU, w, h);
      gl.uniform4fv(uA, pa);
      gl.uniform4fv(uB, pb);
      gl.uniform4fv(uC, pc);
      gl.uniform1f(uD, dpos);
      gl.drawArrays(gl.POINTS, 0, count2);
    }
  };
}
var CSSBG = !new URLSearchParams(globalThis.location?.search ?? "").get("c")?.split(",").includes("nocssbg");
function createAtlas({ canvas, region, onTap, onDown, onCamera, onHold, onDetent, onFeel, onLayer, lite = false }) {
  const screen = canvas.getContext("2d"), layer = document.createElement("canvas"), lctx = layer.getContext("2d");
  let ctx = screen, layerKey = "", gen = 0;
  const fly = lite ? document.createElement("canvas") : null, fctx = fly?.getContext("2d");
  if (fly) {
    fly.className = "atlas-fly";
    fly.setAttribute("aria-hidden", "true");
    canvas.after(fly);
  }
  const glc = fly ? document.createElement("canvas") : null;
  const gl = glc && glc.getContext("webgl", { antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  const gp = gl && glDance(gl);
  if (gp) {
    glc.className = "atlas-fly";
    glc.setAttribute("aria-hidden", "true");
    canvas.after(glc);
  }
  let flyOn = false, step = false;
  let dots = null, g = layout([]), dpr = 1, W = 0, H = 0, theme = "dark";
  const cam = { x: 0, y: 0, s: 0.3 };
  let lens = null, links = null, linkK = 1;
  const wedge = { id: null, g: null, a0: 0, a1: 0 };
  let tween = null, vel = null, lit = null, focusId = "root", featured = [], playing = null, bloom0 = performance.now(), raf = 0, last = performance.now();
  const pal = () => theme === "dark" ? { bg: "#0d1112", ink: "#ece8df", mute: "#8f8a80", dim: "#39403f", line: "#2a3033", panel: "rgba(16,21,22,.86)" } : { bg: "#f4f2ed", ink: "#1b1a17", mute: "#8a857a", dim: "#cfcbc1", line: "#dedad1", panel: "rgba(250,249,246,.9)" };
  const tints = /* @__PURE__ */ new Map();
  let dk = 0, poses = null, tufts = /* @__PURE__ */ new Map(), dpos = 0, motion = true, lblK = 1, danceK = 0;
  let form = null, fe = 0;
  const DECAY = { drive: 8, lift: 6.5, play: 6, groove: 5, calm: 3.5, wonder: 3, sad: 2, shadow: 3.2 };
  const colN = (n) => {
    if (n.cT === theme) return n.cC;
    n.cT = theme;
    return n.cC = colRaw(n);
  };
  const colRaw = (n) => {
    if (!n.tint) return col(n.feel);
    const k = theme + n.feel + n.tint;
    let c = tints.get(k);
    if (!c) tints.set(k, c = shade(col(n.feel), n.tint));
    return c;
  };
  const col = (feel) => {
    const F = feel && (g.colors?.[feel] ?? feelById[feel]);
    return F ? theme === "dark" ? F.night : F.color : pal().mute;
  };
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 3);
    W = r.width;
    H = r.height;
    canvas.width = layer.width = Math.round(W * dpr);
    canvas.height = layer.height = Math.round(H * dpr);
    if (fly) {
      fly.width = canvas.width;
      fly.height = canvas.height;
      flyOn = false;
      layerKey = "";
    }
    if (gp) {
      glc.width = canvas.width;
      glc.height = canvas.height;
    }
    gen++;
    kick();
  }
  new ResizeObserver(resize).observe(canvas);
  let org = null;
  function setTracks(tracks, o = org) {
    org = o;
    tints.clear();
    const old = g.byId, first = old.size <= 1;
    g = layout(tracks, org);
    org?.place?.(g);
    for (const n of g.byId.values()) {
      const o2 = old.get(n.id);
      if (first) {
        n.dx = n.x;
        n.dy = n.y;
        n.al = 0;
        continue;
      }
      const from = o2 ?? (n.parent && old.get(n.parent.id)) ?? n.parent ?? n;
      n.dx = from.dx ?? from.x ?? 0;
      n.dy = from.dy ?? from.y ?? 0;
      n.al = o2 ? o2.al : 0;
    }
    if (form && !assignForm()) form = null;
    gen++;
    applyLit();
    kick();
  }
  function applyLit() {
    const on = lit ? /* @__PURE__ */ new Set() : null;
    if (lit) for (const id of lit) {
      for (let n = g.byId.get(id); n; n = n.parent) on.add(n.id);
    }
    for (const n of g.byId.values()) n.target = !on || on.has(n.id) ? 1 : n.level === 4 ? 0.1 : 0.22;
  }
  function setLit(ids) {
    lit = ids ? new Set(ids) : null;
    applyLit();
    kick();
  }
  let backdrop = false;
  function setBackdrop(v) {
    backdrop = !!v;
    layerKey = "";
    kick();
  }
  function setFeatured(ids) {
    featured = ids.slice(0, 8);
    kick();
  }
  let landT = -1e9;
  function setPlaying(p) {
    if (playing?.loading && p && !p.loading && !p.paused && p.id === playing.id) landT = performance.now();
    playing = p;
    kick();
  }
  let layersOf = null, rings = null;
  const LAYER_S = 5.2, LAYER_FULL = 8, RING0 = 30, RING_W = 13;
  function setLayers(fn) {
    layersOf = fn;
    kick();
  }
  const layerK = () => clamp((cam.s - LAYER_S) / (LAYER_FULL - LAYER_S), 0, 1);
  function zoomOn(id, s = 9, ms) {
    const n = g.byId.get(id);
    if (!n) return;
    focusId = id;
    flyTo({ x: n.x, y: n.y, s }, ms);
  }
  function ringAt(x, y) {
    if (!rings) return null;
    const d = Math.hypot(x - rings.x, y - rings.y), i = Math.floor((d - RING0 + RING_W / 2) / RING_W);
    return i >= 0 && i < rings.lanes.length ? rings.lanes[i].k : null;
  }
  function setTheme(t) {
    theme = t;
    if (form) form.eyes = null;
    gen++;
    kick();
  }
  function assignForm() {
    for (const n of g.leaves) n.fm = null;
    form.eyes = null;
    const { cells, N } = form, K = cells.length, L = g.leaves.length;
    if (L < K) return false;
    const ang = (c) => Math.atan2(c[1] - N / 2 + 0.5, c[0] - N / 2 + 0.5);
    const cs = cells.slice().sort((a, b) => ang(a) - ang(b)), ls = g.leaves.slice().sort((a, b) => Math.atan2(Math.sin(a.a), Math.cos(a.a)) - Math.atan2(Math.sin(b.a), Math.cos(b.a)));
    cs.forEach((c, i) => {
      ls[Math.floor(i * L / K)].fm = c;
    });
    return true;
  }
  function setFormation(cells, N) {
    if (!cells) {
      if (form) form.on = false;
      kick();
      return true;
    }
    const fz = (v) => v < 7 || v >= N - 7;
    cells = cells.map(([x, y]) => [x, y, (x < 7 || y < 7) && fz(x) && fz(y) ? 1 + (x >= 7 ? 1 : 0) + (y >= 7 ? 2 : 0) : 0]);
    form = { cells, N, on: true, k: form?.k ?? 0 };
    if (!assignForm()) {
      form = null;
      return false;
    }
    gen++;
    kick();
    return true;
  }
  function formGeom() {
    const r = R(), { cx, cy } = centre(), S = Math.min(r.w, r.h) * 0.62, m = S / form.N, s = cam.s;
    return {
      m,
      S,
      sx0: cx - S / 2,
      sy0: cy - S / 2,
      wx: (sx) => cam.x + (sx - cx) / s,
      wy: (sy) => cam.y + (sy - cy) / s,
      r: m * 0.42 / s,
      c: form.N / 2 - 0.5,
      t: reduced ? 0 : performance.now() / 2600 * TAU2
    };
  }
  function eyeHue(x, y) {
    const hit3 = (form.eyes ??= {})[x + "," + y];
    if (hit3) return hit3;
    let best = null, bd = 1e9;
    for (const n of g.leaves) {
      const c = n.fm;
      if (!c || c[2] || n.feel === "sad") continue;
      const d = (c[0] - x) ** 2 + (c[1] - y) ** 2;
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return form.eyes[x + "," + y] = best ? colN(best) : pal().ink;
  }
  function drawFinders(F) {
    const a = clamp(fe * 1.6 - 0.6, 0, 1);
    if (!a) return;
    const m = F.m, z = 0.75 + 0.25 * easeOutBack(a), { cx: ox, cy: oy } = centre();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = a;
    [[0, 0], [form.N - 7, 0], [0, form.N - 7]].forEach(([x, y], i) => {
      const cx = F.sx0 + (x + 3.5) * m, cy = F.sy0 + (y + 3.5) * m, h = 3 * m * z;
      ctx.strokeStyle = ctx.fillStyle = eyeHue(x + 3, y + 3);
      ctx.lineWidth = m * z;
      ctx.beginPath();
      ctx.roundRect(cx - h, cy - h, 2 * h, 2 * h, m * 1.6 * z);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 1.5 * m * z, 0, TAU2);
      ctx.fill();
    });
    ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (ox - cam.x * cam.s), dpr * (oy - cam.y * cam.s));
  }
  function setLens(fn) {
    lens = fn;
    gen++;
    kick();
  }
  function setLinks(from, list) {
    links = from && list?.length ? { from, list, t0: performance.now() } : null;
    gen++;
    kick();
  }
  const R = () => region?.() ?? { x: 0, y: 0, w: W, h: H };
  function boxOf(ids, pad = 0.86, max = 5) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const id of ids) {
      const n = g.byId.get(id);
      if (!n) continue;
      const r2 = n.level === 4 ? 16 : 40;
      x0 = Math.min(x0, n.x - r2);
      y0 = Math.min(y0, n.y - r2);
      x1 = Math.max(x1, n.x + r2);
      y1 = Math.max(y1, n.y + r2);
    }
    if (!isFinite(x0)) {
      const o = g.outer + 30;
      x0 = y0 = -o;
      x1 = y1 = o;
    }
    const r = R(), s = clamp(Math.min(r.w * pad / (x1 - x0), r.h * pad / (y1 - y0)), 0.05, max);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s };
  }
  const subtree = (n, out = []) => {
    out.push(n.id);
    n.children.forEach((c) => subtree(c, out));
    return out;
  };
  const centre = () => {
    const r = R();
    return { cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
  };
  function flyTo(to, ms = 820) {
    vel = null;
    if (reduced) ms = 1;
    const from = { ...cam }, dist = Math.hypot(to.x - from.x, to.y - from.y) * Math.min(from.s, to.s);
    tween = { t0: performance.now(), ms, from, to, dip: clamp(dist / 900, 0, 1) * 0.28 };
    kick();
  }
  function focus(id, ms) {
    const n = g.byId.get(id) ?? g.root;
    focusId = n.id;
    if (n.level === 4) {
      const s = Math.max(cam.s, 2.6);
      return flyTo({ x: n.x, y: n.y, s }, ms);
    }
    flyTo(boxOf(n.level === 0 ? [] : subtree(n), 0.9, n.level === 3 ? 4 : 2.4), ms);
  }
  const flyToIds = (ids, ms) => {
    focusId = "root";
    flyTo(boxOf(ids, 0.84, 3.2), ms);
  };
  const fitAll = (ms = 1) => {
    focusId = "root";
    flyTo(boxOf([], 0.95), ms);
  };
  const pts = /* @__PURE__ */ new Map();
  let pan = null, pinch = null, moved = false, lastTap = 0, samples = [];
  let hold = null;
  const HOLD_MS = 420, FORCE = 0.22;
  const dropHold = () => {
    if (!hold) return;
    clearTimeout(hold.t);
    clearTimeout(hold.a);
    if (hold.armed && !hold.on) onHold?.("cancel");
    hold = null;
  };
  const fireHold = () => {
    if (!hold || hold.on) return;
    hold.on = true;
    pan = null;
    vel = null;
    const n0 = hit2(hold.lx, hold.ly);
    loupe = n0?.level === 4 ? openLoupe({ x: hold.lx, y: hold.ly }) : null;
    if (loupe) loupe.n = n0;
    kick();
    onHold?.("fire", n0, hold.cx, hold.cy);
  };
  const LENS_R = 54, LENS_UP = 100;
  let loupe = null;
  const leafNear = (w, rad) => {
    let best = null, bd = rad;
    for (const n of g.byId.values()) if (n.level === 4 && (n.al ?? 1) > 0.5) {
      const d = Math.hypot(n.x - w.x, n.y - w.y);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return best;
  };
  const openLoupe = (p) => {
    const w = toWorld(p.x, p.y), near = [];
    for (const n of g.byId.values()) if (n.level === 4 && Math.abs(n.x - w.x) < 40 / cam.s && Math.abs(n.y - w.y) < 40 / cam.s) near.push(n);
    let nn = Infinity;
    for (const a of near) for (const b of near) if (a !== b) nn = Math.min(nn, Math.hypot(a.x - b.x, a.y - b.y));
    const m = clamp(12 / ((Number.isFinite(nn) ? nn : 99) * cam.s), 1, 10);
    if (m < 1.5) return null;
    return { m, p0: p, w0: w, w, p };
  };
  const loupeAt = () => {
    const r = R();
    return { x: clamp(loupe.p.x, r.x + LENS_R + 4, r.x + r.w - LENS_R - 4), y: Math.max(r.y + LENS_R + 4, loupe.p.y - LENS_UP) };
  };
  function drawLoupe() {
    if (!loupe) return;
    const L = loupeAt(), k = cam.s * loupe.m, c = ctx, P = pal();
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(L.x, L.y, LENS_R, 0, TAU2);
    c.fillStyle = P.bg;
    c.shadowColor = "rgba(0,0,0,.45)";
    c.shadowBlur = 18;
    c.fill();
    c.shadowBlur = 0;
    c.save();
    c.clip();
    const reach = (LENS_R + 6) / k, cur = loupe.n;
    for (const n of g.byId.values()) {
      if (n.level !== 4 || Math.abs(n.x - loupe.w.x) > reach || Math.abs(n.y - loupe.w.y) > reach) continue;
      const x = L.x + (n.x - loupe.w.x) * k, y = L.y + (n.y - loupe.w.y) * k;
      c.globalAlpha = (n.al ?? 1) > 0.5 ? 1 : 0.25;
      c.fillStyle = col(n.feel);
      c.beginPath();
      c.arc(x, y, n === cur ? 6 : 4, 0, TAU2);
      c.fill();
      if (n === cur) {
        c.globalAlpha = 1;
        c.strokeStyle = P.ink;
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(x, y, 9.5, 0, TAU2);
        c.stroke();
      }
    }
    c.restore();
    c.globalAlpha = 0.5;
    c.strokeStyle = P.ink;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(L.x - 5, L.y);
    c.lineTo(L.x + 5, L.y);
    c.moveTo(L.x, L.y - 5);
    c.lineTo(L.x, L.y + 5);
    c.stroke();
    c.globalAlpha = 0.9;
    c.lineWidth = 1.5;
    c.strokeStyle = cur ? col(cur.feel) : P.mute;
    c.beginPath();
    c.arc(L.x, L.y, LENS_R, 0, TAU2);
    c.stroke();
    c.restore();
  }
  const DET = [0.42, 0.95, 2.6, 5];
  let det = -1;
  let feelHere = null;
  const feelEdge = () => {
    if (!onFeel) return;
    let best = null, bd = 24 / cam.s;
    for (const n of g.byId.values()) if (n.level === 4 && (n.al ?? 1) > 0.5) {
      const d = Math.abs(n.x - cam.x) + Math.abs(n.y - cam.y);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    if (best && best.feel !== feelHere) {
      if (feelHere) onFeel(best.feel);
      feelHere = best.feel;
    }
  };
  const detent = () => {
    const d = DET.filter((x) => cam.s >= x).length;
    if (det >= 0 && d !== det) onDetent?.(d);
    det = d;
  };
  const toWorld = (sx, sy) => {
    const { cx, cy } = centre();
    return { x: (sx - cx) / cam.s + cam.x, y: (sy - cy) / cam.s + cam.y };
  };
  const local = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, local(e));
    tween = null;
    vel = null;
    if (pts.size === 1) {
      const p = local(e);
      pan = { p, cam: { ...cam } };
      moved = false;
      samples = [{ t: performance.now(), ...p }];
      if (onDown && pts.size === 1) onDown(hit2(p.x, p.y));
      if (onHold) {
        hold = { lx: p.x, ly: p.y, cx: e.clientX, cy: e.clientY, p0: e.pressure, on: false, armed: false };
        hold.a = setTimeout(() => {
          if (hold && !hold.on) {
            hold.armed = true;
            onHold("arm", hit2(hold.lx, hold.ly), hold.cx, hold.cy);
          }
        }, 110);
        hold.t = setTimeout(fireHold, HOLD_MS);
      }
    }
    if (pts.size === 2) {
      dropHold();
      det = DET.filter((x) => cam.s >= x).length;
      const [a, b] = [...pts.values()];
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, w: toWorld(m.x, m.y) };
      pan = null;
      moved = true;
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (hold?.on) {
      const p2 = local(e);
      if (loupe) {
        loupe.p = p2;
        loupe.w = { x: loupe.w0.x + (p2.x - loupe.p0.x) / (cam.s * loupe.m), y: loupe.w0.y + (p2.y - loupe.p0.y) / (cam.s * loupe.m) };
        const n = leafNear(loupe.w, LENS_R * 0.8 / (cam.s * loupe.m));
        loupe.n = n;
        kick();
        onHold("move", n, e.clientX, e.clientY);
        return;
      }
      onHold("move", hit2(p2.x, p2.y), e.clientX, e.clientY);
      return;
    }
    if (hold) {
      const p2 = local(e);
      if (Math.hypot(p2.x - hold.lx, p2.y - hold.ly) > 6) dropHold();
      else if (e.pointerType !== "mouse" && hold.p0 > 0 && e.pressure - hold.p0 > FORCE) {
        clearTimeout(hold.t);
        fireHold();
        return;
      }
    }
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, { cx, cy } = centre();
      cam.s = clamp(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, 0.05, 12);
      cam.x = pinch.w.x - (m.x - cx) / cam.s;
      cam.y = pinch.w.y - (m.y - cy) / cam.s;
      detent();
      feelEdge();
      kick();
      onCamera?.();
      return;
    }
    if (!pan) return;
    const p = local(e), dx = p.x - pan.p.x, dy = p.y - pan.p.y;
    if (!moved && Math.hypot(dx, dy) > 6) moved = true;
    if (moved) {
      cam.x = pan.cam.x - dx / cam.s;
      cam.y = pan.cam.y - dy / cam.s;
      if (moved) feelEdge();
      samples.push({ t: performance.now(), ...p });
      if (samples.length > 6) samples.shift();
      kick();
      onCamera?.();
    }
  });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = local(e);
    pts.delete(e.pointerId);
    if (hold?.on) {
      const h = hold, lp = loupe;
      hold = null;
      loupe = null;
      kick();
      clearTimeout(h.t);
      onHold("end", e.type === "pointercancel" ? null : lp ? lp.n : hit2(p.x, p.y), e.clientX, e.clientY);
      pan = null;
      return;
    }
    dropHold();
    if (pinch) {
      if (pts.size < 2) {
        pinch = null;
        pan = null;
      }
      return;
    }
    if (pan && moved && samples.length > 1) {
      const a = samples[0], b = samples[samples.length - 1], dt = Math.max(16, b.t - a.t);
      if (performance.now() - b.t < 80) vel = { x: -(b.x - a.x) / dt / cam.s, y: -(b.y - a.y) / dt / cam.s };
      kick();
    } else if (pan && !moved && e.type === "pointerup") {
      const now = performance.now();
      if (now - lastTap < 280) {
        const w = toWorld(p.x, p.y);
        lastTap = 0;
        const s = clamp(cam.s * 2.2, 0.05, 12), { cx, cy } = centre();
        flyTo({ x: w.x - (p.x - cx) / s, y: w.y - (p.y - cy) / s, s }, 420);
      } else {
        lastTap = now;
        const k = onLayer && ringAt(p.x, p.y);
        if (k) onLayer(k);
        else onTap?.(hit2(p.x, p.y));
      }
    }
    pan = null;
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    tween = null;
    vel = null;
    const p = local(e), w = toWorld(p.x, p.y), { cx, cy } = centre();
    cam.s = clamp(cam.s * Math.exp(-e.deltaY * 16e-4), 0.05, 12);
    cam.x = w.x - (p.x - cx) / cam.s;
    cam.y = w.y - (p.y - cy) / cam.s;
    detent();
    kick();
    onCamera?.();
  }, { passive: false });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  function hit2(sx, sy) {
    for (const g2 of tags) if (sx >= g2.l && sx <= g2.r && sy >= g2.t && sy <= g2.b) return g2.n;
    const w = toWorld(sx, sy);
    let best = null, bd = Infinity;
    for (const n of g.byId.values()) {
      if (n.level === 0 || (n.al ?? 1) < 0.2) continue;
      const rad = n.level === 4 ? Math.max(DOT + 4, 14 / cam.s) : (n.level === 1 ? 30 : n.level === 2 ? 18 : 14) / Math.min(cam.s, 1.4);
      const d = Math.hypot(n.x - w.x, n.y - w.y);
      if (d < rad && d / rad < bd) {
        bd = d / rad;
        best = n;
      }
    }
    return best;
  }
  let lastFit = 0;
  const tags = [];
  function kick() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (!canvas.isConnected || !canvas.width || !canvas.height) return;
    const dt = clamp(now - last, 0, 64);
    last = now;
    let busy = false;
    if (tween) {
      const k = clamp((now - tween.t0) / tween.ms, 0, 1), e = easeIO(k), { from, to, dip } = tween;
      cam.s = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e) * (1 - dip * Math.sin(Math.PI * e));
      cam.x = from.x + (to.x - from.x) * e;
      cam.y = from.y + (to.y - from.y) * e;
      if (k >= 1) tween = null;
      busy = true;
      onCamera?.();
    } else if (vel) {
      cam.x += vel.x * dt;
      cam.y += vel.y * dt;
      const decay = Math.exp(-dt / 260);
      vel.x *= decay;
      vel.y *= decay;
      if (Math.hypot(vel.x, vel.y) * cam.s < 0.01) vel = null;
      busy = true;
      onCamera?.();
      feelEdge();
    }
    {
      const r = R(), fit = Math.min(r.w, r.h);
      if (lastFit && Math.abs(fit - lastFit) > 0.5 && !tween && !pinch) {
        cam.s = clamp(cam.s * fit / lastFit, 0.015, 12);
        busy = true;
        onCamera?.();
      }
      lastFit = fit;
    }
    const kA = 1 - Math.exp(-dt / 110), kP = 1 - Math.exp(-dt / 150);
    for (const n of g.byId.values()) {
      const t = n.target ?? 1;
      if (Math.abs((n.al ?? 0) - t) > 4e-3) {
        n.al = (n.al ?? 0) + (t - (n.al ?? 0)) * kA;
        busy = true;
      } else n.al = t;
      if (Math.abs(n.dx - n.x) + Math.abs(n.dy - n.y) > 0.05) {
        n.dx += (n.x - n.dx) * kP;
        n.dy += (n.y - n.dy) * kP;
        busy = true;
      } else {
        n.dx = n.x;
        n.dy = n.y;
      }
    }
    const bt = reduced ? 1 : (now - bloom0) / 1e3;
    if (bt < 1.4) busy = true;
    const lk = links ? clamp((now - links.t0) / (reduced ? 1 : 650), 0, 1) : 1;
    if (lk < 1) busy = true;
    linkK = easeIO(lk);
    if (form) {
      const t = form.on ? 1 : 0;
      form.k += (t - form.k) * (reduced ? 1 : 1 - Math.exp(-dt / 420));
      if (Math.abs(t - form.k) < 2e-3) form.k = t;
      else busy = true;
      if (!form.on && form.k === 0) {
        for (const n of g.leaves) n.fm = null;
        form = null;
        gen++;
        busy = true;
      }
    }
    fe = form ? easeIO(form.k) : 0;
    const live = !!(motion && playing && !playing.paused && !reduced);
    dk += ((live ? 1 : 0) - dk) * (1 - Math.exp(-dt / 260));
    if (!live && dk < 3e-3) dk = 0;
    const dm = (1 - fe) * dk * zoomDamp(cam.s, Math.min(W, H) * 0.95 / (2 * (g.outer + 30)));
    lblK = lite ? 1 - fe : (1 - clamp(dm * 4, 0, 1)) * (1 - fe);
    const settled = !busy;
    danceK = clamp(dm * 4, 0, 1);
    if (dm < 3e-3) {
      poses = null;
      tufts.clear();
    } else {
      poses = dancePoses(dm, dt / 1e3);
      busy = true;
    }
    if (fly && !gp && poses && settled && flyOn && (step = !step)) {
      kick();
      return;
    }
    place(bt);
    draw(now, bt, busy, settled);
    if (busy || glow || playing && (!playing.paused || playing.loading) || performance.now() - landT < 460) kick();
  }
  function dancePoses(dm, dts) {
    const b = playing?.beat?.();
    if (!b) return null;
    const pn = g.byId.get(playing.id), c = pn?.t?.f?.camelot, lensId = org?.id ?? "feel";
    const tune = { bpm: 60 / b.len, key: c ? +String(c).slice(0, -1) : null };
    dpos = b.i + b.ph;
    const out = /* @__PURE__ */ new Map();
    for (const f of g.root.children) {
      const gi = org?.byId?.[f.feel]?.i ?? 0, p = pose(lensId, f.feel, gi, dpos, tune), m = dm * (!pn || pn.feel === f.feel ? 1 : 0.4);
      const k = 1 + (p.k - 1) * m, da = p.da * m, T = tufts.get(f.feel) ?? tufts.set(f.feel, tuft(null, k, da)).get(f.feel), sp = tuftOf(lensId, f.feel, gi, tune.bpm);
      tuft(T, k, da, dts, sp.hz, sp.zeta);
      out.set(f.feel, { k, da, spread: p.spread * m, hop: p.hop * m / cam.s, jit: p.jit * m / cam.s, tw: p.tw * m, open: p.open * m, ac: f.a, step: Math.floor(dpos * 4), T });
    }
    return out;
  }
  const wrap = (d) => d - TAU2 * Math.round(d / TAU2);
  const angOf = (gid, a) => {
    const P = poses?.get(gid);
    return P ? a + P.da + wrap(a - P.ac) * P.spread : a;
  };
  const kOf = (gid) => poses?.get(gid)?.k ?? 1;
  const rnd = (s, n) => {
    const x = Math.sin(s * 9301.17 + n * 49.297) * 43758.5453;
    return x - Math.floor(x);
  };
  function place(bt) {
    const gl2 = [0, 1, 2, 3, 4].map((l) => grow(bt, l));
    const lean = gp && dots && gp.src === dots && flyOn && poses;
    for (const n of g.byId.values()) {
      if (lean && n.level === 4 && n.t.src !== "web" && n.id !== playing?.id && n.id !== focusId) continue;
      const x = n.dx * gl2[n.level], y = n.dy * gl2[n.level], P = poses && (lite ? n.level === 4 : n.level > 0) ? poses.get(n.feel) : null;
      if (!P) {
        n.vx = x;
        n.vy = y;
        n.va = n.a;
        n.vr = 1;
        continue;
      }
      if (n.px !== x || n.py !== y) {
        n.px = x;
        n.py = y;
        n.pr = Math.hypot(x, y);
        n.pa = Math.atan2(y, x);
        if (n.level === 4) {
          n.ap = Math.atan2(n.parent.dy, n.parent.dx);
          n.ro = rowOff(n);
        }
      }
      const T = n.level === 4 ? P.T : null;
      let r = n.pr * P.k, a = n.pa + P.da + wrap(n.pa - P.ac) * P.spread;
      if (T) {
        const st = ((T.spread || 0) + (P.open || 0)) * (0.8 + 0.4 * (n.seed ??= seedOf(n.id)));
        r = (n.pr - n.ro) * T.y + n.ro * (1 + st);
        a = n.ap + wrap(n.pa - n.ap) * (1 + 0.35 * st) + T.a + wrap(n.pa - P.ac) * P.spread;
      }
      n.va = n.a == null ? a : n.a + P.da + wrap(n.a - P.ac) * P.spread;
      n.vr = 1;
      let jx = 0, jy = 0;
      if (n.level === 4) {
        const s = n.seed ??= seedOf(n.id);
        if (P.hop) r += P.hop * (s < 0.5 ? 1 : -0.6);
        if (P.jit) {
          jx = (rnd(s, P.step) - 0.5) * 2 * P.jit;
          jy = (rnd(s + 0.37, P.step) - 0.5) * 2 * P.jit;
        }
        if (P.tw) n.vr = 1 + 0.6 * P.tw * (0.5 + 0.5 * Math.sin(TAU2 * (dpos / 4 + s)));
      }
      n.vx = Math.cos(a) * r + jx;
      n.vy = Math.sin(a) * r + jy;
    }
    if (!fe) return;
    const F = formGeom();
    for (const n of g.leaves) {
      const c = n.fm;
      if (!c) continue;
      const s = n.seed ??= seedOf(n.id), k = easeIO(clamp(form.k * 1.5 - s * 0.5, 0, 1));
      n.vx += (F.wx(F.sx0 + (c[0] + 0.5) * F.m) - n.vx) * k;
      n.vy += (F.wy(F.sy0 + (c[1] + 0.5) * F.m) - n.vy) * k;
    }
  }
  function draw(now, bt, busy, settled) {
    const key = [cam.x, cam.y, cam.s, W, H, dpr, gen, focusId, hoverId].join("|");
    if (fly && poses && settled) {
      if (key + "|base" !== layerKey) {
        const pz = poses;
        poses = null;
        ctx = screen;
        drawStatic(bt, "base");
        poses = pz;
        layerKey = key + "|base";
      }
      ctx = fctx;
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.clearRect(0, 0, fly.width, fly.height);
      flyOn = true;
      drawStatic(bt, "dots");
      if (fe < 0.05) drawOverlay(bt);
      drawLoupe();
      ctx = screen;
      return;
    }
    if (flyOn) {
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.clearRect(0, 0, fly.width, fly.height);
      flyOn = false;
      gp?.clear();
    }
    if (busy) {
      ctx = screen;
      drawStatic(bt);
      layerKey = "";
    } else {
      if (key !== layerKey) {
        ctx = lctx;
        drawStatic(bt);
        ctx = screen;
        layerKey = key;
      }
      screen.setTransform(1, 0, 0, 1, 0, 0);
      screen.globalAlpha = 1;
      if (backdrop || CSSBG) screen.clearRect(0, 0, canvas.width, canvas.height);
      screen.drawImage(layer, 0, 0);
    }
    if (fe < 0.05) drawOverlay(bt);
    drawLoupe();
  }
  const grow = (bt, lvl) => clamp(easeOutBack(clamp((bt - lvl * 0.11) / 0.75, 0, 1)), 0, 1.2);
  function drawStatic(bt, part = "all") {
    const P = pal(), { cx, cy } = centre(), s = cam.s;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    if (part !== "dots") {
      const gx = cx - cam.x * s, gy = cy - cam.y * s, gr = Math.max(60, g.outer * s * 1.05), glowC = theme === "dark" ? "rgba(95,211,220,.06)" : "rgba(47,111,214,.05)";
      if (CSSBG && !backdrop) {
        ctx.clearRect(0, 0, W, H);
        const bgCss = `radial-gradient(circle ${gr.toFixed(1)}px at ${gx.toFixed(1)}px ${gy.toFixed(1)}px, ${glowC}, rgba(0,0,0,0)) ${P.bg}`;
        if (bgCss !== canvas._bg) canvas.style.background = canvas._bg = bgCss;
      } else {
        if (CSSBG && canvas._bg) canvas.style.background = canvas._bg = "";
        if (backdrop) {
          ctx.clearRect(0, 0, W, H);
          ctx.globalAlpha = 0.62;
        }
        ctx.fillStyle = P.bg;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        grad.addColorStop(0, glowC);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }
    }
    const F = fe ? formGeom() : null, fo = 1 - fe;
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (cx - cam.x * s), dpr * (cy - cam.y * s));
    const gr4 = (lvl) => grow(bt, lvl);
    const X = (n) => n.vx, Y = (n) => n.vy;
    const vx0 = cam.x - cx / s - 40, vx1 = cam.x + (W - cx) / s + 40, vy0 = cam.y - cy / s - 40, vy1 = cam.y + (H - cy) / s + 40;
    if (part !== "dots") {
      const inner = g.R4 + 6, outer = g.outer + 2;
      for (const st of g.styles) {
        const a = (st.al ?? 1) * gr4(3) * fo;
        if (a < 0.02) continue;
        ctx.globalAlpha = a * (st.id === focusId || st.id === hoverId ? 0.22 : 0.09);
        ctx.fillStyle = colN(st);
        const b0 = angOf(st.feel, st.a0 - g.step * 0.6), b1 = angOf(st.feel, st.a1 + g.step * 0.6), bk = kOf(st.feel) * gr4(4);
        ctx.beginPath();
        ctx.arc(0, 0, outer * bk, b0, b1);
        ctx.arc(0, 0, inner * bk, b1, b0, true);
        ctx.closePath();
        ctx.fill();
      }
      ctx.lineCap = "round";
      for (const n of g.byId.values()) {
        if (n.level === 0 || n.level === 4) continue;
        const p = n.parent, a = Math.min(n.al ?? 1, p.al ?? 1) * fo;
        if (a < 0.02) continue;
        ctx.globalAlpha = a * (p.level === 0 ? 0.28 : 0.6);
        ctx.strokeStyle = colN(n);
        ctx.lineWidth = (a > 0.5 && lit ? 2 : 1.2) / Math.max(s, 0.35);
        ctx.beginPath();
        if (p.level === 0) {
          ctx.moveTo(0, 0);
          ctx.lineTo(X(n), Y(n));
        } else {
          const rm = (Math.hypot(X(p), Y(p)) + Math.hypot(X(n), Y(n))) / 2;
          ctx.moveTo(X(p), Y(p));
          ctx.bezierCurveTo(Math.cos(p.va) * rm, Math.sin(p.va) * rm, Math.cos(n.va) * rm, Math.sin(n.va) * rm, X(n), Y(n));
        }
        ctx.stroke();
      }
      const ln = links && g.byId.get(links.from);
      if (ln) {
        const x0 = X(ln), y0 = Y(ln);
        for (const { id, w } of links.list) {
          const m = g.byId.get(id);
          if (!m) continue;
          const x1 = poses && m.px != null ? m.px : X(m), y1 = poses && m.py != null ? m.py : Y(m), bx = (x0 + x1) * 0.22, by = (y0 + y1) * 0.22;
          const k = linkK, ax = x0 + (bx - x0) * k, ay = y0 + (by - y0) * k, cx2 = bx + (x1 - bx) * k, cy2 = by + (y1 - by) * k;
          ctx.globalAlpha = (0.25 + 0.6 * w) * fo * (1 - 0.6 * danceK);
          ctx.strokeStyle = lens && lens(m.t) || colN(m);
          ctx.lineWidth = (1 + 1.6 * w) / Math.max(s, 0.35);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(ax, ay, ax + (cx2 - ax) * k, ay + (cy2 - ay) * k);
          ctx.stroke();
        }
      }
    }
    if (part !== "base") {
      const g4 = gr4(4);
      let buckets = /* @__PURE__ */ new Map(), rings2 = [];
      const keep = part === "dots" ? dots && dots.key === layerKey && dots : null, rec = part === "dots" && !keep ? dots = { key: layerKey, b: /* @__PURE__ */ new Map(), rings: [] } : null;
      const onGpu = gp && ctx === fctx;
      if (keep && onGpu) for (const n of keep.rings) rings2.push(n.vx, n.vy, n.br * n.vr);
      else if (keep) {
        for (const [k, ns] of keep.b) {
          const b = [];
          for (const n of ns) b.push(n.vx, n.vy, n.br * n.vr);
          buckets.set(k, b);
        }
        for (const n of keep.rings) rings2.push(n.vx, n.vy, n.br * n.vr);
      } else for (const n of g.leaves) {
        const x = n.vx, y = n.vy;
        if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue;
        const a0 = n.al ?? 1, fm = F && n.fm, a = !F ? a0 : fm ? a0 + (1 - a0) * fe : a0 * fo;
        if (a < 0.02) continue;
        const on = a > 0.5;
        let r = (n.t.src === "shortlist" && on ? DOT * 1.25 : DOT) * (0.6 + 0.4 * a) * n.vr;
        if (fm) {
          if (fm[2]) r *= 1 - fe;
          else r += (F.r * (0.8 + 0.2 * Math.sin(F.t - Math.hypot(fm[0] - F.c, fm[1] - F.c) * 0.55)) - r) * fe;
        }
        const k = (on || fm ? lens ? lens(n.t) ?? P.mute : colN(n) : P.dim) + "|" + (fm ? fm[2] ? Math.round((1 - fe) * 8) / 8 : 1 : on ? Math.round(a * 8) / 8 : 0.55);
        let b = buckets.get(k);
        if (!b) buckets.set(k, b = []);
        b.push(x, y, r);
        if (n.t.src === "web" && on && !fm) rings2.push(x, y, r);
        if (rec) {
          n.br = r / n.vr;
          let ns = rec.b.get(k);
          if (!ns) rec.b.set(k, ns = []);
          ns.push(n);
          if (n.t.src === "web" && on && !fm) rec.rings.push(n);
        }
      }
      const tiny = 2.5 / (s * dpr);
      if (onGpu) {
        if (gp.src !== dots) gp.load(dots, seedOf);
        gp.dance(ctx.getTransform(), glc.width, glc.height, poses, dpos);
      } else for (const [k, b] of buckets) {
        const [c, a] = k.split("|");
        if (+a < 0.02) continue;
        ctx.beginPath();
        for (let i = 0; i < b.length; i += 3) {
          const r = b[i + 2];
          if (r < tiny) {
            const h = r * 0.886;
            ctx.rect(b[i] - h, b[i + 1] - h, h * 2, h * 2);
          } else {
            ctx.moveTo(b[i] + r, b[i + 1]);
            ctx.arc(b[i], b[i + 1], r, 0, TAU2);
          }
        }
        ctx.globalAlpha = +a;
        ctx.fillStyle = c;
        ctx.fill();
      }
      if (F) drawFinders(F);
      if (rings2.length) {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 1 / Math.max(s, 0.5);
        ctx.beginPath();
        for (let i = 0; i < rings2.length; i += 3) {
          ctx.moveTo(rings2[i] + rings2[i + 2], rings2[i + 1]);
          ctx.arc(rings2[i], rings2[i + 1], rings2[i + 2], 0, TAU2);
        }
        ctx.stroke();
      }
    }
    if (part !== "dots") {
      for (const n of g.byId.values()) {
        if (n.level === 4) continue;
        const a = (n.al ?? 1) * clamp(gr4(n.level), 0, 1) * fo;
        if (a < 0.02) continue;
        const x = X(n), y = Y(n), c = colN(n), k = Math.max(s, 0.45), sel = n.id === focusId || n.id === hoverId;
        ctx.globalAlpha = a;
        if (n.level === 0) {
          ctx.fillStyle = P.ink;
          ctx.beginPath();
          ctx.arc(0, 0, 7 / Math.max(s, 0.6), 0, TAU2);
          ctx.fill();
          continue;
        }
        const r = (n.level === 1 ? 26 : n.level === 2 ? 11 : 7.5) / Math.min(k, 1.6) * Math.min(1, 0.55 + s);
        ctx.fillStyle = P.bg;
        ctx.strokeStyle = c;
        ctx.lineWidth = (sel ? 3 : 1.8) / Math.min(k, 1.6);
        ctx.beginPath();
        if (n.level === 2) ctx.roundRect(x - r, y - r, r * 2, r * 2, r * 0.55);
        else ctx.arc(x, y, r, 0, TAU2);
        ctx.fill();
        ctx.stroke();
        if (n.level === 1) {
          ctx.globalAlpha = a * 0.22;
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(x, y, r * 0.62, 0, TAU2);
          ctx.fill();
        }
      }
      tags.length = 0;
      const away = [];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      const sx = (n) => cx + (X(n) - cam.x) * s, sy = (n) => cy + (Y(n) - cam.y) * s;
      ctx.lineJoin = "round";
      ctx.textBaseline = "middle";
      for (const n of g.byId.values()) {
        if (n.level === 0 || n.level === 4) continue;
        const a = (n.al ?? 1) * clamp(gr4(n.level) * 1.2 - 0.2, 0, 1) * fo;
        const minS = [0, 0, 0.42, 0.95][n.level], fade = clamp((s - minS) / (minS * 0.35 + 0.05), 0, 1);
        const k = n.level === 1 ? Math.max(lblK, 0.9) : lblK;
        if (a * fade * k < 0.05) continue;
        let x = sx(n), y = sy(n);
        if (x < -120 || x > W + 120 || y < -40 || y > H + 40) {
          if (n.level === 1 && s >= 1.2) away.push(n);
          continue;
        }
        ctx.globalAlpha = a * fade * k;
        const ux = Math.cos(n.va), uy = Math.sin(n.va);
        if (n.level === 1) {
          ctx.font = "13px 'Archivo Black', sans-serif";
          text(n.name.toUpperCase(), x + ux * 38 * Math.min(1, 0.55 + s), y + uy * 30 * Math.min(1, 0.55 + s), ux, col(n.feel), P.bg, n);
        } else if (n.level === 2) {
          ctx.font = "600 12px 'Instrument Sans', sans-serif";
          text(n.name, x + ux * 18, y + uy * 18, ux, P.ink, P.bg);
        } else {
          ctx.font = "11px 'IBM Plex Mono', monospace";
          text(n.name, x + ux * 14, y + uy * 14, ux, P.mute, P.bg);
        }
      }
      if (away.length) {
        const r = R(), mx = r.x + r.w / 2, my = r.y + r.h / 2, near = /* @__PURE__ */ new Map();
        for (const L of g.leaves) {
          const d = (X(L) - cam.x) ** 2 + (Y(L) - cam.y) ** 2, b = near.get(L.feel);
          if (!b || d < b.d) near.set(L.feel, { L, d });
        }
        ctx.font = "10px 'Archivo Black', sans-serif";
        const put = [];
        for (const n of away.map((n2) => ({ n: n2, b: near.get(n2.feel) })).filter((o) => o.b).sort((a, b) => a.b.d - b.b.d)) {
          const qx = sx(n.b.L), qy = sy(n.b.L);
          if (qx > r.x && qx < r.x + r.w && qy > r.y && qy < r.y + r.h) continue;
          const dx = qx - mx, dy = qy - my, k = Math.min((r.w / 2 - 44) / Math.abs(dx || 1e-6), (r.h / 2 - 14) / Math.abs(dy || 1e-6));
          const px = mx + dx * k, py = my + dy * k, lab = (dx < 0 ? "\u2039 " : "") + n.n.name.toUpperCase() + (dx >= 0 ? " \u203A" : ""), w2 = ctx.measureText(lab).width / 2 + 6;
          if (put.some((o) => Math.abs(o.x - px) < o.w + w2 && Math.abs(o.y - py) < 18)) continue;
          put.push({ x: px, y: py, w: w2 });
          ctx.globalAlpha = 0.8;
          text(lab, px, py, 0, col(n.n.feel), P.bg, n.n);
        }
      }
    }
  }
  let glow = null;
  function setGlow(gid) {
    const now = performance.now();
    if (gid) {
      const f = g.byId.get("f:" + gid);
      glow = { gid, f, t0: now, out: 0, k: 0, k0: 0 };
    } else if (glow) glow.out = glow.out || now;
    kick();
  }
  function drawGlow(P) {
    const now = performance.now(), G = glow, f = G.f, sm = (x) => x * x * (3 - 2 * x);
    G.k = G.out ? Math.max(0, G.k0 * (1 - (now - G.out) / 480)) : Math.min(1, (now - G.t0) / 320);
    if (G.out && G.k <= 0) {
      glow = null;
      return;
    }
    if (!G.out) G.k0 = G.k;
    const k = sm(G.k), reach = g.outer + 30, run = reduced ? 1 : clamp((now - G.t0) / 1100, 0, 1), R2 = reach * (1 - Math.pow(1 - run, 4)) + 1;
    const s = cam.s, px = 1 / s, c = f ? colN(f) : P.ink, FE = 90;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 0.32 * k;
    ctx.fillStyle = P.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const hr = 34 * px, hub = ctx.createRadialGradient(0, 0, 0, 0, 0, hr);
    hub.addColorStop(0, c);
    hub.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = k * 0.45;
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(0, 0, hr, 0, TAU2);
    ctx.fill();
    if (f) {
      const nodes = subtree(f).map((id) => g.byId.get(id)), arms = nodes.filter((n) => n.level < 4), leaves = nodes.filter((n) => n.level === 4 && (n.al ?? 1) > 0.5);
      const fr = ctx.createRadialGradient(0, 0, Math.max(0, R2 - FE), 0, 0, R2 + 1);
      fr.addColorStop(0, c);
      fr.addColorStop(1, "rgba(0,0,0,0)");
      ctx.lineCap = "round";
      ctx.strokeStyle = R2 > FE ? fr : c;
      for (const [w, a] of [[4.5, 0.1], [1.5, 0.6]]) {
        ctx.globalAlpha = a * k;
        ctx.lineWidth = w * px;
        ctx.beginPath();
        for (const n of arms) {
          const p = n.parent, x = n.vx, y = n.vy;
          if (p.level === 0) {
            ctx.moveTo(0, 0);
            ctx.lineTo(x, y);
            continue;
          }
          const rm = (Math.hypot(p.vx, p.vy) + Math.hypot(x, y)) / 2;
          ctx.moveTo(p.vx, p.vy);
          ctx.bezierCurveTo(Math.cos(p.va) * rm, Math.sin(p.va) * rm, Math.cos(n.va) * rm, Math.sin(n.va) * rm, x, y);
        }
        ctx.stroke();
      }
      const steps = [[], [], [], []];
      for (const n of leaves) {
        const d = (R2 - Math.hypot(n.vx, n.vy)) / FE;
        if (d > 0) steps[Math.min(3, Math.floor(sm(Math.min(1, d)) * 4))].push(n);
      }
      ctx.fillStyle = c;
      steps.forEach((list, i) => {
        if (!list.length) return;
        const a = k * (i + 1) / 4;
        ctx.globalAlpha = 0.12 * a;
        ctx.beginPath();
        for (const n of list) {
          const r = DOT * 2 * n.vr;
          ctx.moveTo(n.vx + r, n.vy);
          ctx.arc(n.vx, n.vy, r, 0, TAU2);
        }
        ctx.fill();
        ctx.globalAlpha = 0.7 * a;
        ctx.beginPath();
        for (const n of list) {
          const r = DOT * 1.05 * n.vr;
          ctx.moveTo(n.vx + r, n.vy);
          ctx.arc(n.vx, n.vy, r, 0, TAU2);
        }
        ctx.fill();
      });
    }
    ctx.restore();
  }
  function drawOverlay(bt) {
    const P = pal(), { cx, cy } = centre(), s = cam.s, g4 = grow(bt, 4);
    const X = (n) => n.vx, Y = (n) => n.vy;
    const sx = (n) => cx + (X(n) - cam.x) * s, sy = (n) => cy + (Y(n) - cam.y) * s;
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (cx - cam.x * s), dpr * (cy - cam.y * s));
    if (glow) {
      drawGlow(P);
      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (cx - cam.x * s), dpr * (cy - cam.y * s));
    }
    const pn = playing && g.byId.get(playing.id);
    if (pn) {
      const x = pn.vx, y = pn.vy, c = colN(pn), px = 1 / s;
      const b = playing.paused || reduced ? null : playing.beat?.(), env = b ? Math.exp(-b.ph * (DECAY[pn.t.feel] ?? 5)) : 0;
      if (b) {
        ctx.globalAlpha = env * (0.25 + 0.45 * b.acc);
        ctx.strokeStyle = c;
        ctx.lineWidth = 2 * px;
        ctx.beginPath();
        ctx.arc(x, y, DOT + 3 + (1 - Math.exp(-b.ph * 3)) * (10 + 10 * b.acc) * Math.max(px * 2, 0.6), 0, TAU2);
        ctx.stroke();
        if (b.acc >= 0.7) {
          ctx.lineCap = "round";
          for (let n = pn.parent; n && n.level > 0; n = n.parent) {
            const p = n.parent, nx = n.vx, ny = n.vy, qx = p.vx || 0, qy = p.vy || 0;
            ctx.globalAlpha = env * (0.35 + 0.4 * b.acc);
            ctx.strokeStyle = colN(n);
            ctx.lineWidth = (1.4 + 1.8 * b.acc) * px;
            ctx.beginPath();
            ctx.moveTo(qx, qy);
            if (p.level === 0) ctx.lineTo(nx, ny);
            else {
              const rm = (Math.hypot(qx, qy) + Math.hypot(nx, ny)) / 2;
              ctx.bezierCurveTo(Math.cos(p.va) * rm, Math.sin(p.va) * rm, Math.cos(n.va) * rm, Math.sin(n.va) * rm, nx, ny);
            }
            ctx.stroke();
          }
        }
        if (b.acc === 1) {
          if (wedge.id !== pn.feel || wedge.g !== g) {
            let a0 = Infinity, a1 = -Infinity;
            for (const st of g.styles) if (st.feel === pn.feel) {
              a0 = Math.min(a0, st.a0);
              a1 = Math.max(a1, st.a1);
            }
            Object.assign(wedge, { id: pn.feel, g, a0, a1 });
          }
          ctx.globalAlpha = env * 0.6;
          ctx.strokeStyle = col(pn.feel);
          ctx.lineWidth = 3 * px;
          ctx.beginPath();
          ctx.arc(0, 0, (g.outer + 8) * g4 * kOf(pn.feel), angOf(pn.feel, wedge.a0 - g.step * 0.6), angOf(pn.feel, wedge.a1 + g.step * 0.6));
          ctx.stroke();
          ctx.globalAlpha = env * 0.18;
          ctx.lineWidth = 1.5 * px;
          ctx.beginPath();
          ctx.arc(0, 0, g.R4 * (0.98 + 0.04 * (1 - env)) * g4, 0, TAU2);
          ctx.stroke();
        }
      }
      const rr = DOT + 4.5, ago = performance.now() - landT;
      if (playing.loading && !reduced) {
        const k = performance.now() % 700 / 700;
        ctx.globalAlpha = 0.25 + 0.6 * k;
        ctx.strokeStyle = c;
        ctx.lineWidth = 2 * px;
        ctx.beginPath();
        ctx.arc(x, y, rr + (1 - k) * (1 - k) * 22 * px, 0, TAU2);
        ctx.stroke();
      }
      if (ago < 460 && !reduced) {
        const k = ago / 460;
        ctx.globalAlpha = 0.85 * (1 - k);
        ctx.strokeStyle = c;
        ctx.lineWidth = (2.6 - 1.6 * k) * px;
        ctx.beginPath();
        ctx.arc(x, y, rr + (1 - (1 - k) ** 3) * 30 * px, 0, TAU2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2.6 * px;
      ctx.strokeStyle = P.line;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, TAU2);
      ctx.stroke();
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + TAU2 * clamp(playing.progress?.() ?? 0, 0, 1));
      ctx.stroke();
      ctx.fillStyle = P.ink;
      ctx.beginPath();
      ctx.arc(x, y, DOT * 0.55, 0, TAU2);
      ctx.fill();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.textBaseline = "middle";
    drawRings(P, sx, sy);
    const pills = lblK < 0.05 ? [] : [.../* @__PURE__ */ new Set([rings ? null : playing?.id, rings ? null : focusId, ...links && linkK > 0.9 ? links.list.slice(0, 5).map((l) => l.id) : [], ...s > 0.7 ? featured : []])].map((id) => g.byId.get(id)).filter((n) => n?.level === 4);
    ctx.font = "italic 14px 'Instrument Serif', serif";
    const placed = [];
    for (const n of pills) {
      const x = sx(n), y = sy(n), rg = R();
      if (x < -20 || x > W + 20 || y < rg.y || y > rg.y + rg.h) continue;
      const label = n.t.title.length > 30 ? n.t.title.slice(0, 29) + "\u2026" : n.t.title, w = ctx.measureText(label).width + 16, h = 22;
      let bx = x + 10, by = y - h - 6;
      if (bx + w > W - 6) bx = x - w - 10;
      if (by < rg.y + 4) by = y + 8;
      if (placed.some((p) => bx < p.x + p.w && bx + w > p.x && by < p.y + p.h && by + h > p.y)) continue;
      placed.push({ x: bx, y: by, w, h });
      ctx.globalAlpha = Math.max(0.35, n.al ?? 1) * lblK;
      ctx.fillStyle = P.panel;
      ctx.strokeStyle = colN(n);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, w, h, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = P.ink;
      ctx.textAlign = "left";
      ctx.fillText(label, bx + 8, by + h / 2 + 0.5);
    }
  }
  const ranges = /* @__PURE__ */ new Map();
  const envRange = (env) => {
    let r = ranges.get(env);
    if (!r) {
      const xs = [...env].map(Number), lo = Math.min(...xs);
      ranges.set(env, r = [lo, Math.max(lo + 1, ...xs)]);
    }
    return r;
  };
  function drawRings(P, sx, sy) {
    rings = null;
    const k = layerK(), pn = playing && g.byId.get(playing.id), L = k > 0 && pn && layersOf?.(pn.id);
    if (!L?.lanes?.length) return;
    const x = sx(pn), y = sy(pn), prog = clamp(playing.progress?.() ?? 0, 0, 1), now = -Math.PI / 2 + TAU2 * prog;
    rings = { x, y, lanes: L.lanes };
    ctx.lineCap = "butt";
    L.lanes.forEach((ln, i) => {
      const r = RING0 + i * RING_W, env = ln.env, [lo, hi] = envRange(env), N = Math.min(env.length, Math.max(48, Math.round(r * 2.2))), step2 = env.length / N;
      ctx.globalAlpha = k * 0.12;
      ctx.strokeStyle = ln.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU2);
      ctx.stroke();
      ctx.lineWidth = Math.max(1.2, TAU2 * r / N * 0.62);
      for (const played of [true, false]) {
        ctx.globalAlpha = k * (ln.on ? played ? 1 : 0.3 : 0.08);
        ctx.beginPath();
        for (let j = 0; j < N; j++) {
          const f = j / N;
          if (f < prog !== played) continue;
          let v = 0;
          for (let q = Math.floor(j * step2); q < Math.min(env.length, Math.floor((j + 1) * step2) || 1); q++) v = Math.max(v, +env[q]);
          if (v <= lo && lo === 0) continue;
          const a = -Math.PI / 2 + TAU2 * (f + 0.5 / N), h = (RING_W - 3) * (0.12 + 0.88 * (v - lo) / (hi - lo)) / 2, c = Math.cos(a), s2 = Math.sin(a);
          ctx.moveTo(x + c * (r - h), y + s2 * (r - h));
          ctx.lineTo(x + c * (r + h), y + s2 * (r + h));
        }
        ctx.stroke();
      }
    });
    const rOut = RING0 + L.lanes.length * RING_W;
    ctx.globalAlpha = k;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(now) * (RING0 - 6), y + Math.sin(now) * (RING0 - 6));
    ctx.lineTo(x + Math.cos(now) * (rOut - 2), y + Math.sin(now) * (rOut - 2));
    ctx.stroke();
    ctx.font = "10px 'IBM Plex Mono', monospace";
    ctx.textBaseline = "middle";
    const lx = x - rOut - 10, n = L.lanes.length;
    L.lanes.forEach((ln, i) => {
      const ly = y + ((n - 1) / 2 - i) * 14;
      ctx.globalAlpha = k * (ln.on ? 1 : 0.35);
      text(ln.name.split(" ")[0].toLowerCase(), lx - 10, ly, -1, ln.color, P.bg);
      ctx.fillStyle = ln.color;
      ctx.beginPath();
      ctx.arc(lx - 3, ly, 3, 0, TAU2);
      ctx.fill();
    });
  }
  function text(str, x, y, ux, fill, halo, node) {
    ctx.textAlign = Math.abs(ux) < 0.3 ? "center" : ux > 0 ? "left" : "right";
    if (node) {
      const w = ctx.measureText(str).width, l = ctx.textAlign === "center" ? x - w / 2 : ctx.textAlign === "left" ? x : x - w;
      tags.push({ n: node, l: l - 8, r: l + w + 8, t: y - 16, b: y + 16 });
    }
    ctx.strokeStyle = halo;
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.strokeText(str, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(str, x, y);
  }
  let hoverId = null;
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || pan) return;
    const p = local(e), h = hit2(p.x, p.y);
    const id = h?.id ?? null;
    canvas.style.cursor = h ? "pointer" : "grab";
    if (id !== hoverId) {
      hoverId = id;
      kick();
    }
  });
  resize();
  return {
    get graph() {
      return g;
    },
    get cam() {
      return cam;
    },
    setMotion(v) {
      motion = !!v;
      kick();
    },
    get motion() {
      return motion;
    },
    get labels() {
      return lblK;
    },
    get tags() {
      return tags.map((g2) => ({ id: g2.n.id, feel: g2.n.feel, x: (g2.l + g2.r) / 2, y: (g2.t + g2.b) / 2 }));
    },
    setFormation,
    get formation() {
      return !!form?.on;
    },
    setTracks,
    setGlow,
    get glow() {
      return glow && { gid: glow.gid, k: glow.k };
    },
    setLit,
    setFeatured,
    setPlaying,
    setTheme,
    setLens,
    setLinks,
    setLayers,
    zoomOn,
    focus,
    flyToIds,
    fitAll,
    kick,
    resize,
    flyCam(c, ms) {
      flyTo({ ...c }, ms);
    },
    get layerK() {
      return layerK();
    },
    get region() {
      return R();
    },
    setBackdrop,
    get loupe() {
      return loupe && { ...loupeAt(), m: loupe.m, id: loupe.n?.id ?? null, cross: loupe.w };
    },
    // Is this node's dot at least m px inside the free region, on screen right now?
    screenOf(id) {
      const n = g.byId.get(id);
      if (!n) return null;
      const { cx, cy } = centre();
      return { x: cx + (n.vx - cam.x) * cam.s, y: cy + (n.vy - cam.y) * cam.s };
    },
    inView(id, m = 0) {
      const p = this.screenOf(id), r = R();
      return !!p && p.x >= r.x + m && p.x <= r.x + r.w - m && p.y >= r.y + m && p.y <= r.y + r.h - m;
    },
    get focusId() {
      return focusId;
    },
    set focusId(v) {
      focusId = v;
      kick();
    }
  };
}

// src/taxonomy.js
var WHEEL = [
  {
    id: "think",
    name: "Think",
    ask: "principles, reasoning, how to decide",
    hue: ["#6d4bc4", "#b59cff"],
    cats: ["pstack"],
    words: "principle think reason decide decision why how plan architect interrogate reflect sharpen design-space foundational laziness premise teach explain bro recall in-your-own-words correct taste critique critic"
  },
  {
    id: "products",
    name: "Your apps",
    ask: "the apps and sites you're building",
    hue: ["#c27c0e", "#ffbf4d"],
    cats: [],
    words: "dash garden room garden-room kingdom ace campus anki southpaw sport gev noop pomerado quackles glide lawnchair detent z0live omarchy neuroforge limitless app game site lab almanac"
  },
  {
    id: "craft",
    name: "Craft",
    ask: "pictures, film, music, 3D, design",
    hue: ["#c2457a", "#ff86b8"],
    cats: ["creative", "media"],
    words: "blender render image video film music song sound art design visual ui ux style theme svg comfyui manim p5js threejs gltf mesh texture moss plant botanical lighting scene animation motion fframes fframestudio launch showcase typography infographic diagram sketch quackles"
  },
  {
    id: "build",
    name: "Build",
    ask: "code, tests, git, shipping",
    hue: ["#4f5fb8", "#9aa8ff"],
    cats: ["software-development", "verification", "github"],
    words: "code coding test tests tdd e2e debug debugging git github pr fork branch merge commit review bugbot refactor typescript python node rust bend law laws proof proofs verify verification spike ci build release upstream contribution repo worktree harness gate gates receipts qualification lint"
  },
  {
    id: "agents",
    name: "Agents",
    ask: "Hermes, models, subagents, memory",
    hue: ["#2b8a93", "#5fd3dc"],
    cats: ["autonomous-ai-agents", "jev"],
    words: "hermes agent agents claude codex opencode fable advisor model models routing llm subagent delegate swarm arena orchestration session profile gateway memory skill skills tern omp acp mcp voice realtime prompt goal loop lane lanes vllm token"
  },
  {
    id: "operate",
    name: "Operate & secure",
    ask: "machines, phones, secrets, uptime",
    hue: ["#d6453d", "#ff6b5f"],
    cats: ["devops", "operations"],
    words: "secret secrets intake bws key keys password sudo token vault ssh tailnet tailscale adb phone android device k3s fleet host network router disk cleanup backup offsite restore recovery uptime service systemd install deploy vercel cloudflare gpu cuda pc desktop window display focus root pressure performance"
  },
  {
    id: "research",
    name: "Research",
    ask: "finding out, sources, history",
    hue: ["#2f6fd6", "#6ea8ff"],
    cats: ["research"],
    words: "research arxiv source sources evidence-backed study paper search find recall history dossier corpus frontier kb wiki benchmark eval evaluation survey council lineage provenance replay ecosystem audit forensics x-post geolocation"
  },
  {
    id: "connect",
    name: "Connect",
    ask: "mail, calendar, docs, people",
    hue: ["#1f8a5b", "#4fd69a"],
    cats: ["email", "productivity", "apple", "social-media", "note-taking"],
    words: "email mail inbox gmail calendar docs notion airtable office word excel powerpoint pptx docx xlsx pdf meeting teams discord telegram slack social x twitter xurl obsidian contacts job application"
  }
];
var WHEEL_BY_ID = Object.fromEntries(WHEEL.map((w, i) => [w.id, { ...w, i }]));
var PROOF = /-(qualification|receipts?|gates?|audit|evidence|verification|parity|proof|review|critic|harness|attestation|requalification)$/;
var words = /* @__PURE__ */ new Map();
WHEEL.forEach((w) => {
  for (const t of w.words.split(/\s+/)) if (t && !words.has(t)) words.set(t, []);
  for (const t of w.words.split(/\s+/)) if (t) words.get(t).push(w.id);
});
var cats = new Map(WHEEL.flatMap((w) => w.cats.map((c) => [c, w.id])));
var toks = (s) => String(s ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
function classify(n) {
  const score = /* @__PURE__ */ new Map();
  const add = (id2, w) => score.set(id2, (score.get(id2) ?? 0) + w);
  const id = String(n.id ?? n.label ?? "");
  const nameT = toks(id);
  if (nameT.length > 1) for (const ids of [words.get(nameT.slice(0, 2).join("-")) ?? []]) ids.forEach((x) => add(x, 4));
  nameT.forEach((t, k) => (words.get(t) ?? []).forEach((x) => add(x, k === 0 ? 3 : 2)));
  if (n.category && cats.has(n.category)) add(cats.get(n.category), 2.5);
  for (const t of new Set(toks(n.description))) (words.get(t) ?? []).forEach((x) => add(x, 0.6));
  let best = null, top = 0;
  for (const w of WHEEL) {
    const s = score.get(w.id) ?? 0;
    if (s > top) {
      top = s;
      best = w.id;
    }
  }
  return best;
}

// src/memory-org.js
var ORIGIN = { agent: [0, "agent-made"], learn: [1, "taught (/learn)"], used: [2, "installed"], memory: [0, "agent notes"], profile: [1, "about you"] };
var TINTS = [[0, 6], [14, 12], [-14, -8], [8, -10], [-8, 10], [18, 0], [-18, 4]];
var pretty = (s) => s.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
var tok = (id, k) => String(id).split(/[-_:]/)[k] ?? "";
var originOf = (n) => n.kind === "memory" ? n.memorySource === "profile" ? "profile" : "memory" : n.createdBy === "agent" ? "agent" : n.createdBy === "learn" ? "learn" : "used";
var count = (xs, f) => xs.reduce((m, x) => {
  const k = f(x);
  return m.set(k, (m.get(k) ?? 0) + 1);
}, /* @__PURE__ */ new Map());
var bornOf = (n) => n.createdAt ?? n.timestamp ?? 0;
function toAtlas(graph) {
  const nodes = graph?.nodes ?? [];
  const N = nodes.length;
  const adj = /* @__PURE__ */ new Map();
  const link = (a, b) => {
    if (!adj.has(a)) adj.set(a, /* @__PURE__ */ new Set());
    adj.get(a).add(b);
  };
  for (const e of graph?.edges ?? []) {
    link(e.source, e.target);
    link(e.target, e.source);
  }
  const related = (id) => [...adj.get(id) ?? []];
  const wedge = /* @__PURE__ */ new Map();
  for (const n of nodes) if (n.kind !== "memory") wedge.set(n.id, classify(n) ?? "build");
  for (const n of nodes) if (n.kind === "memory") {
    const votes = count(related(n.id).map((id) => wedge.get(id)).filter(Boolean), (w) => w);
    const top = [...votes.entries()].sort((a, b) => b[1] - a[1] || WHEEL_BY_ID[a[0]].i - WHEEL_BY_ID[b[0]].i)[0];
    wedge.set(n.id, top?.[0] ?? classify({ id: "", description: n.label }) ?? "agents");
  }
  const byId = {};
  WHEEL.forEach((w, i) => {
    byId[w.id] = { i, id: w.id, name: w.name, ask: w.ask, color: w.hue[0], night: w.hue[1], count: 0 };
  });
  const gids = nodes.map((n) => wedge.get(n.id));
  const gN = count(gids, (g) => g);
  const famKey = (n) => tok(n.id, 0) || n.id;
  const keyN = count(nodes.map((n, i) => gids[i] + "|" + famKey(n)), (k) => k);
  const fam = nodes.map((n, i) => {
    const g = gids[i];
    if (n.kind === "memory") return ["~mem", "memories", 1e9 + 1];
    if (gN.get(g) <= 8) return ["all", byId[g].name, 0];
    const k = famKey(n), m = keyN.get(g + "|" + k);
    return m >= Math.max(3, Math.ceil(gN.get(g) / 12)) ? [k, pretty(k), -m] : ["more", "more", 1e9];
  });
  const famSize = count(fam.map((f, i) => gids[i] + "|" + f[0]), (k) => k);
  const famIdx = /* @__PURE__ */ new Map();
  const partN = count(nodes.map((n, i) => gids[i] + "|" + fam[i][0] + "|" + originOf(n)), (k) => k);
  const tracks = nodes.map((n, i) => {
    const gid = gids[i], f = fam[i], fk = gid + "|" + f[0], o = originOf(n);
    byId[gid].count++;
    if (!famIdx.has(fk)) famIdx.set(fk, famIdx.size);
    const split = famSize.get(fk) >= 12 && partN.get(fk + "|" + o) >= 4;
    return {
      id: n.id,
      title: n.label,
      node: n,
      gid,
      origin: ORIGIN[o][1],
      born: bornOf(n),
      // atlas.js: `bpm` orders a style's leaves inner -> outer; `src` "web" rings the dot, "shortlist" enlarges it.
      bpm: n.timestamp ?? 0,
      src: n.pinned ? "shortlist" : n.createdBy === "agent" ? "web" : "",
      a: [f[0], f[1], f[2], TINTS[famIdx.get(fk) % TINTS.length]],
      b: split ? [o, ORIGIN[o][1], ORIGIN[o][0]] : [f[0], f[1], 0],
      order: i
    };
  });
  const org = { byId, of: (t) => t.gid, path: (t) => [t.a, t.b], rows: Math.max(2, Math.min(7, Math.round(N / 250))) };
  const groups = WHEEL.map((w) => byId[w.id]).filter((G) => G.count);
  return { tracks, org, related, groups, timeOrg: { ...org, place: placeByTime } };
}
function placeByTime(g) {
  const L = g.leaves;
  if (!L.length) {
    g.timeRings = [];
    return;
  }
  const ts = L.map((n) => n.t.node.timestamp ?? 0).filter(Boolean);
  const t0 = Math.min(...ts), t1 = Math.max(...ts), R = g.R4, r0 = R * 0.08, span = Math.max(t1 - t0, 1);
  const rOf = (t) => r0 + (R - r0) * ((t || t0) - t0) / span;
  const seed = (s) => {
    let h = 2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
  };
  for (const n of L) {
    const r = rOf(n.t.node.timestamp), a = n.a + (seed(n.id) - 0.5) * g.step * 2.2;
    n.r = r;
    n.x = Math.cos(a) * r;
    n.y = Math.sin(a) * r;
  }
  const out = { 1: R + 120, 2: R + 62, 3: R + 34 };
  for (const n of g.byId.values()) if (n.level > 0 && n.level < 4) {
    n.x = Math.cos(n.a) * out[n.level];
    n.y = Math.sin(n.a) * out[n.level];
  }
  g.outer = R + 24;
  g.R4 = R + 8;
  g.timeRings = dateRings(t0, t1).map(([t, label]) => ({ r: rOf(t), label }));
}
function dateRings(t0, t1) {
  const D = 86400, span = t1 - t0, out = [];
  const fmt = (t, o) => new Date(t * 1e3).toLocaleDateString("en-US", o);
  if (span <= 0) return out;
  if (span < 10 * D) for (let t = Math.ceil(t0 / D) * D; t < t1; t += D) out.push([t, fmt(t, { month: "short", day: "numeric" })]);
  else if (span < 70 * D) {
    const w = 7 * D;
    for (let t = Math.ceil(t0 / w) * w; t < t1; t += w) out.push([t, fmt(t, { month: "short", day: "numeric" })]);
  } else {
    const d = new Date(t0 * 1e3);
    d.setUTCDate(1);
    d.setUTCHours(0, 0, 0, 0);
    const step = span > 900 * D ? 12 : span > 400 * D ? 3 : 1;
    for (d.setUTCMonth(d.getUTCMonth() + 1); d.getTime() / 1e3 < t1; d.setUTCMonth(d.getUTCMonth() + step)) out.push([d.getTime() / 1e3, fmt(d.getTime() / 1e3, step >= 12 ? { year: "numeric" } : { month: "short", year: "2-digit" })]);
  }
  const k = Math.ceil(out.length / 6);
  return out.filter((_, i) => i % k === 0);
}

// src/plugin.js
var ID = "memory-atlas";
var rest = null;
var isOpen = false;
var subs = /* @__PURE__ */ new Set();
var setOpen = (v) => {
  isOpen = typeof v === "function" ? v(isOpen) : v;
  subs.forEach((f) => f());
};
var useOpen = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => isOpen);
var THEMES = {
  dark: { bg: "#0d1112", ink: "#ece8df", mute: "#8f8a80", line: "#2a3033", panel: "rgba(16,21,22,.86)" },
  light: { bg: "#f4f2ed", ink: "#1b1a17", mute: "#8a857a", line: "#dedad1", panel: "rgba(250,249,246,.9)" }
};
var THEME_KEY = "memory-atlas.theme";
var SEEN_KEY = "memory-atlas.seen";
var fmtDate = (ts) => ts ? new Date(ts * 1e3).toLocaleDateString(void 0, { day: "numeric", month: "short", year: "numeric" }) : "undated";
var narrowQ = () => globalThis.matchMedia?.("(max-width: 600px)").matches ?? false;
var VIEWS = [
  { id: "purpose", name: "Purpose", hint: "angle = what it's for \xB7 ring 2 = family \xB7 ring 3 = origin \xB7 outward = newer" },
  { id: "time", name: "Time", hint: "the star map's axis: core = oldest, rim = active now \xB7 angle = purpose" }
];
var hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
var ramp = (a, b, k) => {
  const A = hex(a), B = hex(b), q = Math.round(Math.max(0, Math.min(1, k)) * 7) / 7;
  return "#" + A.map((x, i) => Math.round(x + (B[i] - x) * q).toString(16).padStart(2, "0")).join("");
};
var C = {
  // [day, night]
  skill: ["#2f6fd6", "#6ea8ff"],
  memory: ["#d9480f", "#ff9f43"],
  agent: ["#2b8a93", "#5fd3dc"],
  learn: ["#6d4bc4", "#b59cff"],
  used: ["#8a857a", "#8f8a80"],
  proof: ["#1f8a5b", "#4fd69a"],
  old: ["#c9cfdb", "#2c3a55"],
  new: ["#1d3a8a", "#dfe9ff"],
  cold: ["#d8cfb8", "#4a4030"],
  hot: ["#b35c00", "#ffcf5a"]
};
var LENSES = [
  { id: "area", name: "Area", make: () => ({ fn: null, key: [] }) },
  { id: "kind", name: "Kind", make: (d, k) => ({ fn: (t) => C[t.node.kind === "memory" ? "memory" : "skill"][k], key: [["skill", C.skill[k]], ["memory", C.memory[k]]] }) },
  { id: "age", name: "Age", make: (d, k) => {
    const ts = d.tracks.map((t) => t.node.timestamp ?? 0).filter(Boolean), t0 = Math.min(...ts), t1 = Math.max(...ts);
    return { fn: (t) => ramp(C.old[k], C.new[k], ((t.node.timestamp ?? t0) - t0) / Math.max(1, t1 - t0)), key: [["long ago", C.old[k]], ["active now", C.new[k]]] };
  } },
  { id: "use", name: "Use", make: (d, k) => {
    const m = Math.sqrt(Math.max(1, ...d.tracks.map((t) => t.node.useCount ?? 0)));
    return { fn: (t) => t.node.useCount ? ramp(C.cold[k], C.hot[k], Math.sqrt(t.node.useCount) / m) : null, key: [["unused", null], ["used once", C.cold[k]], ["most used", C.hot[k]]] };
  } },
  { id: "origin", name: "Who made it", make: (d, k) => ({
    fn: (t) => C[t.node.kind === "memory" ? "memory" : originOf(t.node)][k],
    key: [["agent-made", C.agent[k]], ["taught (/learn)", C.learn[k]], ["installed", C.used[k]], ["memory", C.memory[k]]]
  }) },
  { id: "proven", name: "Proven", make: (d, k) => ({ fn: (t) => PROOF.test(t.id) ? C.proof[k] : null, key: [["receipts, gates, qualification", C.proof[k]]] }) }
];
var fitTime = (A, ms) => {
  const r = A.region, h = A.graph.byId.get("f:" + A.graph.root.children[0]?.feel), R = h ? Math.hypot(h.x, h.y) : A.graph.R4;
  const T = 104, B = 74, s = Math.max(0.05, Math.min((r.w / 2 - 78) / R, ((r.h - T - B) / 2 - 22) / R));
  A.flyCam({ x: 0, y: -(T - B) / 2 / s, s }, ms);
};
function Atlas({ data, view, mode, lens, lit, onSelect, onHold, selected, atlasRef, settled }) {
  const canvas = useRef(null), rings = useRef(null), fitted = useRef(null);
  useEffect(() => {
    const A = createAtlas({ canvas: canvas.current, onTap: (n) => onSelect.current(n ?? null), onHold: (...a) => onHold.current(...a) });
    atlasRef.current = A;
    canvas.current.__atlas = A;
    return () => {
      atlasRef.current = null;
    };
  }, []);
  useEffect(() => {
    atlasRef.current?.setTheme(mode);
  }, [mode]);
  useEffect(() => {
    const A = atlasRef.current;
    if (!A || !settled) return;
    A.resize();
    if (!selected) A.fitAll(0);
  }, [settled]);
  useEffect(() => {
    const A = atlasRef.current;
    if (!A) return;
    A.setTracks(data.tracks, view === "time" ? data.timeOrg : data.org);
    if (fitted.current !== view) {
      fitted.current = view;
      view === "time" ? fitTime(A, 600) : A.fitAll(600);
    }
  }, [data, view]);
  useEffect(() => {
    atlasRef.current?.setLens(lens);
  }, [lens]);
  useEffect(() => {
    const A = atlasRef.current;
    if (!A) return;
    if (selected?.level === 4) {
      const rel = data.related(selected.id);
      A.setLinks(selected.id, rel.map((id) => ({ id, w: 1 })));
      A.setLit([selected.id, ...rel]);
      A.focus(selected.id);
    } else {
      A.setLinks(null);
      A.setLit(lit);
    }
  }, [selected, data, lit]);
  useEffect(() => {
    if (view !== "time") return;
    let raf = 0, key = "";
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const A = atlasRef.current, svg = rings.current;
      if (!A || !svg) return;
      const o = A.screenOf("root"), s = A.cam.s, R = A.graph.timeRings ?? [], k = `${o?.x}|${o?.y}|${s}|${R.length}|${mode}`;
      if (!o || k === key) return;
      key = k;
      const c = THEMES[mode].mute;
      svg.innerHTML = R.map(({ r, label }) => `<circle cx="${o.x}" cy="${o.y}" r="${r * s}" fill="none" stroke="${c}" stroke-opacity=".28" stroke-dasharray="2 5"/><text x="${o.x}" y="${o.y - r * s - 4}" fill="${c}" font-size="10" text-anchor="middle" opacity=".8">${label}</text>`).join("");
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      if (rings.current) rings.current.innerHTML = "";
    };
  }, [view, mode]);
  return [
    jsx("canvas", { key: "c", ref: canvas, style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "none" } }),
    jsx("svg", { key: "r", ref: rings, "data-testid": "time-rings", style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } })
  ];
}
function Card({ node, data, graph, onPick, th, mode, narrow }) {
  const n = node.t.node, mem = n.kind === "memory";
  const card = mem ? (graph.memory ?? []).find((m) => m.title === n.label && (m.timestamp ?? null) === (n.timestamp ?? null)) ?? (graph.memory ?? []).find((m) => m.title === n.label) : null;
  const detail = useQuery({ queryKey: [ID, "node", n.id], queryFn: () => rest(`/node?id=${encodeURIComponent(n.id)}`), enabled: !mem, staleTime: 6e4 });
  const rel = data.related(n.id);
  const byId = new Map(data.tracks.map((t) => [t.id, t]));
  const G = data.org.byId[node.t.gid];
  const muted = { color: th.mute, fontSize: 12 };
  const place = narrow ? { left: 8, right: 8, bottom: 8, height: "46%" } : { right: 12, top: 44, bottom: 12, width: 320 };
  return jsxs("div", { "data-testid": "card", style: {
    position: "absolute",
    ...place,
    zIndex: 3,
    overflow: "auto",
    padding: 14,
    borderRadius: 10,
    background: th.panel,
    border: `1px solid ${th.line}`,
    backdropFilter: "blur(8px)"
  }, children: [
    jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      jsx("span", { style: { flex: "none", width: 10, height: 10, borderRadius: mem ? 2 : 10, transform: mem ? "rotate(45deg)" : "", background: mode === "light" ? G?.color : G?.night } }),
      jsx("strong", { style: { fontSize: 15, wordBreak: "break-word" }, children: n.label }),
      n.pinned ? jsx("span", { title: "pinned", children: "\u{1F4CC}" }) : null,
      PROOF.test(n.id) ? jsx("span", { title: "a proof skill (receipts, gates, qualification)", style: { ...muted, border: `1px solid ${th.line}`, borderRadius: 99, padding: "0 6px" }, children: "proven" }) : null
    ] }),
    jsx("div", { style: muted, children: [G?.name, node.t.a[1] !== G?.name ? node.t.a[1] : null, node.t.origin, mem ? null : `${n.useCount ?? 0} uses`].filter(Boolean).join(" \xB7 ") }),
    jsx("div", { style: muted, children: mem ? `saved ${fmtDate(n.timestamp)}` : `learned ${fmtDate(n.createdAt ?? n.timestamp)} \xB7 last active ${fmtDate(n.timestamp)}` }),
    n.description ? jsx("div", { style: { fontSize: 13, margin: "10px 0 0", lineHeight: 1.4 }, children: n.description }) : null,
    jsx("pre", {
      style: { whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.45, margin: "12px 0", maxHeight: 340, overflow: "auto", fontFamily: "inherit", color: mem ? "inherit" : th.mute },
      children: mem ? card?.body ?? n.label : detail.isLoading ? "loading\u2026" : detail.data?.content ? detail.data.content.replace(/^---\n[\s\S]*?\n---\n*/, "").slice(0, 4e3) : "(no preview: enable the plugin's backend)"
    }),
    rel.length ? jsx("div", { style: { ...muted, margin: "8px 0 4px" }, children: `Linked (${rel.length})` }) : null,
    ...rel.slice(0, 40).map((id) => jsx("button", {
      key: id,
      onClick: () => onPick(id),
      style: { display: "block", width: "100%", textAlign: "left", background: "none", border: 0, padding: "3px 0", color: "inherit", cursor: "pointer", fontSize: 12 },
      children: `${byId.get(id)?.node.kind === "memory" ? "\u25C6" : "\u25CF"} ${byId.get(id)?.title ?? id}`
    }))
  ] });
}
function sinceOf(data, seen) {
  if (!seen) return null;
  const fresh = data.tracks.filter((t) => t.born > seen), used = data.tracks.filter((t) => t.born <= seen && (t.node.timestamp ?? 0) > seen);
  return fresh.length + used.length ? { fresh, used, ids: [...fresh, ...used].map((t) => t.id) } : null;
}
function AtlasView({ mode, setMode, onClose, height = "100%", settled = 1 }) {
  const th = THEMES[mode], night = mode === "light" ? 0 : 1;
  const q = useQuery({ queryKey: [ID, "graph"], queryFn: () => rest("/graph"), staleTime: 15e3, refetchInterval: 2e4 });
  const data = useMemo(() => q.data ? toAtlas(q.data) : null, [q.data]);
  const [sel, setSel] = useState(null);
  const [view, setViewState] = useState("purpose");
  const [lensId, setLensId] = useState("area");
  const [areas, setAreas] = useState(() => /* @__PURE__ */ new Set());
  const [since, setSince] = useState(false);
  const [replay, setReplay] = useState(null);
  const [peek, setPeek] = useState(null);
  const [pulse, setPulse] = useState(null);
  const [narrow, setNarrow] = useState(narrowQ);
  const atlas = useRef(null), box = useRef(null), prev = useRef(null);
  const seen = useMemo(() => {
    const v = Number(globalThis.localStorage?.getItem(SEEN_KEY));
    return Number.isFinite(v) && v > 0 ? v : null;
  }, []);
  useEffect(() => () => globalThis.localStorage?.setItem(SEEN_KEY, String(Math.floor(Date.now() / 1e3))), []);
  useEffect(() => {
    const m = globalThis.matchMedia?.("(max-width: 600px)");
    const f = () => setNarrow(m.matches);
    m?.addEventListener("change", f);
    return () => m?.removeEventListener("change", f);
  }, []);
  const delta = useMemo(() => data ? sinceOf(data, seen) : null, [data, seen]);
  const span = useMemo(() => {
    if (!data?.tracks.length) return null;
    const b = data.tracks.map((t) => t.born).filter(Boolean);
    return [Math.min(...b), Math.max(...b)];
  }, [data]);
  const lens = useMemo(() => data ? LENSES.find((l) => l.id === lensId).make(data, night) : { fn: null, key: [] }, [data, lensId, night]);
  useEffect(() => {
    if (!data) return;
    const was = prev.current;
    prev.current = new Map(data.tracks.map((t2) => [t2.id, `${t2.node.timestamp}|${t2.node.useCount}`]));
    if (!was) return;
    const hot = data.tracks.filter((t2) => was.get(t2.id) !== prev.current.get(t2.id));
    if (!hot.length) return;
    const t = hot.sort((a2, b2) => (b2.node.timestamp ?? 0) - (a2.node.timestamp ?? 0))[0];
    setPulse({ t, n: hot.length });
    atlas.current?.setGlow(t.gid);
    const a = setTimeout(() => atlas.current?.setGlow(null), 1600), b = setTimeout(() => setPulse(null), 5e3);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [data]);
  useEffect(() => {
    if (!replay?.playing || !span) return;
    let raf = 0;
    const t0 = performance.now(), from = replay.t >= span[1] ? span[0] : replay.t, ms = 12e3 * (span[1] - from) / Math.max(1, span[1] - span[0]);
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / Math.max(ms, 1));
      setReplay({ t: from + (span[1] - from) * k, playing: k < 1 });
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [replay?.playing, span]);
  const lit = useMemo(() => {
    if (!data) return null;
    let xs = data.tracks;
    if (areas.size) xs = xs.filter((t) => areas.has(t.gid));
    if (since && delta) {
      const s = new Set(delta.ids);
      xs = xs.filter((t) => s.has(t.id));
    }
    if (replay) xs = xs.filter((t) => t.born <= replay.t);
    return xs.length === data.tracks.length && !replay ? null : xs.map((t) => t.id);
  }, [data, areas, since, delta, replay?.t]);
  const setView = (v) => {
    setSel(null);
    setViewState(v);
    setLensId(v === "time" ? "kind" : "area");
  };
  const toggleArea = (id) => setAreas((s) => {
    const n = new Set(s);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });
  const pick = (id) => setSel(atlas.current?.graph.byId.get(id) ?? null);
  const onSelect = useRef(null), onHold = useRef(null);
  onSelect.current = (n) => {
    if (!n || n.level === 0) {
      setSel(null);
      if (n) setAreas(/* @__PURE__ */ new Set());
      atlas.current?.fitAll(600);
    } else if (n.level === 4) setSel(n);
    else if (n.level === 1) {
      setSel(null);
      toggleArea(n.feel);
      atlas.current?.focus(n.id);
    } else {
      setSel(null);
      atlas.current?.focus(n.id);
    }
  };
  const peeked = useRef(null);
  onHold.current = (phase, n, x, y) => {
    const r = box.current?.getBoundingClientRect();
    if ((phase === "fire" || phase === "move") && n?.level === 4 && r) {
      peeked.current = n;
      setPeek({ n, x: x - r.left, y: y - r.top, w: r.width });
    } else if (phase === "end") {
      const m = n?.level === 4 ? n : peeked.current;
      peeked.current = null;
      setPeek(null);
      if (m) setSel(m);
    } else if (phase === "cancel") {
      peeked.current = null;
      setPeek(null);
    }
  };
  const pill = { display: "flex", alignItems: "center", gap: 5, fontSize: 11, padding: "2px 8px", borderRadius: 99, border: `1px solid ${th.line}`, background: "none", color: "inherit", cursor: "pointer", whiteSpace: "nowrap" };
  const on = (b) => b ? { ...pill, background: th.ink, color: th.bg, borderColor: th.ink } : pill;
  const top = jsxs("div", { key: "t", style: { position: "absolute", right: 10, top: 8, display: "flex", gap: 6, zIndex: 4 }, children: [
    jsx("button", { "aria-label": "Refresh", title: "Refresh", onClick: () => {
      setSel(null);
      q.refetch();
    }, style: pill, children: "\u21BB" }),
    jsx("button", { "aria-label": `Switch to ${mode === "dark" ? "light" : "dark"} map`, onClick: () => setMode(mode === "dark" ? "light" : "dark"), style: pill, children: mode === "dark" ? "\u2600" : "\u263E" }),
    jsx("button", { "aria-label": "Close Memory Atlas", onClick: onClose, style: { ...pill, fontSize: 13 }, children: "\u2715" })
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
          key: G.id,
          "data-area": G.id,
          title: G.ask,
          "aria-pressed": areas.has(G.id),
          onClick: () => {
            setSel(null);
            toggleArea(G.id);
          },
          style: { ...pill, opacity: areas.size && !areas.has(G.id) ? 0.45 : 1, borderColor: areas.has(G.id) ? night ? G.night : G.color : th.line },
          children: [jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: mode === "light" ? G.color : G.night } }), `${G.name} ${G.count}`]
        })) }),
        delta ? jsx("button", {
          "data-testid": "since",
          onClick: () => {
            setSince((v) => !v);
            if (!since) atlas.current?.flyToIds(delta.ids, 700);
          },
          style: { ...on(since), marginTop: 8, pointerEvents: "auto", fontSize: 12 },
          children: `\u2726 Since you last looked: +${delta.fresh.length} new \xB7 ${delta.used.length} used`
        }) : null,
        pulse ? jsx("div", {
          "data-testid": "pulse",
          style: { ...pill, cursor: "default", marginTop: 6, width: "fit-content", background: th.panel },
          children: `\u25CF just used: ${pulse.t.title}${pulse.n > 1 ? ` (+${pulse.n - 1})` : ""}`
        }) : null
      ] }),
      // bottom bar: view (moves dots), colour (recolours in place), watch it learn
      sel && narrow ? null : jsxs("div", { key: "b", style: { position: "absolute", left: 12, right: sel ? 344 : 12, bottom: 12, display: "flex", flexDirection: "column", gap: 6, zIndex: 2 }, children: [
        lens.key.length ? jsx("div", { "data-testid": "lens-key", style: { display: "flex", gap: 10, flexWrap: "wrap", fontSize: 11, color: th.mute }, children: lens.key.map(([k, c]) => jsxs("span", { key: k, style: { display: "flex", alignItems: "center", gap: 4 }, children: [jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: c ?? th.line } }), k] })) }) : null,
        jsx("div", { style: { fontSize: 11, color: th.mute }, children: V.hint }),
        replay ? jsxs("div", { "data-testid": "replay", style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          jsx("button", { "aria-label": replay.playing ? "Pause" : "Play", style: pill, onClick: () => setReplay((r) => ({ ...r, playing: !r.playing })), children: replay.playing ? "\u275A\u275A" : "\u25B6" }),
          jsx("input", {
            type: "range",
            "aria-label": "Timeline",
            min: span[0],
            max: span[1],
            step: 3600,
            value: Math.round(replay.t),
            style: { flex: 1, minWidth: 80, accentColor: th.ink },
            onChange: (e) => setReplay({ t: +e.target.value, playing: false })
          }),
          jsx("span", { style: { fontSize: 12, minWidth: 92, fontVariantNumeric: "tabular-nums" }, children: fmtDate(replay.t) }),
          jsx("button", { "aria-label": "Stop replay", style: pill, onClick: () => setReplay(null), children: "\u2715" })
        ] }) : null,
        jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center", overflowX: "auto", scrollbarWidth: "none", paddingBottom: 2 }, children: [
          jsx("span", { style: { fontSize: 11, color: th.mute }, children: "View" }),
          ...VIEWS.map((v) => jsx("button", { key: v.id, "data-view": v.id, "aria-pressed": view === v.id, onClick: () => setView(v.id), style: on(view === v.id), children: v.name })),
          jsx("span", { style: { fontSize: 11, color: th.mute, marginLeft: 6 }, children: "Colour" }),
          ...LENSES.map((l) => jsx("button", { key: l.id, "data-lens": l.id, "aria-pressed": lensId === l.id, onClick: () => setLensId(l.id), style: on(lensId === l.id), children: l.name })),
          replay ? null : jsx("button", { "aria-label": "Watch it learn", onClick: () => {
            setSel(null);
            setReplay({ t: span[0], playing: true });
          }, style: { ...pill, marginLeft: 6 }, children: "\u25B6 Watch it learn" })
        ] })
      ] }),
      peek ? jsxs("div", { key: "h", "data-testid": "peek", style: {
        position: "absolute",
        left: Math.max(8, Math.min(peek.x - 130, peek.w - 268)),
        top: Math.max(8, peek.y - 190),
        width: 260,
        padding: 10,
        borderRadius: 10,
        background: th.panel,
        border: `1px solid ${th.line}`,
        backdropFilter: "blur(8px)",
        pointerEvents: "none",
        zIndex: 5
      }, children: [
        jsx("strong", { style: { fontSize: 13 }, children: peek.n.t.title }),
        jsx("div", { style: { fontSize: 11, color: th.mute }, children: [data.org.byId[peek.n.t.gid]?.name, peek.n.t.a[1], peek.n.t.origin].join(" \xB7 ") }),
        peekText ? jsx("div", { style: { fontSize: 12, marginTop: 6, lineHeight: 1.35 }, children: peekText.slice(0, 220) }) : null,
        jsx("div", { style: { fontSize: 10, color: th.mute, marginTop: 6 }, children: "let go to open" })
      ] }) : null,
      sel ? jsx(Card, { key: "c", node: sel, data, graph: q.data, onPick: pick, th, mode, narrow }) : null
    ];
  }
  return jsxs("div", { ref: box, "data-testid": "memory-atlas", style: { position: "relative", height, minHeight: 0, overflow: "hidden", background: th.bg, color: th.ink, colorScheme: mode }, children: [body, top].flat() });
}
function Popup() {
  const open = useOpen();
  const [mode, setModeState] = useState(() => globalThis.localStorage?.getItem(THEME_KEY) === "light" ? "light" : "dark");
  const setMode = (m) => {
    setModeState(m);
    globalThis.localStorage?.setItem(THEME_KEY, m);
  };
  const inset = narrowQ() ? "8px" : "calc(var(--titlebar-height, 38px) + 0.875rem)";
  const height = `calc(100vh - 2 * ${inset})`;
  const [settled, setSettled] = useState(0);
  useEffect(() => {
    if (!open) setSettled(0);
  }, [open]);
  return jsx(Dialog, { open, onOpenChange: setOpen, children: jsxs(DialogContent, {
    "aria-describedby": void 0,
    showCloseButton: false,
    bodyClassName: "p-0",
    onAnimationEnd: (e) => {
      if (e.target === e.currentTarget) setSettled((n) => n + 1);
    },
    style: {
      width: `calc(100vw - 2 * ${inset})`,
      maxWidth: "none",
      height,
      maxHeight: "none",
      overflow: "hidden",
      background: THEMES[mode].bg,
      borderColor: THEMES[mode].line
    },
    children: [
      jsx(DialogTitle, { key: "t", style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }, children: "Memory Atlas" }),
      jsx(AtlasView, { key: "v", mode, setMode, settled, height: `calc(${height} - 2px)`, onClose: () => setOpen(false) })
    ]
  }) });
}
function TitlebarButton() {
  const open = useOpen();
  return jsxs("span", { style: { display: "contents" }, children: [
    jsx(Button, {
      size: "icon-titlebar",
      variant: "ghost",
      "aria-label": "Memory Atlas",
      title: "Memory Atlas",
      "aria-pressed": open,
      onClick: () => setOpen((v) => !v),
      children: jsx(Codicon, { name: "star-full" })
    }),
    jsx(Popup, {})
  ] });
}
var plugin_default = {
  id: ID,
  name: "Memory Atlas",
  description: "Everything your agent has learned (skills + memories), on the Sound Atlas radial map.",
  register(ctx) {
    rest = (p) => ctx.rest(p);
    ctx.registerMany([
      // a title-bar slot stays mounted across pages, so the popup opens from anywhere (button, palette)
      { id: "titlebar", area: TITLEBAR_AREAS.right, render: () => jsx(TitlebarButton, {}) },
      { id: "open", area: PALETTE_AREA, data: { id: "memory-atlas.open", label: "Open Memory Atlas", keywords: ["memory", "skills", "learned", "constellation", "star", "atlas"], run: () => setOpen(true) } }
    ]);
  }
};
export {
  AtlasView,
  LENSES,
  Popup,
  VIEWS,
  plugin_default as default,
  setOpen
};
