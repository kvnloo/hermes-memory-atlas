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
    const [F2, z] = FEEL_TUFT[gid] ?? [1, TUFT.zeta];
    return { hz: base * F2, zeta: z };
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
  } else for (const F2 of FEELS) for (const Fa of FAMILIES) for (const [sid, sname] of Fa.styles) {
    const list = groups.get(`${F2.id}|${Fa.id}|${sid}`);
    if (list) add(F2.id, F2.name, Fa.id, Fa.name, sid, sname, list, FAMILY_TINT[Fa.id]);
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
function createAtlas({ canvas, region, onTap, onDown, onCamera, onHold, onDetent, onFeel, onLayer, lite = false, stroke = 1, famLabelS = 0.42, declutter = false, node = 1 }) {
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
    const F2 = feel && (g.colors?.[feel] ?? feelById[feel]);
    return F2 ? theme === "dark" ? F2.night : F2.color : pal().mute;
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
  function drawFinders(F2) {
    const a = clamp(fe * 1.6 - 0.6, 0, 1);
    if (!a) return;
    const m = F2.m, z = 0.75 + 0.25 * easeOutBack(a), { cx: ox, cy: oy } = centre();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = a;
    [[0, 0], [form.N - 7, 0], [0, form.N - 7]].forEach(([x, y], i) => {
      const cx = F2.sx0 + (x + 3.5) * m, cy = F2.sy0 + (y + 3.5) * m, h = 3 * m * z;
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
  const HOLD_MS = 420, FORCE2 = 0.22;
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
      else if (e.pointerType !== "mouse" && hold.p0 > 0 && e.pressure - hold.p0 > FORCE2) {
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
    const F2 = formGeom();
    for (const n of g.leaves) {
      const c = n.fm;
      if (!c) continue;
      const s = n.seed ??= seedOf(n.id), k = easeIO(clamp(form.k * 1.5 - s * 0.5, 0, 1));
      n.vx += (F2.wx(F2.sx0 + (c[0] + 0.5) * F2.m) - n.vx) * k;
      n.vy += (F2.wy(F2.sy0 + (c[1] + 0.5) * F2.m) - n.vy) * k;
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
    const F2 = fe ? formGeom() : null, fo = 1 - fe;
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
        ctx.lineWidth = stroke * (a > 0.5 && lit ? 2 : 1.2) / Math.max(s, 0.35);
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
          ctx.lineWidth = stroke * (1 + 1.6 * w) / Math.max(s, 0.35);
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
        const a0 = n.al ?? 1, fm = F2 && n.fm, a = !F2 ? a0 : fm ? a0 + (1 - a0) * fe : a0 * fo;
        if (a < 0.02) continue;
        const on = a > 0.5;
        let r = (n.t.src === "shortlist" && on ? DOT * 1.25 : DOT) * (0.6 + 0.4 * a) * n.vr;
        if (fm) {
          if (fm[2]) r *= 1 - fe;
          else r += (F2.r * (0.8 + 0.2 * Math.sin(F2.t - Math.hypot(fm[0] - F2.c, fm[1] - F2.c) * 0.55)) - r) * fe;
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
      if (F2) drawFinders(F2);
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
        const r = node * (n.level === 1 ? 26 : n.level === 2 ? 11 : 7.5) / Math.min(k, 1.6) * Math.min(1, 0.55 + s);
        ctx.fillStyle = P.bg;
        ctx.strokeStyle = c;
        ctx.lineWidth = stroke * (sel ? 3 : 1.8) / Math.min(k, 1.6);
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
      const away = [], hubs = [], fr = declutter && R();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      const sx = (n) => cx + (X(n) - cam.x) * s, sy = (n) => cy + (Y(n) - cam.y) * s;
      ctx.lineJoin = "round";
      ctx.textBaseline = "middle";
      for (const n of g.byId.values()) {
        if (n.level === 0 || n.level === 4) continue;
        const a = (n.al ?? 1) * clamp(gr4(n.level) * 1.2 - 0.2, 0, 1) * fo;
        const minS = [0, 0, famLabelS, 0.95][n.level], fade = clamp((s - minS) / (minS * 0.35 + 0.05), 0, 1);
        const k = n.level === 1 ? Math.max(lblK, 0.9) : lblK;
        if (a * fade * k < 0.05) continue;
        let x = sx(n), y = sy(n);
        if (x < -120 || x > W + 120 || y < -40 || y > H + 40) {
          if (n.level === 1 && s >= 1.2) away.push(n);
          continue;
        }
        if (fr && n.level > 1 && (y < fr.y + 6 || y > fr.y + fr.h - 6)) continue;
        ctx.globalAlpha = a * fade * k;
        const ux = Math.cos(n.va), uy = Math.sin(n.va);
        if (n.level === 1) {
          ctx.font = "13px 'Archivo Black', sans-serif";
          const str = n.name.toUpperCase();
          let lx = x + ux * (12 + 26 * node) * Math.min(1, 0.55 + s), ly = y + uy * (4 + 26 * node) * Math.min(1, 0.55 + s);
          if (fr && (ly < fr.y + 10 || ly > fr.y + fr.h - 10)) {
            lx = 2 * x - lx;
            const iy = 2 * y - ly;
            ly = clamp(iy, fr.y + 12, fr.y + fr.h - 12);
            if (Math.abs(ly - iy) > 40) continue;
          }
          if (fr) {
            const w = ctx.measureText(str).width, al = Math.abs(ux) < 0.3 ? 0.5 : ux > 0 ? 0 : 1;
            let box;
            for (let i = 0; i < 16; i++) {
              const l = clamp(lx - w * al, fr.x + 6, fr.x + fr.w - w - 6);
              lx = l + w * al;
              box = { l: l - 4, r: l + w + 4, t: ly - 9, b: ly + 9 };
              if (!hubs.some((h) => box.l < h.r && box.r > h.l && box.t < h.b && box.b > h.t)) break;
              lx += ux * 8;
              ly += uy * 8 + (Math.abs(uy) < 0.3 ? 9 * Math.sign(uy || 1) : 0);
            }
            hubs.push(box);
          }
          text(str, lx, ly, ux, col(n.feel), P.bg, n);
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
        const put = [], fl = fr && g.byId.get(focusId);
        if (fl?.level === 4) put.push({ x: sx(fl), y: sy(fl) - 17, w: 170 });
        for (const n of away.map((n2) => ({ n: n2, b: near.get(n2.feel) })).filter((o) => o.b).sort((a, b) => a.b.d - b.b.d)) {
          const qx = sx(n.b.L), qy = sy(n.b.L);
          if (qx > r.x && qx < r.x + r.w && qy > r.y && qy < r.y + r.h) continue;
          const dx = qx - mx, dy = qy - my, k = Math.min((r.w / 2 - 44) / Math.abs(dx || 1e-6), (r.h / 2 - 14) / Math.abs(dy || 1e-6));
          const lab = (dx < 0 ? "\u2039 " : "") + n.n.name.toUpperCase() + (dx >= 0 ? " \u203A" : ""), w2 = ctx.measureText(lab).width / 2 + 6, py = my + dy * k;
          const px = clamp(mx + dx * k, r.x + w2 + 4, r.x + r.w - w2 - 4);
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
    const now = performance.now(), G = glow, f = g.byId.get("f:" + G.gid), sm = (x) => x * x * (3 - 2 * x);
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
      const nodes = subtree(f).map((id) => g.byId.get(id)).filter(Boolean), arms = nodes.filter((n) => n.level < 4), leaves = nodes.filter((n) => n.level === 4 && (n.al ?? 1) > 0.5);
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
      bx = clamp(bx, rg.x + 6, rg.x + rg.w - w - 6);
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
  function text(str, x, y, ux, fill, halo, node2) {
    ctx.textAlign = Math.abs(ux) < 0.3 ? "center" : ux > 0 ? "left" : "right";
    if (node2) {
      const w = ctx.measureText(str).width, l = ctx.textAlign === "center" ? x - w / 2 : ctx.textAlign === "left" ? x : x - w;
      tags.push({ n: node2, l: l - 8, r: l + w + 8, t: y - 16, b: y + 16 });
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
      return { x: cx + ((n.vx ?? n.x) - cam.x) * cam.s, y: cy + ((n.vy ?? n.y) - cam.y) * cam.s };
    },
    // a node refiled since the last frame has no vx yet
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

// vendor/sound-atlas/gestures.js
var HOLD = 420;
var SLOP = 8;
var FORCE = 0.22;
var ios = (() => {
  if (navigator.vibrate) return null;
  const label = document.createElement("label"), input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.append(input);
  label.style.cssText = "position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9px;top:0";
  document.body.append(label);
  return label;
})();
var PAT = { touch: 12, land: 22, press: 35, keep: [16, 60, 30], release: [24, 60, 12], error: [12, 40, 12, 40, 12], beat: 10, bar: 20 };
var ALIAS = { detent: "touch", tick: "touch", select: "touch", cancel: "release" };
var RANK = { touch: 0, beat: 1, land: 2, bar: 2, release: 3, press: 4, error: 5, keep: 5 };
var span = (p) => (Array.isArray(p) ? p.reduce((a, b) => a + b, 0) : p) + 20;
var lastT = -1e9;
var lastR = -1;
var lastS = 0;
function haptic(kind = "touch") {
  kind = ALIAS[kind] ?? kind;
  const now = performance.now(), r = RANK[kind] ?? 0, p = PAT[kind] ?? PAT.touch;
  if (now - lastT < lastS && r <= lastR) return;
  lastT = now;
  lastR = r;
  lastS = span(p);
  if (navigator.vibrate) {
    try {
      navigator.vibrate(p);
    } catch {
    }
    return;
  }
  ios?.click();
}
var ring = Object.assign(document.createElement("div"), { className: "press" });
ring.setAttribute("aria-hidden", "true");
document.body.append(ring);
var pressRing = {
  arm(x, y, color) {
    ring.style.translate = `${x}px ${y}px`;
    if (color) ring.style.setProperty("--c", color);
    ring.classList.remove("on", "out");
    void ring.offsetWidth;
    ring.classList.add("arm");
  },
  fire(color) {
    if (color) ring.style.setProperty("--c", color);
    ring.classList.add("on");
  },
  move(x, y) {
    ring.style.translate = `${x}px ${y}px`;
  },
  pulse(k) {
    ring.style.scale = (1 + 0.22 * k).toFixed(3);
  },
  hide() {
    ring.classList.remove("arm", "on");
    ring.classList.add("out");
    ring.style.scale = "";
  }
};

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
  const partN = count(nodes.map((n, i) => gids[i] + "|" + fam[i][0] + "|" + originOf(n)), (k) => k);
  const tracks = nodes.map((n, i) => {
    const gid = gids[i], f = fam[i], fk = gid + "|" + f[0], o = originOf(n);
    byId[gid].count++;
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
      // no ring-2 tint: Sound Atlas tints families by a measured trait; ours would only be first-seen order, a colour that lies
      a: [f[0], f[1], f[2]],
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
  const t0 = Math.min(...ts), t1 = Math.max(...ts), R = g.R4, r0 = R * 0.08, span2 = Math.max(t1 - t0, 1);
  const rOf = (t) => r0 + (R - r0) * ((t || t0) - t0) / span2;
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
  const D = 86400, span2 = t1 - t0, out = [];
  const fmt = (t, o) => new Date(t * 1e3).toLocaleDateString("en-US", o);
  if (span2 <= 0) return out;
  if (span2 < 10 * D) for (let t = Math.ceil(t0 / D) * D; t < t1; t += D) out.push([t, fmt(t, { month: "short", day: "numeric" })]);
  else if (span2 < 70 * D) {
    const w = 7 * D;
    for (let t = Math.ceil(t0 / w) * w; t < t1; t += w) out.push([t, fmt(t, { month: "short", day: "numeric" })]);
  } else {
    const d = new Date(t0 * 1e3);
    d.setUTCDate(1);
    d.setUTCHours(0, 0, 0, 0);
    const step = span2 > 900 * D ? 12 : span2 > 400 * D ? 3 : 1;
    for (d.setUTCMonth(d.getUTCMonth() + 1); d.getTime() / 1e3 < t1; d.setUTCMonth(d.getUTCMonth() + step)) out.push([d.getTime() / 1e3, fmt(d.getTime() / 1e3, step >= 12 ? { year: "numeric" } : { month: "short", year: "2-digit" })]);
  }
  const k = Math.ceil(out.length / 6);
  return out.filter((_, i) => i % k === 0);
}
var DAY = 86400;
var band = (id, name, night, color, ask) => ({ id, name, night, color, ask });
var TIME_BANDS = [
  // dim and far = long ago, bright = just now; day colours run the other way on a light plate
  band("earlier", "Earlier", "#5d6c8f", "#b9c2d6", "more than 3 months before the latest"),
  band("quarter", "3 months", "#7d93c4", "#8d9cc0", "within 3 months"),
  band("month", "Last month", "#a3baf0", "#5d73a8", "within 30 days"),
  band("week", "Last week", "#cddcff", "#33508f", "within 7 days"),
  band("day", "Last day", "#ffffff", "#14286b", "within a day of the latest")
];
var USE_BANDS = [
  // embers: cold grey = never reached for, gold = reached for constantly
  band("never", "Never", "#77716a", "#a9a398", "not used yet"),
  band("once", "Once", "#a07a4c", "#9c7244", "used once"),
  band("few", "A few", "#cf8f3c", "#b8741c", "2-4 uses"),
  band("often", "Often", "#f2ab3a", "#c47a08", "5-19 uses"),
  band("constant", "Constantly", "#ffd36b", "#a35f00", "20+ uses")
];
var ORIGIN_BANDS = [
  // who put it there: the agent (mint), you teaching it (orchid), the box (light neutral, not the grey of absence), notes (amber)
  band("agent", "Agent-made", "#7ee0c8", "#1f8a72", "the agent wrote it"),
  band("learn", "Taught", "#e0a6ff", "#9a3fc4", "you taught it (/learn)"),
  band("used", "Installed", "#c9c2b2", "#7d786e", "came installed"),
  band("memory", "Agent notes", "#ff9f43", "#d9480f", "what the agent noted"),
  band("profile", "About you", "#ffc2a0", "#b0552a", "what it knows about you")
];
var useBand = (n) => {
  const u = n.useCount ?? 0;
  return u <= 0 ? "never" : u === 1 ? "once" : u < 5 ? "few" : u < 20 ? "often" : "constant";
};
function regroup(data, bands, of) {
  const byId = {};
  bands.forEach((b, i) => {
    byId[b.id] = { ...b, i, count: 0 };
  });
  for (const t of data.tracks) byId[of(t)].count++;
  const path = (t) => {
    const w = WHEEL_BY_ID[t.gid];
    return [[t.gid, w.name, w.i], [t.a[0], t.a[1], t.a[2]]];
  };
  return { org: { byId, of, path, rows: data.org.rows }, groups: bands.map((b) => byId[b.id]).filter((G) => G.count) };
}
function makeSorts(data) {
  const ts = data.tracks.map((t) => t.node.timestamp ?? 0).filter(Boolean), t1 = ts.length ? Math.max(...ts) : 0;
  const timeOf = (t) => {
    const d = t1 - (t.node.timestamp ?? 0);
    return d <= DAY ? "day" : d <= 7 * DAY ? "week" : d <= 30 * DAY ? "month" : d <= 91 * DAY ? "quarter" : "earlier";
  };
  const timeById = {};
  TIME_BANDS.forEach((b, i) => {
    timeById[b.id] = { ...b, i, count: 0 };
  });
  for (const t of data.tracks) timeById[timeOf(t)].count++;
  const purpose = { id: "purpose", name: "Purposes", legend: "what it's for", org: data.org, groups: data.groups, of: (t) => t.gid, hubSort: "purpose", hubOf: (t) => t.gid, color: null };
  const quiet = Object.fromEntries(Object.entries(data.org.byId).map(([k, G]) => [k, { ...G, night: "#8f8a80", color: "#8a857a" }]));
  const time = {
    id: "time",
    name: "Time",
    legend: "long ago \u2194 just now",
    org: { ...data.timeOrg, byId: quiet },
    groups: TIME_BANDS.map((b) => timeById[b.id]).filter((G) => G.count),
    of: timeOf,
    hubSort: "purpose",
    hubOf: (t) => t.gid,
    color: (night) => (t) => {
      const G = timeById[timeOf(t)];
      return night ? G.night : G.color;
    }
  };
  const mk = (id, name, legend, bands, of) => {
    const r = regroup(data, bands, of);
    return { id, name, legend, ...r, of, hubSort: id, hubOf: of, color: null };
  };
  return [
    purpose,
    time,
    mk("use", "Use", "never \u2194 constantly", USE_BANDS, (t) => useBand(t.node)),
    mk("origin", "Origin", "who put it there", ORIGIN_BANDS, (t) => originOf(t.node))
  ];
}

// assets/fonts/ArchivoBlack-Regular.woff2
var ArchivoBlack_Regular_default = "data:font/woff2;base64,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";

// assets/fonts/InstrumentSans-Regular.woff2
var InstrumentSans_Regular_default = "data:font/woff2;base64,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";

// assets/fonts/InstrumentSans-Bold.woff2
var InstrumentSans_Bold_default = "data:font/woff2;base64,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";

// assets/fonts/InstrumentSerif-Italic.woff2
var InstrumentSerif_Italic_default = "data:font/woff2;base64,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";

// assets/fonts/IBMPlexMono-Regular.woff2
var IBMPlexMono_Regular_default = "data:font/woff2;base64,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";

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
  dark: { bg: "#0d1112", ink: "#ece8df", off: "#cfcac0", mute: "#8f8a80", line: "#252c2e", line2: "#343c3e", ctl: "rgba(22,28,29,.94)", icon: "rgba(13,17,18,.62)", sheet: "#151a1b", sh: 0.35 },
  light: { bg: "#f4f2ed", ink: "#1b1a17", off: "#3a3833", mute: "#8a857a", line: "#e2ded5", line2: "#d3cec3", ctl: "rgba(251,250,247,.94)", icon: "rgba(244,242,237,.72)", sheet: "#fbfaf7", sh: 0.1 }
};
var F = { sans: "'Instrument Sans', system-ui, sans-serif", mono: "'IBM Plex Mono', ui-monospace, monospace", brand: "'Archivo Black', sans-serif", serif: "'Instrument Serif', Georgia, serif" };
var fontsP = null;
var loadFonts = () => fontsP ??= typeof FontFace === "undefined" ? Promise.resolve() : Promise.all([
  ["Archivo Black", ArchivoBlack_Regular_default, {}],
  ["Instrument Sans", InstrumentSans_Regular_default, { weight: "400" }],
  ["Instrument Sans", InstrumentSans_Bold_default, { weight: "600 700" }],
  ["Instrument Serif", InstrumentSerif_Italic_default, { style: "italic" }],
  ["IBM Plex Mono", IBMPlexMono_Regular_default, {}]
].map(([f, u, d]) => new FontFace(f, `url(${u})`, d).load().then((x) => document.fonts.add(x)).catch(() => null)));
var tokens = (th) => {
  const ctl = {
    boxSizing: "border-box",
    height: 28,
    flex: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    padding: "0 8px",
    borderRadius: 9,
    lineHeight: 1,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: th.line2,
    background: th.ctl,
    boxShadow: `0 2px 8px rgba(0,0,0,${th.sh})`,
    font: `600 12px ${F.sans}`,
    color: th.off,
    cursor: "pointer",
    whiteSpace: "nowrap"
  };
  return {
    ctl,
    on: (b) => b ? { ...ctl, background: th.ink, borderColor: th.ink, color: th.bg } : ctl,
    icon: { boxSizing: "border-box", width: 32, height: 32, padding: 0, display: "grid", placeItems: "center", borderRadius: 16, background: th.icon, border: `1px solid ${th.line}`, color: th.mute, cursor: "pointer" },
    key: { flex: "none", font: `9px ${F.mono}`, letterSpacing: ".1em", textTransform: "uppercase", color: th.mute },
    count: { font: `9px ${F.mono}`, color: th.mute },
    sep: { flex: "none", width: 1, alignSelf: "stretch", margin: "7px 2px", background: th.line2 },
    meta: { font: `11px/1.5 ${F.mono}`, color: th.mute },
    fadeR: { maskImage: "linear-gradient(90deg, #000 calc(100% - 64px), transparent)", WebkitMaskImage: "linear-gradient(90deg, #000 calc(100% - 64px), transparent)" },
    fade: { maskImage: "linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 24px), transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 24px), transparent)" },
    sheet: { boxSizing: "border-box", borderRadius: 20, background: th.sheet, border: `1px solid ${th.line2}`, boxShadow: `0 -18px 50px rgba(0,0,0,${th.sh + 0.1})` }
  };
};
var svgI = (d) => jsx("svg", { viewBox: "0 0 20 20", width: 16, height: 16, "aria-hidden": true, children: jsx("path", { d, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" }) });
var ICON = {
  refresh: "M15.5 7.5A6 6 0 1 0 16 11M16 3.5v4h-4",
  close: "M5 5l10 10M15 5L5 15",
  sun: "M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1.1 1.1M14.6 14.6l1.1 1.1M4.3 15.7l1.1-1.1M14.6 5.4l1.1-1.1",
  moon: "M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5z"
};
var mdLines = (txt, th) => txt.replace(/^---\n[\s\S]*?\n---\n*/, "").slice(0, 4e3).split("\n").map((l, i) => {
  const h = l.match(/^#{1,6}\s+(.*)/), t = (h ? h[1] : l).replace(/\*\*|__|`/g, "");
  return h ? jsx("div", { key: i, style: { font: `600 12px ${F.sans}`, color: th.ink, margin: "10px 0 2px" }, children: t }) : jsx("div", { key: i, style: { minHeight: "0.7em" }, children: t });
});
var THEME_KEY = "memory-atlas.theme";
var SEEN_KEY = "memory-atlas.seen";
var fmtDate = (ts) => ts ? new Date(ts * 1e3).toLocaleDateString(void 0, { day: "numeric", month: "short", year: "numeric" }) : "undated";
var narrowQ = () => globalThis.matchMedia?.("(max-width: 600px)").matches ?? false;
var fitTime = (A, ms) => {
  const r = A.region, h = A.graph.byId.get("f:" + A.graph.root.children[0]?.feel), R = h ? Math.hypot(h.x, h.y) : A.graph.R4;
  A.flyCam({ x: 0, y: 0, s: Math.max(0.05, Math.min((r.w / 2 - 78) / R, (r.h / 2 - 22) / R)) }, ms);
};
var freeRegion = (canvas, chrome) => {
  const c = canvas.getBoundingClientRect(), rect = (k) => chrome.current[k]?.getBoundingClientRect(), L = rect("legend"), B = rect("bar"), K = rect("card"), phone = chrome.current.narrow;
  const top = L ? L.bottom - c.top + 8 : 0, bot = Math.min(B ? B.top - c.top - 8 : c.height, K && phone ? K.top - c.top - 8 : c.height), right = K && !phone ? K.left - c.left - 8 : c.width;
  return { x: 0, y: top, w: Math.max(80, right), h: Math.max(80, bot - top) };
};
function Atlas({ data, sort, mode, lens, lit, onSelect, onHold, selected, atlasRef, settled, chrome }) {
  const canvas = useRef(null), rings = useRef(null), fitted = useRef(null);
  useEffect(() => {
    const A = createAtlas({
      canvas: canvas.current,
      region: () => freeRegion(canvas.current, chrome),
      stroke: 0.55,
      famLabelS: 0.62,
      declutter: true,
      node: 0.5,
      onTap: (n) => onSelect.current(n ?? null),
      onHold: (...a) => onHold.current(...a)
    });
    atlasRef.current = A;
    canvas.current.__atlas = A;
    loadFonts().then(() => atlasRef.current?.setTheme(chrome.current.mode));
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
    A.setTracks(data.tracks, sort.org);
    if (fitted.current !== sort.id) {
      fitted.current = sort.id;
      sort.id === "time" ? fitTime(A, 700) : A.fitAll(700);
    }
  }, [data, sort]);
  useEffect(() => {
    atlasRef.current?.setLens(lens);
  }, [lens]);
  useEffect(() => {
    const A = atlasRef.current;
    if (!A) return;
    if (selected?.level === 4) {
      const rel = data.related(selected.id), me = selected.t, byId = A.graph.byId;
      A.setLinks(selected.id, rel.map((id) => {
        const t = byId.get(id)?.t;
        return { id, w: !t ? 0.35 : t.gid === me.gid && t.a[1] === me.a[1] ? 1 : t.gid === me.gid ? 0.6 : 0.35 };
      }));
      A.setLit([selected.id, ...rel]);
      A.focus(selected.id);
    } else {
      A.setLinks(null);
      A.setLit(lit);
    }
  }, [selected, data, lit]);
  useEffect(() => {
    if (sort.id !== "time") return;
    let raf = 0, key = "";
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const A = atlasRef.current, svg = rings.current;
      if (!A || !svg) return;
      const o = A.screenOf("root"), s = A.cam.s, R = A.graph.timeRings ?? [], k = `${o?.x}|${o?.y}|${s}|${R.length}|${mode}`;
      if (!o || k === key) return;
      key = k;
      const c = THEMES[mode].mute;
      svg.innerHTML = R.map(({ r, label }) => `<circle cx="${o.x}" cy="${o.y}" r="${r * s}" fill="none" stroke="${c}" stroke-opacity=".28" stroke-dasharray="2 5"/><text x="${o.x}" y="${o.y - r * s - 4}" fill="${c}" font-size="10" font-family="IBM Plex Mono, monospace" text-anchor="middle" opacity=".8">${label}</text>`).join("");
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      if (rings.current) rings.current.innerHTML = "";
    };
  }, [sort.id, mode]);
  return [
    jsx("canvas", { key: "c", ref: canvas, style: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", touchAction: "none" } }),
    jsx("svg", { key: "r", ref: rings, "data-testid": "time-rings", style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } })
  ];
}
var wordOf = (S, t) => S && S.id !== "purpose" ? S.groups.find((G) => G.id === S.of(t))?.name : null;
function Card({ node, data, graph, onPick, th, mode, narrow, cardRef, S, lens }) {
  const n = node.t.node, mem = n.kind === "memory";
  const card = mem ? (graph.memory ?? []).find((m) => m.title === n.label && (m.timestamp ?? null) === (n.timestamp ?? null)) ?? (graph.memory ?? []).find((m) => m.title === n.label) : null;
  const detail = useQuery({ queryKey: [ID, "node", n.id], queryFn: () => rest(`/node?id=${encodeURIComponent(n.id)}`), enabled: !mem, staleTime: 6e4 });
  const rel = data.related(n.id);
  const byId = new Map(data.tracks.map((t) => [t.id, t]));
  const G = data.org.byId[node.t.gid];
  const T = tokens(th), hue = (g) => mode === "light" ? g?.color : g?.night;
  const dotOf = (t) => !t ? null : lens ? lens(t) : hue(S ? S.org.byId[S.of(t)] : data.org.byId[t.gid]);
  const place = narrow ? { left: 8, right: 8, bottom: 8, height: "46%" } : { right: 14, top: 10, bottom: 10, width: 400 };
  const body = mem ? card?.body ?? n.label : detail.isLoading ? "loading\u2026" : detail.data?.content ?? "(no preview: enable the plugin's backend)";
  return jsxs("div", { ref: cardRef, "data-testid": "card", style: { position: "absolute", ...place, ...T.sheet, zIndex: 3, overflow: "auto", padding: "16px 18px", font: `13px/1.45 ${F.sans}` }, children: [
    jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      jsx("span", { style: { flex: "none", width: 9, height: 9, borderRadius: mem ? 2 : 9, transform: mem ? "rotate(45deg)" : "", background: dotOf(node.t) } }),
      jsx("span", { style: T.key, children: [wordOf(S, node.t), G?.name, node.t.a[1] !== G?.name ? node.t.a[1] : null].filter(Boolean).join(" \xB7 ") }),
      n.pinned ? jsx("span", { title: "pinned", style: T.key, children: "\xB7 pinned" }) : null,
      PROOF.test(n.id) ? jsx("span", { title: "a skill that proves things (reviews, gates, receipts, qualification)", style: { ...T.key, border: `1px solid ${th.line2}`, borderRadius: 9, padding: "3px 7px" }, children: "proof skill" }) : null
    ] }),
    jsx("strong", { style: { display: "block", margin: "8px 0 6px", font: `italic 400 24px/1.1 ${F.serif}`, color: th.ink, wordBreak: "break-word" }, children: n.label }),
    jsx("div", { style: T.meta, children: [S?.id === "origin" ? null : node.t.origin, mem ? `saved ${fmtDate(n.timestamp)}` : `${n.useCount ?? 0} ${n.useCount === 1 ? "use" : "uses"}`].filter(Boolean).join(" \xB7 ") }),
    mem ? null : jsx("div", { style: T.meta, children: `learned ${fmtDate(n.createdAt ?? n.timestamp)} \xB7 last active ${fmtDate(n.timestamp)}` }),
    n.description ? jsx("div", { style: { margin: "12px 0 0", color: th.ink }, children: n.description }) : null,
    jsx("div", { "data-testid": "card-body", style: { margin: "12px 0", paddingTop: 10, borderTop: `1px solid ${th.line}`, fontSize: 12, color: mem ? th.ink : th.off, maxHeight: 340, overflow: "auto", overflowWrap: "anywhere" }, children: mdLines(body, th) }),
    rel.length ? jsx("div", { style: { ...T.key, margin: "4px 0 6px" }, children: `Linked \xB7 ${rel.length}` }) : null,
    ...rel.slice(0, 40).map((id) => {
      const t = byId.get(id);
      return jsxs("button", {
        key: id,
        onClick: () => onPick(id),
        style: { display: "flex", alignItems: "center", gap: 8, width: "100%", textAlign: "left", background: "none", border: 0, borderTop: `1px solid ${th.line}`, padding: "7px 0", color: th.off, cursor: "pointer", font: `13px ${F.sans}` },
        children: [jsx("span", { style: { flex: "none", width: 7, height: 7, borderRadius: t?.node.kind === "memory" ? 1.5 : 7, transform: t?.node.kind === "memory" ? "rotate(45deg)" : "", background: dotOf(t) } }), t?.title ?? id]
      });
    })
  ] });
}
var AWAY = 24;
var hsl = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, H = !d ? 0 : M === r ? (g - b) / d % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round((H * 60 + 360) % 360), s, l];
};
var lift = (h) => {
  const [H, S, L] = hsl(h);
  return `hsl(${H},${Math.round(S * 100)}%,${Math.round(Math.max(0.64, L) * 100)}%)`;
};
var stopsOf = (S, night) => S.groups.map((G) => night ? lift(G.night) : G.color);
var inkOf = (S, night) => {
  const c = stopsOf(S, night);
  return `linear-gradient(90deg,${(c.length > 1 ? c : [c[0], c[0]]).join(",")})`;
};
var glowOf = (S) => {
  const c = stopsOf(S, 1);
  return c[Math.floor(c.length / 2)];
};
var CSS = `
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
var useCss = () => useEffect(() => {
  if (document.getElementById("memory-atlas-css")) return;
  const el = document.createElement("style");
  el.id = "memory-atlas-css";
  el.textContent = CSS;
  document.head.appendChild(el);
}, []);
var SORT_VARS = {
  dark: { "--pill": "rgba(22,28,29,.96)", "--rim": "rgba(236,232,223,.55)", "--menu": "#1b2223", "--acc": "#5fd3dc", "--sh2": ".5", "--sh3": ".6" },
  light: { "--pill": "rgba(251,250,247,.97)", "--rim": "rgba(27,26,23,.45)", "--menu": "#fbfaf7", "--acc": "#2b8a93", "--sh2": ".14", "--sh3": ".18" }
};
function SortName({ S, night }) {
  if (S.id !== "purpose") return jsx("b", { "data-testid": "sort-name", className: "lensink", style: { "--lens": inkOf(S, night) }, children: S.name });
  const c = stopsOf(S, night), L = S.name.length;
  return jsx("b", { "data-testid": "sort-name", children: [...S.name].map((ch, i) => jsx("span", { style: { color: c[L === c.length ? i : Math.round(i * (c.length - 1) / Math.max(1, L - 1))] }, children: ch }, i)) });
}
function SortPill({ sorts, S, onPick, night, acc }) {
  const [open, setOpen2] = useState(null);
  const btn = useRef(null), menu = useRef(null), sm = useRef({ down: false, fired: false, hot: null, x: 0, y: 0, t: 0 });
  const bloom = (b, still = false) => {
    const f = b.querySelector(".fill"), sub = b.querySelector("small"), bl = b.querySelector(".bleed"), W = b.offsetWidth, H = b.offsetHeight;
    if (!f || !sub) return;
    const sx = sub.offsetLeft - 2, sy = sub.offsetTop - 1, sw = sub.offsetWidth + 4, sh = sub.offsetHeight + 2;
    if (bl) Object.assign(bl.style, { left: `${sub.offsetLeft}px`, top: `${sub.offsetTop}px` });
    clearTimeout(b._ink);
    b.classList.remove("lit", "inked", "bleeding");
    b.classList.toggle("still", still);
    f.style.transform = still ? "" : `translate(${sx}px, ${sy}px) scale(${(sw / W).toFixed(4)}, ${(sh / H).toFixed(4)})`;
    void f.offsetWidth;
    f.style.transform = "";
    b.classList.add("lit");
    if (still) b.classList.add("inked");
    else {
      b.classList.add("bleeding");
      b._ink = setTimeout(() => b.classList.contains("lit") && b.classList.add("inked"), 150);
    }
  };
  const light = (b) => {
    const m = sm.current;
    if (b === m.hot) return;
    m.hot?.classList.remove("hot", "lit", "inked");
    m.hot = b;
    menu.current?.classList.toggle("picking", !!b && !b.classList.contains("on"));
    if (b) {
      b.classList.add("hot");
      if (!b.classList.contains("on")) bloom(b);
      haptic("touch");
    }
  };
  const close = () => {
    sm.current.hot = null;
    menu.current?.classList.remove("on");
    setTimeout(() => setOpen2((o) => o?.closing ? null : o), 180);
    setOpen2((o) => o ? { ...o, closing: true } : o);
  };
  const choose = (b) => setTimeout(() => {
    close();
    if (b.dataset.sort !== S.id) {
      haptic("keep");
      onPick(b.dataset.sort);
    }
  }, 260);
  useEffect(() => {
    if (!open || open.closing || !menu.current) return;
    const on = menu.current.querySelector("button.on");
    if (on) bloom(on, true);
    void menu.current.offsetWidth;
    menu.current.classList.add("on");
    const out = (e) => {
      if (!e.target.closest?.(".ma-menu, .ma-sort")) close();
    };
    document.addEventListener("pointerdown", out, true);
    return () => document.removeEventListener("pointerdown", out, true);
  }, [open?.closing, !!open]);
  const away = (x, y) => {
    const d = (el) => {
      const r = el?.getBoundingClientRect();
      return r ? Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) : 1e9;
    };
    return Math.min(d(menu.current), d(btn.current)) > AWAY;
  };
  const disarm = () => {
    const m = sm.current;
    m.down = false;
    clearTimeout(m.t);
    clearTimeout(m.a);
    pressRing.hide();
    btn.current?.classList.remove("arming");
  };
  const fire = () => {
    const m = sm.current;
    clearTimeout(m.t);
    m.fired = true;
    haptic("press");
    pressRing.fire();
    setOpen2({ held: true });
  };
  const down = (e) => {
    if (e.button > 0) return;
    const m = sm.current;
    Object.assign(m, { down: true, fired: false, x: e.clientX, y: e.clientY, p0: e.pressure });
    btn.current.setPointerCapture?.(e.pointerId);
    btn.current.classList.add("arming");
    m.a = setTimeout(() => m.down && pressRing.arm(m.x, m.y, acc), 110);
    m.t = setTimeout(fire, HOLD);
  };
  const move = (e) => {
    const m = sm.current;
    if (!m.down) return;
    if (!m.fired && e.pointerType !== "mouse" && m.p0 > 0 && e.pressure - m.p0 > FORCE) fire();
    if (m.fired) {
      if (away(e.clientX, e.clientY)) {
        disarm();
        return close();
      }
      light(document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".ma-menu [data-sort]") ?? null);
    } else if (Math.hypot(e.clientX - m.x, e.clientY - m.y) > SLOP) disarm();
  };
  const up = (e) => {
    const m = sm.current;
    if (!m.down) return;
    const fired = m.fired;
    disarm();
    if (fired) {
      if (m.hot) choose(m.hot);
      return;
    }
    if (e.type === "pointercancel" || Math.hypot(e.clientX - m.x, e.clientY - m.y) > SLOP) return;
    if (open && !open.closing) return close();
    haptic("touch");
    setOpen2({ held: false });
  };
  return jsxs("div", { style: { position: "relative", flex: "none" }, children: [
    jsxs("button", {
      ref: btn,
      "data-testid": "sort",
      className: `ma-sort${open && !open.closing ? " open" : ""}`,
      "aria-haspopup": "menu",
      "aria-expanded": !!open && !open.closing,
      "aria-label": `Sort the atlas by (now ${S.name})`,
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: up,
      onContextMenu: (e) => e.preventDefault(),
      children: [
        jsx("span", { className: "sk", children: "Sort" }),
        jsx(SortName, { S, night }),
        jsx("svg", { viewBox: "0 0 10 10", "aria-hidden": true, children: jsx("path", { d: "M2 6.5 5 3.5l3 3", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" }) })
      ]
    }),
    open ? jsx("div", {
      ref: menu,
      className: "ma-menu",
      role: "menu",
      onPointerDown: (e) => {
        const b = e.target.closest("[data-sort]");
        if (b) light(b);
      },
      onClick: (e) => {
        const b = e.target.closest("[data-sort]");
        if (!b) return;
        if (b !== sm.current.hot) light(b);
        choose(b);
      },
      children: sorts.map((X) => {
        const ink = inkOf(X, 1), txt = inkOf(X, night);
        return jsxs("button", {
          role: "menuitemradio",
          "aria-checked": X.id === S.id,
          "data-sort": X.id,
          className: X.id === S.id ? "on" : "",
          style: { "--fill": ink, "--glow": glowOf(X), "--lens": txt },
          children: [jsx("i", { className: "fill" }), jsx("i", { className: "bleed lensink", "aria-hidden": true, style: { "--lens": ink }, children: X.legend }), jsx("b", { children: X.name }), jsx("small", { className: "lensink", children: X.legend })]
        }, X.id);
      })
    }) : null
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
  const [sortId, setSortId] = useState("purpose");
  const [areas, setAreas] = useState(() => /* @__PURE__ */ new Set());
  const [wedges, setWedges] = useState(() => /* @__PURE__ */ new Set());
  const [since, setSince] = useState(false);
  const [proof, setProof] = useState(false);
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
  const span2 = useMemo(() => {
    if (!data?.tracks.length) return null;
    const b = data.tracks.map((t) => t.born).filter(Boolean);
    return [Math.min(...b), Math.max(...b)];
  }, [data]);
  const sorts = useMemo(() => data ? makeSorts(data) : null, [data]);
  const S = sorts?.find((x) => x.id === sortId) ?? sorts?.[0];
  const lens = useMemo(() => S?.color ? S.color(night) : null, [S, night]);
  useCss();
  const sortRef = useRef(null);
  sortRef.current = S;
  useEffect(() => {
    if (!data) return;
    const was = prev.current;
    prev.current = new Map(data.tracks.map((t2) => [t2.id, `${t2.node.timestamp}|${t2.node.useCount}`]));
    if (!was) return;
    const hot = data.tracks.filter((t2) => was.get(t2.id) !== prev.current.get(t2.id));
    if (!hot.length) return;
    const t = hot.sort((a2, b2) => (b2.node.timestamp ?? 0) - (a2.node.timestamp ?? 0))[0];
    setPulse({ t, n: hot.length });
    atlas.current?.setGlow(sortRef.current?.hubOf(t) ?? t.gid);
    const a = setTimeout(() => atlas.current?.setGlow(null), 1600), b = setTimeout(() => setPulse(null), 5e3);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [data]);
  useEffect(() => {
    if (!replay?.playing || !span2) return;
    let raf = 0;
    const t0 = performance.now(), from = replay.t >= span2[1] ? span2[0] : replay.t, ms = 12e3 * (span2[1] - from) / Math.max(1, span2[1] - span2[0]);
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / Math.max(ms, 1));
      setReplay({ t: from + (span2[1] - from) * k, playing: k < 1 });
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [replay?.playing, span2]);
  const lit = useMemo(() => {
    if (!data) return null;
    let xs = data.tracks;
    if (areas.size) xs = xs.filter((t) => areas.has(S.of(t)));
    if (wedges.size) xs = xs.filter((t) => wedges.has(t.gid));
    if (since && delta) {
      const s = new Set(delta.ids);
      xs = xs.filter((t) => s.has(t.id));
    }
    if (proof) xs = xs.filter((t) => PROOF.test(t.id));
    if (replay) xs = xs.filter((t) => t.born <= replay.t);
    return xs.length === data.tracks.length && !replay ? null : xs.map((t) => t.id);
  }, [data, S, areas, wedges, since, proof, delta, replay?.t]);
  const setSort = (id) => {
    setSel(null);
    setAreas(/* @__PURE__ */ new Set());
    setWedges(/* @__PURE__ */ new Set());
    setSortId(id);
  };
  const flip = (set, id) => {
    const n = new Set(set);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  };
  const toggleArea = (id) => setAreas((s) => flip(s, id));
  const pick = (id) => setSel(atlas.current?.graph.byId.get(id) ?? null);
  const onSelect = useRef(null), onHold = useRef(null);
  onSelect.current = (n) => {
    if (!n || n.level === 0) {
      setSel(null);
      if (n) {
        setAreas(/* @__PURE__ */ new Set());
        setWedges(/* @__PURE__ */ new Set());
      }
      atlas.current?.fitAll(600);
    } else if (n.level === 4) setSel(n);
    else if (n.level === 1) {
      setSel(null);
      S.hubSort === S.id ? toggleArea(n.feel) : setWedges((w) => flip(w, n.feel));
      atlas.current?.focus(n.id);
    } else {
      setSel(null);
      atlas.current?.focus(n.id);
    }
  };
  const peeked = useRef(null);
  onHold.current = (phase, n, x, y) => {
    const r = box.current?.getBoundingClientRect();
    const tone = n?.level === 4 ? lens?.(n.t) ?? hue(S.groups.find((G) => G.id === S.of(n.t)) ?? S.groups[0]) : n ? hue(S.org.byId[n.feel]) ?? th.ink : null;
    if (phase === "fire" && n?.level !== 4) {
      pressRing.hide();
      if (n?.level > 0) {
        haptic("keep");
        onSelect.current(n);
      }
      return;
    }
    if (phase === "arm") pressRing.arm(x, y, tone);
    else if (phase === "fire") {
      haptic("press");
      pressRing.fire(tone);
    } else if (phase === "move") pressRing.move(x, y);
    else pressRing.hide();
    if ((phase === "fire" || phase === "move") && n?.level === 4 && r) {
      peeked.current = n;
      setPeek({ n, x: x - r.left, y: y - r.top, w: r.width, h: r.height });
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
  const T = tokens(th), hue = (G) => G && (mode === "light" ? G.color : G.night);
  const chrome = useRef({});
  chrome.current.narrow = narrow;
  chrome.current.mode = mode;
  const at = (k) => (el) => {
    chrome.current[k] = el;
  };
  const top = jsxs("div", { key: "t", style: { position: "absolute", right: sel && !narrow ? 428 : 14, top: 10, display: "flex", gap: 10, zIndex: 4 }, children: [
    jsx("button", { "aria-label": "Refresh", title: "Refresh", onClick: () => {
      setSel(null);
      q.refetch();
    }, style: T.icon, children: svgI(ICON.refresh) }),
    jsx("button", { "aria-label": `Switch to ${mode === "dark" ? "light" : "dark"} map`, title: `${mode === "dark" ? "Light" : "Dark"} map`, onClick: () => setMode(mode === "dark" ? "light" : "dark"), style: T.icon, children: svgI(mode === "dark" ? ICON.sun : ICON.moon) }),
    jsx("button", { "aria-label": "Close Memory Atlas", title: "Close (Esc)", onClick: onClose, style: T.icon, children: svgI(ICON.close) })
  ] });
  let body;
  if (q.isLoading && !q.data) body = jsx("div", { key: "s", style: { display: "grid", placeItems: "center", height: "100%" }, children: jsx(GlyphSpinner, {}) });
  else if (q.error || !data) body = jsx(EmptyState, { key: "e", title: "Memory Atlas can't reach its backend", description: `Add "${ID}" to plugins.enabled in config.yaml and restart the gateway. (${q.error?.message ?? "no data"})` });
  else if (!data.tracks.length) body = jsx(EmptyState, { key: "e", title: "Nothing learned yet", description: "Skills the agent makes or uses, and the memories it keeps, appear here." });
  else {
    const N = data.tracks.length, shown = lit ? lit.length : N;
    const peekText = peek && (peek.n.t.node.description || (peek.n.t.node.kind === "memory" ? peek.n.t.node.label : ""));
    const wheel2 = `conic-gradient(${S.groups.map((G) => hue(G)).concat(hue(S.groups[0])).join(",")})`;
    body = [
      jsx(Atlas, { key: "a", data, sort: S, mode, lens, lit, selected: sel, onSelect, onHold, atlasRef: atlas, settled, chrome }),
      // header: brand + count, and what is happening now (the live pulse)
      jsxs("div", { key: "l", ref: at("legend"), style: { position: "absolute", left: 14, top: 10, right: sel && !narrow ? 428 : 14, zIndex: 2, pointerEvents: "none" }, children: [
        jsxs("div", { style: { display: "flex", alignItems: "center", gap: 7, height: 32, marginRight: 130 }, children: [
          jsx("span", { style: { flex: "none", width: 11, height: 11, borderRadius: 11, background: wheel2 } }),
          jsx("b", { style: { font: `13px ${F.brand}`, letterSpacing: ".02em", textTransform: "uppercase" }, children: "Memory Atlas" }),
          jsx("small", { "data-testid": "count", style: { font: `11px ${F.mono}`, color: th.mute }, children: shown === N ? N : `${shown} of ${N}` })
        ] }),
        pulse ? jsx("div", { style: { display: "flex", marginTop: 6 }, children: jsxs("div", { "data-testid": "pulse", role: "status", style: { ...T.ctl, cursor: "default" }, children: [
          jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: hue(S.groups.find((G) => G.id === S.of(pulse.t)) ?? S.groups[0]), boxShadow: `0 0 0 3px ${th.line2}` } }),
          jsx("small", { style: T.count, children: "just used" }),
          `${pulse.t.title}${pulse.n > 1 ? ` +${pulse.n - 1}` : ""}`
        ] }) }) : null
      ] }),
      // the rail, docked like Sound Atlas's: Sort, then the chips it names, then the pins (since, watch it learn).
      // One row on a wide window; on a phone the pill and pins are row 1 and the chips row 2, as in the reference.
      // The pill sits outside the scrolling chips so its menu (which opens above it) is never clipped.
      jsxs("div", { key: "b", ref: at("bar"), style: { position: "absolute", left: 10, right: sel && !narrow ? 428 : 10, bottom: sel && narrow ? "calc(46% + 16px)" : 10, display: "flex", flexDirection: "column", gap: 6, zIndex: 2 }, children: [
        replay ? jsxs("div", { "data-testid": "replay", style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          jsx("button", { "aria-label": replay.playing ? "Pause" : "Play", style: { ...T.ctl, width: 28, padding: 0, justifyContent: "center" }, onClick: () => setReplay((r) => ({ ...r, playing: !r.playing })), children: replay.playing ? "\u275A\u275A" : "\u25B6" }),
          jsx("input", {
            type: "range",
            "aria-label": "Timeline",
            min: span2[0],
            max: span2[1],
            step: 3600,
            value: Math.round(replay.t),
            style: { flex: 1, minWidth: 80, accentColor: th.ink },
            onChange: (e) => setReplay({ t: +e.target.value, playing: false })
          }),
          jsx("span", { style: { font: `11px ${F.mono}`, color: th.off, minWidth: 92, fontVariantNumeric: "tabular-nums" }, children: fmtDate(replay.t) }),
          jsx("button", { "aria-label": "Stop replay", style: { ...T.ctl, width: 28, padding: 0, justifyContent: "center" }, onClick: () => setReplay(null), children: svgI(ICON.close) })
        ] }) : null,
        ...(() => {
          const chips = S.groups.map((G) => {
            const picked = areas.has(G.id);
            const onClick = () => {
              setSel(null);
              toggleArea(G.id);
              const next = new Set(areas);
              picked ? next.delete(G.id) : next.add(G.id);
              const A = atlas.current;
              if (!A) return;
              next.size ? A.flyToIds([...S.hubSort === S.id ? [...next].map((id) => "f:" + id) : [], ...data.tracks.filter((t) => next.has(S.of(t))).map((t) => t.id)], 700) : A.fitAll(600);
            };
            return jsxs("button", {
              key: G.id,
              className: "ma-chip",
              "data-area": G.id,
              title: G.ask,
              "aria-pressed": picked,
              onClick,
              style: picked ? { ...T.ctl, background: hue(G), borderColor: hue(G), color: "#0d1112" } : T.ctl,
              children: [
                jsx("span", { style: { width: 7, height: 7, borderRadius: 7, background: picked ? "#0d1112" : hue(G) } }),
                G.name,
                jsx("small", { style: picked ? { ...T.count, color: "#0d1112", opacity: 0.75 } : T.count, children: G.count })
              ]
            });
          });
          if (wedges.size) chips.unshift(jsxs("button", {
            key: "wedges",
            className: "ma-chip",
            "data-testid": "wedges",
            title: "purposes picked on the map: tap to let go",
            onClick: () => setWedges(/* @__PURE__ */ new Set()),
            style: { ...T.ctl, borderColor: SORT_VARS[mode]["--acc"], color: SORT_VARS[mode]["--acc"] },
            children: [[...wedges].map((id) => data.org.byId[id]?.name).join(" \xB7 "), " \xD7"]
          }));
          const pins = [
            jsxs("button", {
              key: "pin-proof",
              className: "ma-chip",
              "data-testid": "proof",
              title: "skills that prove things: reviews, gates, receipts, qualification",
              "aria-pressed": proof,
              onClick: () => {
                setSel(null);
                setProof((v) => !v);
                if (!proof) atlas.current?.flyToIds(data.tracks.filter((t) => PROOF.test(t.id)).map((t) => t.id), 700);
              },
              style: T.on(proof),
              children: [narrow || sel ? "Proof" : "Proof skills", jsx("small", { style: proof ? { ...T.count, color: th.bg, opacity: 0.75 } : T.count, children: data.tracks.filter((t) => PROOF.test(t.id)).length })]
            }),
            delta ? jsxs("button", {
              key: "pin-since",
              className: "ma-chip",
              "data-testid": "since",
              title: "Since you last looked",
              "aria-pressed": since,
              onClick: () => {
                setSince((v) => !v);
                if (!since) atlas.current?.flyToIds(delta.ids, 700);
              },
              style: T.on(since),
              children: [narrow || sel ? "\u2726 Since" : "\u2726 Since you last looked", jsx("small", { style: since ? { ...T.count, color: th.bg, opacity: 0.75 } : T.count, children: `+${delta.fresh.length} \xB7 ${delta.used.length} used` })]
            }) : null,
            replay ? null : jsx("button", { key: "pin-watch", className: "ma-chip", "aria-label": "Watch it learn", onClick: () => {
              setSel(null);
              setReplay({ t: span2[0], playing: true });
            }, style: T.ctl, children: narrow || sel ? "\u25B6 Learn" : "\u25B6 Watch it learn" })
          ].filter(Boolean);
          const pill = jsx(SortPill, { key: "sort", sorts, S, night, acc: SORT_VARS[mode]["--acc"], onPick: setSort });
          const scroll = (key, kids) => jsx("div", { key, style: { flex: 1, minWidth: 0, display: "flex", gap: 4, alignItems: "center", overflowX: "auto", scrollbarWidth: "none", margin: narrow ? "0 -10px 0 0" : 0, padding: narrow ? "0 10px 0 0" : "0 0 0 4px", ...narrow ? T.fadeR : T.fade }, children: kids });
          if (!narrow) return [jsxs("div", { key: "row", style: { display: "flex", gap: 4, alignItems: "center" }, children: [pill, scroll("chips", chips), jsx("span", { key: "s1", style: T.sep }), ...pins] })];
          return [
            jsxs("div", { key: "r1", style: { display: "flex", gap: 4, alignItems: "center" }, children: [pill, jsx("span", { key: "sp", style: { flex: 1 } }), ...pins] }),
            jsx("div", { key: "r2", style: { display: "flex", margin: "0 -10px", padding: "0 10px" }, children: scroll("chips", chips) })
          ];
        })()
      ] }),
      peek ? jsxs("div", { key: "h", "data-testid": "peek", style: {
        position: "absolute",
        left: Math.max(8, Math.min(peek.x - 140, peek.w - 288)),
        ...peek.y < 250 ? { top: peek.y + 52 } : { bottom: peek.h - peek.y + 52 },
        width: 280,
        padding: "12px 14px",
        ...T.sheet,
        borderRadius: 14,
        pointerEvents: "none",
        zIndex: 5,
        font: `12px/1.4 ${F.sans}`
      }, children: [
        jsx("div", { style: T.key, children: [wordOf(S, peek.n.t), data.org.byId[peek.n.t.gid]?.name, peek.n.t.a[1], S?.id === "origin" ? null : peek.n.t.origin].filter(Boolean).join(" \xB7 ") }),
        jsx("strong", { style: { display: "block", margin: "4px 0", font: `italic 400 18px/1.1 ${F.serif}`, color: th.ink }, children: peek.n.t.title }),
        peekText ? jsx("div", { style: { color: th.off }, children: peekText.slice(0, 220) }) : null,
        jsx("div", { style: { ...T.key, marginTop: 8 }, children: "let go to open" })
      ] }) : null,
      sel ? jsx(Card, { key: "c", node: sel, data, graph: q.data, onPick: pick, th, mode, narrow, cardRef: at("card"), S, lens }) : null
    ];
  }
  const vars = { "--ink": th.ink, "--mute": th.mute, "--line2": th.line2, ...SORT_VARS[mode] };
  return jsxs("div", { ref: box, "data-testid": "memory-atlas", className: "ma-root", style: { ...vars, position: "relative", height, minHeight: 0, overflow: "hidden", background: th.bg, color: th.ink, colorScheme: mode, font: `13px ${F.sans}` }, children: [body, top].flat() });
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
  Popup,
  plugin_default as default,
  setOpen
};
