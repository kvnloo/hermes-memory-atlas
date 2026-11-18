import { createAtlas } from "../vendor/sound-atlas/atlas.js";
// The Sound Atlas web app's own map (feel taxonomy, org=null) on its live catalogue, for a density reference.
const c = document.createElement("canvas"); c.style.cssText = "width:100vw;height:100vh;display:block"; document.body.append(c);
document.body.style.cssText = "margin:0;background:#101114";
const A = createAtlas({ canvas: c }); A.setTheme("dark");
const cat = await (await fetch("./catalog.json")).json();
A.setTracks(cat.tracks); A.fitAll(0); window.__A = A;
