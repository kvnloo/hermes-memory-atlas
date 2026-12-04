// The page's own styles, all under .matlas so nothing reaches the app. Colours are the app's theme variables;
// the only literal colours on the page are the map's data hues (set inline from the adapter).
import archivo from "../../assets/fonts/ArchivoBlack-Regular.woff2";
import plex from "../../assets/fonts/IBMPlexMono-Regular.woff2";
import sans from "../../assets/fonts/InstrumentSans-Regular.woff2";
import sansBold from "../../assets/fonts/InstrumentSans-Bold.woff2";
import serif from "../../assets/fonts/InstrumentSerif-Italic.woff2";

// The faces the atlas renderer names for its canvas labels (OFL, see assets/fonts/*-OFL.txt), as data URLs.
const FACES = [["Archivo Black", archivo, {}], ["IBM Plex Mono", plex, {}], ["Instrument Sans", sans, { weight: "400" }], ["Instrument Sans", sansBold, { weight: "600 700" }], ["Instrument Serif", serif, { style: "italic" }]];
let loaded = null;
export function loadFonts() {
  if (loaded || typeof FontFace === "undefined" || !globalThis.document?.fonts) return loaded ?? Promise.resolve();
  const faces = FACES.map(([name, url, d]) => new FontFace(name, `url(${url}) format("woff2")`, d));
  loaded = Promise.all(faces.map((f) => f.load().then((x) => document.fonts.add(x)).catch(() => null)));
  loaded.faces = faces;
  return loaded;
}
export function unloadFonts() { for (const f of loaded?.faces ?? []) { try { document.fonts.delete(f); } catch { /* gone already */ } } loaded = null; }

