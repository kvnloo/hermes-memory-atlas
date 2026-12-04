// The side panel: the card of the picked dot, and for traces the picked session's timeline.
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@hermes/plugin-sdk";
import { useData } from "../data.js";
import { Skeleton } from "./Loader.jsx";
import { topTools, timelineRows, failed } from "../model.js";
import { fmtTime } from "../datasets/common.js";

const TONE = { error: "var(--ui-red)", refused: "var(--ui-yellow)", ok: "var(--ui-green)" };

export function Card({ card, item, datasetId, names, onClose, onPick, onOpenSession, onTrace, onSame, sheet, route = null, anchor = null, onAnchor = null }) {
  // both come through the page's cache (src/data.js): a card opened twice reads once
  const text = useData(card.text?.path ?? null);
  const trace = useData(datasetId === "sessions" && !(card.chips?.length) ? `/traces?session=${encodeURIComponent(item.id)}&per=400` : null);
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
        : text.error ? <p className="matlas-note">The text could not be read.</p> : <Skeleton lines={6} />) : null}
      {!chips.length && trace.loading ? <><div className="matlas-h">{card.chipsLabel ?? "Top tools"}</div><Skeleton lines={4} chips /></> : null}
      {chips.length ? <><div className="matlas-h">{card.chipsLabel ?? "Top tools"}</div><div className="matlas-tags" data-testid="card-chips">{chips.map((c) => <span key={c} className="matlas-tag">{c}</span>)}</div></> : null}
      {card.sections?.map((sec) => <div key={sec.id} data-testid={`sec-${sec.id}`}><div className="matlas-h">{sec.title} <span className="matlas-tag" data-testid="tier">{sec.tag}</span></div>
        {sec.note ? <p className="matlas-note">{sec.note}</p> : null}
        <ul className="matlas-list">{sec.rows.map((r, i) => <li key={i}>{r.pick ? <button className="matlas-item" onClick={() => onPick(r.pick)}><b>{r.text}</b>{r.sub ? <span>{r.sub}</span> : null}</button>
          : <div className="matlas-item"><b>{r.text}</b>{r.sub ? <span>{r.sub}</span> : null}</div>}</li>)}</ul></div>)}
      {onAnchor && card.sections?.length !== undefined && datasetId === "sessions" ? <div className="matlas-acts"><Button size="sm" variant="outline" data-testid="act-anchor" onClick={() => onAnchor(anchor === item.id ? null : item.id)}>{anchor === item.id ? "Stop comparing" : anchor ? "Compare from here instead" : "Compare from here"}</Button></div> : null}
      {route ? <div data-testid="route"><div className="matlas-h">From {route.from} <span className="matlas-tag">{route.found ? route.projection : "Not recorded"}</span></div>
        {route.found ? <ul className="matlas-list">{route.lines.map((s, i) => <li key={i}><div className="matlas-item"><b>{s.text}</b><span>{s.evidence} · {s.tier}</span></div></li>)}</ul> : <p className="matlas-note" data-testid="route-none">{route.note}</p>}</div> : null}
      {card.rows?.length ? <><div className="matlas-h">{card.rowsLabel}</div><ul className="matlas-list" data-testid="card-rows">{card.rows.map((r, i) => <li key={i}>
        <button className="matlas-item" onClick={() => onTrace(r.trace)} title="Show this session's trace"><b>{r.tone ? <i style={{ background: TONE[r.tone] ?? "var(--ui-text-quaternary)" }} /> : null}{r.title}</b><span>{r.sub}</span></button></li>)}</ul></> : null}
      {links.length ? <><div className="matlas-h">Linked</div><div className="matlas-tags" data-testid="card-links">{links.map((id) => <button key={id} className="matlas-tag" onClick={() => onPick(id)}>{names.get(id)}</button>)}</div></> : null}
      {card.actions?.length ? <div className="matlas-acts">{card.actions.map((a) => <Button key={a.id} size="sm" variant={a.id === "open" ? "default" : "outline"} data-testid={`act-${a.id}`}
        onClick={() => (a.same ? onSame?.(a.same) : a.trace ? onTrace(a.trace) : onOpenSession(a.session))}>{a.label}</Button>)}</div> : null}
    </div>
  </aside>;
}

