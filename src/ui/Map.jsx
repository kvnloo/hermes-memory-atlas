// The canvas: one atlas-engine renderer for every data set, so switching data sets or sorts morphs the same map.
import { useEffect, useRef } from "react";
import { createAtlas } from "atlas-engine/render/atlas";
import { loadFonts } from "./css.js";

export function AtlasMap({ built, org, mode, layout, pulse, lit, apiRef, onTap, onHold, sheet }) {
  const wrap = useRef(null), canvas = useRef(null), atlas = useRef(null);
  const live = useRef({}); live.current = { built, pulse, onTap, onHold, sheet };
  const shown = useRef(null);

  useEffect(() => {
    const el = canvas.current; // captured: the renderer may draw one more frame after React drops the ref
    const A = createAtlas({
      canvas: el, title: "Memory Atlas", caps: true, layoutOpts: layout,
      leafOrder: (a, b) => live.current.built?.leafOrder?.(a, b) ?? 0,
      activity: (t) => (live.current.pulse ? live.current.built?.adapter.activity?.(t) ?? 0 : 0),
      // the free map: on a narrow page the card is a sheet over the bottom of the canvas
      region: () => { const r = el.getBoundingClientRect(), s = live.current.sheet?.current?.getBoundingClientRect(); const h = s && s.top > r.top && s.top < r.bottom && s.width >= r.width - 2 ? s.top - r.top : r.height; return { x: 0, y: 0, w: r.width, h: Math.max(120, h) }; },
      onTap: (n) => live.current.onTap?.(n ?? null), onHold: (...a) => live.current.onHold?.(...a), onGroup: () => {},
    });
    atlas.current = A; if (apiRef) apiRef.current = A; shown.current = null;
    let first = true, good = null;
    // the canvas tracks its container: width/height attributes, not only CSS
    const ro = new ResizeObserver(() => { const r = wrap.current?.getBoundingClientRect(); if (!r || r.width < 2 || r.height < 2) return; good = el.getBoundingClientRect(); A.resize(); if (first) { first = false; A.fitAll(1); } else A.kick(); });
    ro.observe(wrap.current);
    loadFonts().then(() => A.kick());
    // the renderer has no teardown: stop everything that keeps its frame loop alive
    // (it also watches its canvas, so pin the last size: a detached canvas measures 0 and a 0-size frame throws)
    return () => { if (good) el.getBoundingClientRect = () => good; ro.disconnect(); A.setMotion(false); A.setGlow(null); A.setLit(null); if (apiRef) apiRef.current = null; atlas.current = null; };
  }, [layout]);

  useEffect(() => { atlas.current?.setTheme(mode); }, [mode, layout]);
  useEffect(() => {
    const A = atlas.current; if (!A || !built || !org) return;
    const was = shown.current; shown.current = built.adapter.id;
    A.setLens(org.color ?? null); A.setTracks(built.items, org);
    // a glow holds its wedge from the previous graph: point it at this graph's wedge (or none) and let it fade
    const G = A.glow; if (G) { A.setGlow(G.gid); A.setGlow(null); }
    if (was !== built.adapter.id) A.fitAll(was ? 700 : 1);
  }, [built, org, layout]);
  useEffect(() => { atlas.current?.setLit(lit); }, [lit, built, org, layout]);
  useEffect(() => { const A = atlas.current; if (!A) return; A.setMotion(!!pulse); for (const n of A.graph.byId.values()) n.act = undefined; A.kick(); }, [pulse, built, layout]);

  return <div className="matlas-map" ref={wrap} data-testid="map"><canvas key={`${layout.rows}:${layout.spacing}`} ref={canvas} tabIndex={0} aria-label={built ? `${built.adapter.title} map` : "Map"} /></div>;
}
