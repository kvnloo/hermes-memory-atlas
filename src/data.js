// The page's data layer: every GET to the plugin backend goes through one small cache, so a view switch never
// asks twice, the same request in flight is shared, and a reload keeps the old answer on screen until the new one
// lands (stale-while-revalidate). The loading bar is derived from this cache, not tracked beside it.
//
// The app's SDK re-exports React Query's useQuery in newer versions only, and the loading bar needs things a
// query hook does not give (per-request bytes, timing, a staged order), so the cache is this file: a Map in
// insertion order, used as an LRU (a hit moves the entry to the end, the oldest entry is dropped past MAX).
import { useEffect, useSyncExternalStore } from "react";
import { rest } from "./store.js";

export const STALE_MS = 60_000;   // an answer younger than this is reused as is; older is shown and re-read behind it
const MAX = 80;                   // entries kept: the five data sets plus the cards opened this visit

const entries = new Map();        // path -> { data, error, at, ms, got, total, promise }
const subs = new Set();
let version = 0;
export const stats = { requests: 0, hits: 0 };  // for the tests: how many requests really left the page
const emit = () => { version++; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

export const peek = (path) => entries.get(path) ?? null;
export function clear() { entries.clear(); stats.requests = stats.hits = 0; emit(); }

function touch(path) {
  let e = entries.get(path);
  if (e) entries.delete(path); else e = { data: undefined, error: null, at: 0, ms: 0, got: 0, total: 0, promise: null };
  entries.set(path, e);
  for (const k of entries.keys()) { if (entries.size <= MAX) break; if (k !== path && !entries.get(k).promise) entries.delete(k); }
  return e;
}

// The payload for a path: the cached one while it is fresh, the request in flight if there is one, else a new request.
export function load(path, { force = false, stale = STALE_MS } = {}) {
  const e = touch(path);
  if (e.promise) return e.promise;
  if (e.data !== undefined && !force && Date.now() - e.at < stale) { stats.hits++; return Promise.resolve(e.data); }
  const t0 = performance.now();
  e.got = e.total = 0; stats.requests++;
  e.promise = rest(path, (got, total) => { e.got = got; e.total = total || 0; emit(); }).then(
    (data) => { e.data = data; e.error = null; e.at = Date.now(); e.ms = performance.now() - t0; e.promise = null; emit(); return data; },
    (err) => { e.error = String(err?.message ?? err); e.at = Date.now(); e.ms = performance.now() - t0; e.promise = null; emit(); throw err; });
  emit();
  return e.promise;
}

// A path's state for a component: { data, error, loading, at }. The data stays while a reload runs or fails.
export function useData(path, every = 0) {
  useSyncExternalStore(subscribe, () => version, () => version);
  useEffect(() => {
    if (!path) return;
    load(path).catch(() => {});
    if (!(every > 0)) return;
    const timer = setInterval(() => { if (!globalThis.document?.hidden) load(path, { force: true }).catch(() => {}); }, every);
    return () => clearInterval(timer);
  }, [path, every]);
  const e = path ? entries.get(path) : null;
  const has = e?.data !== undefined && e?.data !== null;
  return { path, data: has ? e.data : null, error: !has && e && !e.promise ? e.error : null, loading: !!e?.promise, at: e?.at ?? 0, got: e?.got ?? 0, total: e?.total ?? 0 };
}

// The staged first load. stages: [{ id, label, path, count(data) -> "347 sessions" }] in the order they are listed;
// `first` names the data set on screen, which is read right after the first stage so the map paints early, and the
// others are read behind it (a prefetch: a later view switch finds them in the cache). One after another: the
// backend answers one at a time anyway, and the order is the progress. Only what the cache lacks is requested.
// Returns every stage's state for the bar: pending | loading | done | error.
export function useStages(stages, on, first = null, nonce = 0) {
  useSyncExternalStore(subscribe, () => version, () => version);
  const key = stages.map((s) => s.path).join("\n");
  useEffect(() => {
    if (!on) return;
    let live = true;
    const order = [...stages.slice(0, 1), ...stages.slice(1).filter((s) => s.id === first), ...stages.slice(1).filter((s) => s.id !== first)];
    (async () => { for (const s of order) { if (!live) return; try { await load(s.path, { stale: Infinity }); } catch { /* shown on its stage */ } } })();
    return () => { live = false; };
  }, [on, key, nonce]);
  const rows = stages.map((s) => {
    const e = entries.get(s.path), done = e?.data !== undefined && e?.data !== null;
    return { id: s.id, label: s.label, path: s.path, state: done ? "done" : e?.promise ? "loading" : e?.error ? "error" : "pending",
      ms: e?.ms ?? 0, got: e?.got ?? 0, total: e?.total ?? 0, error: e?.error ?? null, count: done ? s.count?.(e.data) ?? "" : "" };
  });
  const done = rows.filter((r) => r.state === "done").length, active = rows.find((r) => r.state === "loading") ?? null;
  // done stages count whole; the one in flight counts by its bytes when the size is known
  const part = active && active.total > 0 ? Math.min(1, active.got / active.total) : 0;
  return { rows, done, total: rows.length, active, failed: rows.filter((r) => r.state === "error"), fraction: rows.length ? (done + part) / rows.length : 1,
    ms: rows.reduce((a, r) => a + (r.state === "done" ? r.ms : 0), 0), busy: on && rows.some((r) => r.state === "pending" || r.state === "loading") };
}
