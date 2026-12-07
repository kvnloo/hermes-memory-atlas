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
  if (r === "links") return `links?days=${days}&include=${inc}`;
  if (r === "tools") return `tools?days=${days}&include=${inc}&previews=${p === "1" ? "1" : "0"}`;
  if (r === "traces") {
    if (q.get("session")) return `traces?session=${q.get("session")}&previews=${p === "1" ? "1" : "0"}&per=${q.get("per") ?? "400"}`;
    return `traces?days=${days}&include=${inc}&previews=${p === "1" ? "1" : "0"}`;
  }
  return r;
}

// A response's JSON, read in pieces so the loading bar can show bytes. `size` is the payload's real length when the
// caller knows it; otherwise Content-Length is used, but only for an uncompressed response (for a compressed one it
// counts the compressed bytes and the reader yields the expanded ones). 0 means unknown: the bar shimmers instead.
export async function readJson(r, onProgress, size = 0) {
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  if (!onProgress || !r.body?.getReader) return r.json();
  const total = size || Number(r.headers.get("x-body-bytes")) || (r.headers.get("content-encoding") ? 0 : Number(r.headers.get("content-length")) || 0);
  const reader = r.body.getReader(), dec = new TextDecoder();
  let got = 0, text = "";
  onProgress(0, total);
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    got += value.byteLength; text += dec.decode(value, { stream: true });
    onProgress(got, total);
  }
  return JSON.parse(text + dec.decode());
}

let indexing = null;
export async function staticRest(path, onProgress) {
  // one request for the index, shared by everything that asks while it is on its way
  if (!index) index = await (indexing ??= fetch(base + "index.json").then((r) => { if (!r.ok) throw new Error(`${r.status} index`); return r.json(); }).finally(() => { indexing = null; }));
  const file = index[keyFor(path)] ?? index[keyFor(path, "0")];
  if (!file) throw new Error("404 Not Found");
  return readJson(await fetch(base + file), onProgress, index["#bytes"]?.[file] ?? 0);
}
