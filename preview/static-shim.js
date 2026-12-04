// Static demo (GitHub Pages): answers the plugin backend's GET routes from the JSON that scripts/export_static.py wrote.
// Each request becomes the same canonical key the exporter used (route + the parameters that change the answer),
// looked up in data/index.json. A request that was not exported falls back to the same request with text previews
// off, and otherwise fails like a 404 would, so the UI shows its normal error state.
let index = null;
const base = new URL("data/", document.baseURI).href;

const norm = (v) => String(v ?? "").split(",").map((x) => x.trim()).filter(Boolean).sort().join(",");
const prev = (v) => { const p = String(v ?? "0").trim().toLowerCase(); return p === "1" || p === "true" || p === "all" ? "1" : p === "results" || p === "failures" ? p : "0"; };

export function keyFor(path, previews = null) {
  const u = new URL(path, "http://x"), q = u.searchParams, r = u.pathname.replace(/^\/+/, "");
  const days = q.get("days") ?? "30", inc = norm(q.get("include")), p = previews ?? prev(q.get("previews"));
  if (r === "status" || r === "graph") return r;
  if (r === "node") return `node?id=${q.get("id") ?? ""}`;
  if (r === "sessions") return `sessions?days=${days}&include=${inc}&limit=${q.get("limit") ?? "1000"}`;
  if (r === "tools") return `tools?days=${days}&include=${inc}&previews=${p === "1" ? "1" : "0"}`;
  if (r === "traces") {
    if (q.get("session")) return `traces?session=${q.get("session")}&previews=${p === "1" ? "1" : "0"}&per=${q.get("per") ?? "400"}`;
    return `traces?days=${days}&include=${inc}&previews=${p === "1" ? "1" : "0"}`;
  }
  return r;
}

export async function staticRest(path) {
  if (!index) { const r = await fetch(base + "index.json"); if (!r.ok) throw new Error(`${r.status} index`); index = await r.json(); }
  const file = index[keyFor(path)] ?? index[keyFor(path, "0")];
  if (!file) throw new Error("404 Not Found");
  const r = await fetch(base + file);
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  return r.json();
}
