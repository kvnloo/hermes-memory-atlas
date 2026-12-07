// The canvas: one atlas-engine renderer for every data set, so switching data sets or sorts morphs the same map.
// Uses radial-atlas's built-in guardLabels, keepEdgeTag, glow hub re-resolution, and destroy() lifecycle natively.
import { useEffect, useRef } from "react";
import { createAtlas } from "atlas-engine/render/atlas";
import { loadFonts } from "./css.js";

export function AtlasMap({ built, org, mode, layout, pulse, lit, keep = null, apiRef, onTap, onHold, sheet }) {
  const wrap = useRef(null), canvas = useRef(null), atlas = useRef(null);
  const live = useRef({}); live.current = { built, pulse, onTap, onHold, sheet, keep: keep == null ? null : String(keep).toUpperCase() };
  const shown = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const A = createAtlas({
      canvas: el, title: "Memory Atlas", caps: true, layoutOpts: layout,
      guardLabels: true,
      keepEdgeTag: () => live.current.keep,
      leafOrder: (a, b) => live.current.built?.leafOrder?.(a, b) ?? 0,
      activity: (t) => (live.current.pulse ? live.current.built?.adapter.activity?.(t) ?? 0 : 0),
      // the free map: on a narrow page the card is a sheet over the bottom of the canvas
      region: () => { const r = el.getBoundingClientRect(), s = live.current.sheet?.current?.getBoundingClientRect(); const h = s && s.top > r.top && s.top < r.bottom && s.width >= r.width - 2 ? s.top - r.top : r.height; return { x: 0, y: 0, w: r.width, h: Math.max(120, h) }; },
      onTap: (n) => live.current.onTap?.(n ?? null), onHold: (...a) => live.current.onHold?.(...a), onGroup: () => {},
    });
    atlas.current = A; if (apiRef) apiRef.current = A; shown.current = null;
    let first = true;
    const ro = new ResizeObserver(() => { const r = wrap.current?.getBoundingClientRect(); if (!r || r.width < 2 || r.height < 2) return; A.resize(); if (first) { first = false; A.fitAll(1); } else A.kick(); });
    ro.observe(wrap.current);
    loadFonts().then(() => A.redraw());
    return () => { ro.disconnect(); A.destroy(); if (apiRef) apiRef.current = null; atlas.current = null; };
  }, [layout]);

  useEffect(() => { atlas.current?.setTheme(mode); }, [mode, layout]);
  useEffect(() => {
    const A = atlas.current; if (!A || !built || !org) return;
    const was = shown.current; shown.current = built.adapter.id;
    A.setLens(org.color ?? null); A.setTracks(built.items, org);
    if (was !== built.adapter.id) A.fitAll(was ? 700 : 1);
  }, [built, org, layout]);
  useEffect(() => { atlas.current?.setLit(lit); }, [lit, built, org, layout]);
  useEffect(() => { atlas.current?.kick(); }, [keep]);
  useEffect(() => { const A = atlas.current; if (!A) return; A.setMotion(!!pulse); for (const n of A.graph.byId.values()) n.act = undefined; A.kick(); }, [pulse, built, layout]);

  return <div className="matlas-map" ref={wrap} data-testid="map"><canvas key={`${layout.rows}:${layout.spacing}`} ref={canvas} tabIndex={0} aria-label={built ? `${built.adapter.title} map` : "Map"} /></div>;
}
