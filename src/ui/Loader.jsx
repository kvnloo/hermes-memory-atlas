// The loading bar: what is being read, how far it is, and what each finished step brought (its count and time).
// Determinate by steps, and within a step by bytes when the response size is known; a moving shimmer otherwise.
import { Button } from "@hermes/plugin-sdk";

const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : n + " B");
export const took = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + " s" : Math.max(1, Math.round(n)) + " ms");

export function Bar({ fraction, shimmer }) {
  const pct = Math.round(Math.max(0, Math.min(1, fraction)) * 100);
  return <div className="matlas-prog" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} data-shimmer={shimmer ? "1" : "0"} data-testid="bar"><i style={{ width: pct + "%" }} /></div>;
}

const detail = (r) => (r.state === "done" ? [r.count, took(r.ms)].filter(Boolean).join(" · ")
  : r.state === "loading" ? (r.total ? `${kb(r.got)} of ${kb(r.total)}` : r.got ? kb(r.got) : "reading…")
    : r.state === "error" ? "could not be read" : "waiting");

const attrs = (boot) => ({ "data-testid": "progress", "data-done": boot.done, "data-total": boot.total, "data-stage": boot.active?.id ?? "", "data-busy": boot.busy ? "1" : "0" });
const headline = (boot) => (boot.busy ? (boot.active ? `Reading ${boot.active.label.toLowerCase()}` : "Starting") + ` · ${boot.done} of ${boot.total}`
  : boot.failed.length ? `${boot.done} of ${boot.total} read` : `All ${boot.total} read in ${took(boot.ms)}`);

// Before the first paint: the whole list, in the middle of the map.
export function LoadPanel({ boot, onRetry }) {
  return <div className="matlas-load" {...attrs(boot)}>
    <div className="matlas-load-head"><b>Loading the map</b><span data-testid="progress-text">{headline(boot)}</span></div>
    <Bar fraction={boot.fraction} shimmer={boot.busy && !(boot.active?.total > 0)} />
    <ol className="matlas-stages">{boot.rows.map((r) => <li key={r.id} data-testid="stage" data-id={r.id} data-state={r.state} title={r.error ?? undefined}><i /><b>{r.label}</b><span>{detail(r)}</span></li>)}</ol>
    {!boot.busy && boot.failed.length && onRetry ? <div className="matlas-acts"><Button size="sm" variant="outline" data-testid="retry" onClick={onRetry}>Try again</Button></div> : null}
  </div>;
}

// After the first paint: the map is usable, the other data sets are still arriving.
export function LoadStrip({ boot }) {
  return <div className="matlas-strip" data-compact="1" {...attrs(boot)}>
    <span data-testid="progress-text">{headline(boot)}</span>
    <Bar fraction={boot.fraction} shimmer={boot.busy && !(boot.active?.total > 0)} />
  </div>;
}

// One request with no steps (a single session's trace, a card's text).
export function Reading({ label = "Reading…", got = 0, total = 0 }) {
  return <div className="matlas-load" data-testid="reading">
    <div className="matlas-load-head"><b>{label}</b><span>{total ? `${kb(got)} of ${kb(total)}` : got ? kb(got) : ""}</span></div>
    <Bar fraction={total ? got / total : 0} shimmer={!total} />
  </div>;
}

// Placeholder lines for text that is on its way (the side panel).
export function Skeleton({ lines = 4, chips = false }) {
  return <div className={chips ? "matlas-skel-row" : undefined} data-testid="skeleton" aria-busy="true" aria-label="Loading">
    {Array.from({ length: lines }, (_, i) => <i key={i} className="matlas-skel" style={chips ? { width: 56 + (i % 3) * 18 } : { width: `${[96, 88, 93, 64, 90, 72][i % 6]}%` }} />)}
  </div>;
}