// A session's stored events in order: user turn -> reply -> tool call -> result. Only what the store has.
// A failed result reads as a failure (tinted and labelled; the outcome is the backend's estimate); a run of the
// same failure folds into one row (x20) that opens to show each.
const FAIL = { error: "failed", refused: "refused" };
export function Timeline({ session, items, current, upTo, onPick, onClose, onOpenSession, sheet, colorOf, card }) {
  const [open, setOpen] = useState(() => new Set());
  const rows = useMemo(() => timelineRows(items), [items]);
  const list = useRef(null);
  const toggle = (gid) => setOpen((s) => { const n = new Set(s); n.has(gid) ? n.delete(gid) : n.add(gid); return n; });
  // playback: the row being played stays in view
  useEffect(() => { if (upTo == null || upTo < 0) return; list.current?.querySelector(`[data-at~="${Math.min(upTo, items.length - 1)}"]`)?.scrollIntoView?.({ block: "nearest" }); }, [upTo, items.length, open]);
  const row = (t, i, inGroup) => { const e = t.row, bad = failed(e); return <li key={t.id} data-at={i} style={{ opacity: upTo != null && i > upTo ? 0.35 : 1 }}>
    <button className="matlas-item" aria-current={current === t.id} data-kind={e.kind} data-out={bad && e.kind === "result" ? e.out : undefined} onClick={() => onPick(t.id)} style={{ paddingLeft: inGroup ? 38 : e.kind === "user" ? 4 : e.kind === "assistant" ? 14 : 24 }}>
      <b><i style={{ background: colorOf(t) }} />{t.name}{bad ? <em className="matlas-out" data-out={e.out}>{FAIL[e.out]}</em> : null}</b>
      <span>{e.preview ?? e.args?.text ?? (e.args?.keys?.length ? `args: ${e.args.keys.join(", ")}` : e.chars != null ? `${e.chars} characters` : "")}</span></button></li>; };
  return <aside className="matlas-side" data-testid="timeline" ref={sheet} aria-label="Trace timeline">
    <header><div><div className="matlas-kicker">Trace · {session.source}{session.model ? ` · ${session.model}` : ""}</div><div className="matlas-title">{session.title || "Untitled session"}</div></div>
      <Button variant="ghost" size="sm" data-testid="timeline-close" aria-label="Close" onClick={onClose}>Close</Button></header>
    <div className="matlas-pad">
      <ul className="matlas-meta"><li>started {fmtTime(session.started)} · {items.length} events{session.more ? " (first part)" : ""}</li>
        {session.parent ? <li>spawned by another session</li> : null}{session.children?.length ? <li>spawned {session.children.length} {session.children.length === 1 ? "session" : "sessions"}</li> : null}</ul>
      {card ? <><div className="matlas-h" data-testid="event-title">{card.title === `Turn ${items.find((t) => t.id === current)?.row.turn}` ? card.kicker.split(" · ")[0] : card.kicker} · {card.title}</div>{card.body ? <pre className="matlas-pre" data-testid="card-body">{card.body}</pre> : card.bodyOff ? <p className="matlas-note" data-testid="card-notext">Text previews are off. Turn them on in Customize to read it here.</p> : null}</> : null}
      <ul className="matlas-list" data-testid="timeline-rows" ref={list}>{rows.map((r) => {
        if (!r.group) return row(r.t, r.i, false);
        const g = r.group, isOpen = open.has(g.id), done = upTo == null ? g.n : g.results.filter((i) => i <= upTo).length, has = g.members.some((m) => m.t.id === current);
        const names = g.names.slice(0, 3).join(", ") + (g.names.length > 3 ? ` +${g.names.length - 3}` : ""), head = g.members.find((m) => m.t.row.kind === "result").t.row;
        return [<li key={`g:${g.id}`} data-at={isOpen ? undefined : g.members.map((m) => m.i).join(" ")} style={{ opacity: upTo != null && g.first > upTo ? 0.35 : 1 }}>
          <button className="matlas-item matlas-group" data-testid="timeline-group" data-out={g.out} data-n={g.n} aria-expanded={isOpen} aria-current={!isOpen && has}
            title={isOpen ? "Fold these back into one row" : "Show each of these results"} onClick={() => toggle(g.id)} style={{ paddingLeft: 24 }}>
            <b><u aria-hidden="true">{isOpen ? "▾" : "▸"}</u>{names}<em className="matlas-out" data-out={g.out}>{FAIL[g.out]} ×{done === g.n ? g.n : `${done} of ${g.n}`}</em></b>
            <span>{head.preview ?? `the same result ${g.n} times in a row`} · {isOpen ? "fold" : "show each"}</span>
            <span className="matlas-wall" aria-hidden="true">{g.results.map((i, k) => <i key={i} data-on={k < done} />)}</span></button></li>,
          ...(isOpen ? g.members.map((m) => row(m.t, m.i, true)) : [])];
      })}</ul>
      <div className="matlas-acts"><Button size="sm" data-testid="act-open" onClick={() => onOpenSession(session.id)}>Open session</Button></div>
    </div>
  </aside>;
}
