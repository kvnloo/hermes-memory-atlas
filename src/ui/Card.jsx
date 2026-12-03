// The side panel: the card of the picked dot, and for traces the picked session's timeline.
import { useEffect, useState } from "react";
import { Button } from "@hermes/plugin-sdk";
import { rest } from "../store.js";
import { topTools } from "../model.js";
import { fmtTime } from "../datasets/common.js";

// One GET to the plugin's backend, kept while the path stays the same.
export function useFetch(path) {
  const [st, set] = useState({ path: null, data: null, error: null });
  useEffect(() => {
    if (!path) return;
    let on = true;
    rest(path).then((data) => on && set({ path, data, error: null }), (e) => on && set({ path, data: null, error: String(e?.message ?? e) }));
    return () => { on = false; };
  }, [path]);
  return st.path === path ? st : { path, data: null, error: null, loading: !!path };
}

const TONE = { error: "var(--ui-red)", refused: "var(--ui-yellow)", ok: "var(--ui-green)" };

export function Card({ card, item, datasetId, names, onClose, onPick, onOpenSession, onTrace, sheet }) {
  const text = useFetch(card.text?.path ?? null);
  const trace = useFetch(datasetId === "sessions" && !(card.chips?.length) ? `/traces?session=${encodeURIComponent(item.id)}&per=400` : null);
  const chips = card.chips?.length ? card.chips : topTools(trace.data?.sessions?.[0]?.events);
  const links = (card.links ?? []).filter((id) => names.has(id)).slice(0, 14);
  return <aside className="matlas-side" data-testid="card" ref={sheet} aria-label="Details">
    <header><div><div className="matlas-kicker">{card.kicker}</div><div className="matlas-title" data-testid="card-title">{card.title}</div></div>
      <Button variant="ghost" size="sm" data-testid="card-close" aria-label="Close" onClick={onClose}>Close</Button></header>
    <div className="matlas-pad">
      <ul className="matlas-meta">{(card.meta ?? []).map((m, i) => <li key={i}>{m}</li>)}</ul>
      {card.note ? <p className="matlas-note">{card.note}</p> : null}
      {card.body ? <pre className="matlas-pre" data-testid="card-body">{card.body}</pre> : card.bodyOff ? <p className="matlas-note" data-testid="card-notext">Text previews are off. Turn them on in Customize to read it here.</p> : null}
      {card.text ? (text.data ? <pre className="matlas-pre" data-testid="card-text">{text.data.content}{text.data.truncated ? "\n…" : ""}</pre>
        : <p className="matlas-note">{text.error ? "The text could not be read." : "Reading…"}</p>) : null}
      {chips.length ? <><div className="matlas-h">{card.chipsLabel ?? "Top tools"}</div><div className="matlas-tags" data-testid="card-chips">{chips.map((c) => <span key={c} className="matlas-tag">{c}</span>)}</div></> : null}
      {card.rows?.length ? <><div className="matlas-h">{card.rowsLabel}</div><ul className="matlas-list" data-testid="card-rows">{card.rows.map((r, i) => <li key={i}>
        <button className="matlas-item" onClick={() => onTrace(r.trace)} title="Show this session's trace"><b>{r.tone ? <i style={{ background: TONE[r.tone] ?? "var(--ui-text-quaternary)" }} /> : null}{r.title}</b><span>{r.sub}</span></button></li>)}</ul></> : null}
      {links.length ? <><div className="matlas-h">Linked</div><div className="matlas-tags" data-testid="card-links">{links.map((id) => <button key={id} className="matlas-tag" onClick={() => onPick(id)}>{names.get(id)}</button>)}</div></> : null}
      {card.actions?.length ? <div className="matlas-acts">{card.actions.map((a) => <Button key={a.id} size="sm" variant={a.id === "open" ? "default" : "outline"} data-testid={`act-${a.id}`}
        onClick={() => (a.trace ? onTrace(a.trace) : onOpenSession(a.session))}>{a.label}</Button>)}</div> : null}
    </div>
  </aside>;
}

// A session's stored events in order: user turn -> reply -> tool call -> result. Only what the store has.
export function Timeline({ session, items, current, upTo, onPick, onClose, onOpenSession, sheet, colorOf, card }) {
  return <aside className="matlas-side" data-testid="timeline" ref={sheet} aria-label="Trace timeline">
    <header><div><div className="matlas-kicker">Trace · {session.source}{session.model ? ` · ${session.model}` : ""}</div><div className="matlas-title">{session.title || "Untitled session"}</div></div>
      <Button variant="ghost" size="sm" data-testid="timeline-close" aria-label="Close" onClick={onClose}>Close</Button></header>
    <div className="matlas-pad">
      <ul className="matlas-meta"><li>started {fmtTime(session.started)} · {items.length} events{session.more ? " (first part)" : ""}</li>
        {session.parent ? <li>spawned by another session</li> : null}{session.children?.length ? <li>spawned {session.children.length} {session.children.length === 1 ? "session" : "sessions"}</li> : null}</ul>
      {card ? <><div className="matlas-h" data-testid="event-title">{card.title === `Turn ${items.find((t) => t.id === current)?.row.turn}` ? card.kicker.split(" · ")[0] : card.kicker} · {card.title}</div>{card.body ? <pre className="matlas-pre" data-testid="card-body">{card.body}</pre> : card.bodyOff ? <p className="matlas-note" data-testid="card-notext">Text previews are off. Turn them on in Customize to read it here.</p> : null}</> : null}
      <ul className="matlas-list" data-testid="timeline-rows">{items.map((t, i) => { const e = t.row; return <li key={t.id} style={{ opacity: upTo != null && i > upTo ? 0.35 : 1 }}>
        <button className="matlas-item" aria-current={current === t.id} data-kind={e.kind} onClick={() => onPick(t.id)} style={{ paddingLeft: e.kind === "user" ? 4 : e.kind === "assistant" ? 14 : 24 }}>
          <b><i style={{ background: colorOf(t) }} />{t.name}{e.out && e.out !== "ok" ? ` · ${e.out}` : ""}</b>
          <span>{e.preview ?? e.args?.text ?? (e.args?.keys?.length ? `args: ${e.args.keys.join(", ")}` : e.chars != null ? `${e.chars} characters` : "")}</span></button></li>; })}</ul>
      <div className="matlas-acts"><Button size="sm" data-testid="act-open" onClick={() => onOpenSession(session.id)}>Open session</Button></div>
    </div>
  </aside>;
}