export const CSS = `
.matlas{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;color:var(--ui-text-primary);font-size:13px;line-height:1.35;overflow:hidden}
.matlas *{box-sizing:border-box}
.matlas button[class*="matlas-"]{font:inherit;color:inherit}
.matlas-bar{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--ui-stroke-tertiary);flex-wrap:wrap}
.matlas-bar .grow{flex:1 1 0;min-width:0}
.matlas-scroll{overflow-x:auto;max-width:100%;scrollbar-width:none}
.matlas-scroll::-webkit-scrollbar{display:none}
.matlas-count{color:var(--ui-text-tertiary);font-variant-numeric:tabular-nums;white-space:nowrap}
.matlas-row{display:flex;align-items:center;gap:6px;padding:6px 12px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--ui-stroke-tertiary);min-height:38px}
.matlas-row::-webkit-scrollbar{display:none}
.matlas-lab{color:var(--ui-text-quaternary);font-size:11px;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap;margin-right:2px}
.matlas-chip{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;border:1px solid var(--ui-stroke-secondary);background:transparent;border-radius:999px;padding:3px 10px;cursor:pointer;color:var(--ui-text-secondary)}
.matlas-chip:hover{background:var(--ui-control-hover-background)}
.matlas-chip[aria-pressed="true"]{background:var(--ui-control-active-background);color:var(--ui-text-primary);border-color:var(--ui-accent)}
.matlas-chip i{width:8px;height:8px;border-radius:50%;flex:none}
.matlas-chip small{color:var(--ui-text-quaternary);font-variant-numeric:tabular-nums}
.matlas-sep{width:1px;align-self:stretch;background:var(--ui-stroke-tertiary);margin:2px 4px;flex:none}
.matlas-body{flex:1 1 0;min-height:0;display:flex;position:relative}
.matlas-map{flex:1 1 0;min-width:0;position:relative;overflow:hidden}
.matlas-map canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}
.matlas-over{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.matlas-over>*{pointer-events:auto}
.matlas-side{flex:none;width:360px;max-width:44%;border-left:1px solid var(--ui-stroke-tertiary);background:var(--ui-bg-elevated);display:flex;flex-direction:column;min-height:0}
.matlas-side header{display:flex;align-items:flex-start;gap:8px;padding:12px 12px 8px}
.matlas-side header div{flex:1;min-width:0}
.matlas-kicker{color:var(--ui-text-tertiary);font-size:11px;text-transform:uppercase;letter-spacing:.06em}
.matlas-title{font-size:16px;font-weight:600;overflow-wrap:anywhere}
.matlas-pad{padding:0 12px 12px;overflow-y:auto;min-height:0;flex:1}
.matlas-meta{list-style:none;margin:0 0 8px;padding:0;color:var(--ui-text-secondary)}
.matlas-note{color:var(--ui-text-tertiary);margin:0 0 8px}
.matlas-pre{white-space:pre-wrap;overflow-wrap:anywhere;font-family:var(--font-mono,ui-monospace,monospace);font-size:12px;background:var(--ui-bg-tertiary);border-radius:6px;padding:8px;margin:0 0 8px;max-height:320px;overflow:auto}
.matlas-h{color:var(--ui-text-quaternary);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin:10px 0 4px}
.matlas-tags{display:flex;flex-wrap:wrap;gap:4px}
.matlas-tag{border:1px solid var(--ui-stroke-tertiary);border-radius:4px;padding:1px 6px;color:var(--ui-text-secondary);background:transparent}
button.matlas-tag{cursor:pointer}
button.matlas-tag:hover{background:var(--ui-control-hover-background)}
.matlas-list{list-style:none;margin:0;padding:0}
.matlas-list li{border-top:1px solid var(--ui-stroke-tertiary)}
.matlas-item{display:block;width:100%;text-align:left;background:transparent;border:0;padding:6px 4px;cursor:pointer}
.matlas-item:hover{background:var(--ui-control-hover-background)}
.matlas-item[aria-current="true"]{background:var(--ui-row-active-background)}
.matlas-item b{display:block;font-weight:500;overflow-wrap:anywhere}
.matlas-item span{color:var(--ui-text-tertiary);font-size:12px;overflow-wrap:anywhere}
.matlas-item i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.matlas-out{font-style:normal;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-left:8px;padding:0 5px;border-radius:3px;color:var(--ui-red);background:color-mix(in srgb,var(--ui-red) 16%,transparent);white-space:nowrap}
.matlas-out[data-out="refused"]{color:var(--ui-yellow);background:color-mix(in srgb,var(--ui-yellow) 16%,transparent)}
.matlas-item[data-out="error"]{background:color-mix(in srgb,var(--ui-red) 11%,transparent);box-shadow:inset 3px 0 0 var(--ui-red)}
.matlas-item[data-out="refused"]{background:color-mix(in srgb,var(--ui-yellow) 10%,transparent);box-shadow:inset 3px 0 0 var(--ui-yellow)}
.matlas-item[data-out="error"]:hover{background:color-mix(in srgb,var(--ui-red) 18%,transparent)}
.matlas-item[data-out="refused"]:hover{background:color-mix(in srgb,var(--ui-yellow) 17%,transparent)}
.matlas-item[data-out][aria-current="true"]{outline:1px solid var(--ui-stroke-secondary);outline-offset:-1px}
.matlas-group u{text-decoration:none;display:inline-block;width:14px;color:var(--ui-text-tertiary)}
.matlas-wall{display:flex;flex-wrap:wrap;gap:2px;margin-top:5px}
.matlas-item .matlas-wall i{width:9px;height:12px;border-radius:2px;margin:0;background:var(--ui-stroke-secondary)}
.matlas-item[data-out="error"] .matlas-wall i[data-on="true"]{background:var(--ui-red)}
.matlas-item[data-out="refused"] .matlas-wall i[data-on="true"]{background:var(--ui-yellow)}
.matlas-acts{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}
.matlas-foot{display:flex;gap:10px;align-items:center;padding:5px 12px;border-top:1px solid var(--ui-stroke-tertiary);color:var(--ui-text-tertiary);font-size:12px;min-height:28px}
.matlas-foot .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.matlas-live{color:var(--ui-accent)}
.matlas-peek{position:fixed;z-index:5;pointer-events:none;transform:translate(-50%,-100%);margin-top:-170px;background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:8px;padding:6px 10px;max-width:260px}
.matlas-peek b{display:block;font-weight:600;overflow-wrap:anywhere}
.matlas-peek span{color:var(--ui-text-tertiary);font-size:12px}
.matlas-play{display:flex;align-items:center;gap:8px;position:absolute;left:12px;right:12px;bottom:10px;background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:10px;padding:6px 10px}
.matlas-play input{flex:1;min-width:0;accent-color:var(--ui-accent)}
.matlas-play span{color:var(--ui-text-secondary);font-variant-numeric:tabular-nums;white-space:nowrap;max-width:46%;overflow:hidden;text-overflow:ellipsis}
.matlas-setup{flex:1;min-height:0;overflow-y:auto;padding:20px 16px 28px}
.matlas-setup>div{max-width:680px;margin:0 auto}
.matlas-setup h1{font-size:20px;font-weight:600;margin:0 0 4px}
.matlas-setup h2{font-size:14px;font-weight:600;margin:22px 0 2px}
.matlas-setup p{color:var(--ui-text-tertiary);margin:0 0 10px}
.matlas-steps{display:flex;gap:6px;margin:12px 0 4px}
.matlas-steps i{flex:1;height:3px;border-radius:2px;background:var(--ui-stroke-secondary)}
.matlas-steps i[data-on="true"]{background:var(--ui-accent)}
.matlas-opt{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--ui-stroke-tertiary)}
.matlas-opt>div:first-child{flex:1;min-width:0}
.matlas-opt b{display:block;font-weight:500}
.matlas-opt span{color:var(--ui-text-tertiary);font-size:12px}
.matlas-opt.col{flex-direction:column;align-items:flex-start;gap:6px}
.matlas-opt.col>div:first-child{flex:none}
.matlas-nav{display:flex;gap:8px;align-items:center;margin-top:20px;flex-wrap:wrap}
.matlas-nav .grow{flex:1}
.matlas-prog{position:relative;height:4px;border-radius:2px;background:var(--ui-stroke-secondary);overflow:hidden}
.matlas-prog i{position:absolute;left:0;top:0;bottom:0;background:var(--ui-accent);border-radius:2px;transition:width .18s ease-out}
.matlas-prog[data-shimmer="1"]::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:40%;background:linear-gradient(90deg,transparent,var(--ui-accent),transparent);opacity:.6;animation:matlas-slide 1.1s linear infinite}
.matlas-load{width:min(440px,92%);background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:12px;padding:14px 16px;text-align:left}
.matlas-load-head{display:flex;align-items:baseline;gap:10px;margin:0 0 10px}
.matlas-load-head b{font-size:14px;font-weight:600}
.matlas-load-head span{margin-left:auto;color:var(--ui-text-tertiary);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.matlas-stages{list-style:none;margin:10px 0 0;padding:0}
.matlas-stages li{display:flex;align-items:center;gap:8px;padding:3px 0;color:var(--ui-text-tertiary)}
.matlas-stages li i{width:8px;height:8px;border-radius:50%;flex:none;border:1px solid var(--ui-stroke-secondary)}
.matlas-stages li b{font-weight:500;flex:none}
.matlas-stages li span{margin-left:auto;min-width:0;font-size:12px;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.matlas-stages li[data-state="done"] b,.matlas-stages li[data-state="loading"] b{color:var(--ui-text-primary)}
.matlas-stages li[data-state="done"] i{background:var(--ui-green);border-color:var(--ui-green)}
.matlas-stages li[data-state="loading"] i{background:var(--ui-accent);border-color:var(--ui-accent);animation:matlas-pulse 1s ease-in-out infinite}
.matlas-stages li[data-state="error"] i{background:var(--ui-red);border-color:var(--ui-red)}
.matlas-stages li[data-state="error"] span{color:var(--ui-red)}
.matlas-strip{position:absolute;left:12px;top:10px;z-index:2;display:flex;flex-direction:column;gap:6px;min-width:220px;max-width:calc(100% - 24px);background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:8px;padding:7px 10px;color:var(--ui-text-secondary);font-size:12px;font-variant-numeric:tabular-nums;pointer-events:none}
.matlas-skel{display:block;height:10px;border-radius:5px;margin:0 0 8px;background:linear-gradient(90deg,var(--ui-bg-tertiary),var(--ui-stroke-secondary),var(--ui-bg-tertiary));background-size:200% 100%;animation:matlas-skel 1.3s linear infinite}
.matlas-skel-row{display:flex;flex-wrap:wrap;gap:4px}
.matlas-skel-row .matlas-skel{height:18px;margin:0}
@keyframes matlas-slide{to{left:100%}}
@keyframes matlas-pulse{50%{opacity:.35}}
@keyframes matlas-skel{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.matlas-prog[data-shimmer="1"]::after,.matlas-stages li i,.matlas-skel{animation:none}.matlas-prog i{transition:none}}
@media (max-width:640px){
  .matlas-body{flex-direction:column}
  .matlas-side{position:absolute;left:0;right:0;bottom:0;width:auto;max-width:none;max-height:56%;border-left:0;border-top:1px solid var(--ui-stroke-secondary);z-index:3}
  .matlas-bar{padding:6px 8px;gap:6px}
  .matlas-peek{margin-top:-150px}
}
`;
