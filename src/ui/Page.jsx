// The Memory Atlas page: data-set tabs, the Sort pill, the legend (which is also the filter), the map, the card.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, SegmentedControl, host, useTheme } from "@hermes/plugin-sdk";
import { DATASETS, shownDatasets, pathFor, modeOf, layoutOf, refreshMs } from "../settings.js";
import { buildView, lensIdFor, orgFor, sorts, legend, sinceOf, replayOrder, litFor, signature, changed } from "../model.js";
import { fmtDate, fmtTime, fmtN } from "../datasets/common.js";
import { useStore, saveSettings, resetSettings, openSetup, closeSetup, recall, remember } from "../store.js";
import { useData, useStages, load } from "../data.js";
import { LoadPanel, LoadStrip, Reading } from "./Loader.jsx";
import { CSS } from "./css.js";
import { AtlasMap } from "./Map.jsx";
import { Card, Timeline } from "./Card.jsx";
import { Setup } from "./Setup.jsx";

const REPLAY = { skills: "Watch it learn", sessions: "Replay", tools: "Replay", traces: "Replay" };

// What each step of the first load brought, for its line in the loading bar.
const plural = (n, one, many) => `${fmtN(n)} ${n === 1 ? one : many}`;
const BROUGHT = {
  status: (d) => (d?.hasStore ? plural(d.sessions ?? 0, "session", "sessions") + " stored" : "no session store"),
  skills: (d) => plural(d?.nodes?.length ?? 0, "skill or memory", "skills and memories"),
  sessions: (d) => plural(d?.sessions?.length ?? 0, "session", "sessions"),
  tools: (d) => plural(d?.tools?.length ?? 0, "tool", "tools"),
  traces: (d) => plural(d?.events ?? 0, "event", "events"),
  links: (d) => plural(d?.edges?.length ?? 0, "recorded connection", "recorded connections"),
};

export function Page() {
  const { settings, setup } = useStore();
  const theme = useTheme?.() ?? {};
  const mode = modeOf(settings, theme.resolvedMode);
  const shown = shownDatasets(settings);
  const [want, setWant] = useState(() => recall("dataset", "skills"));
  const id = shown.some((d) => d.id === want) ? want : shown[0].id;
  const [traceOf, setTraceOf] = useState(null);        // traces: one chosen session instead of the newest ones
  const [lensWant, setLensWant] = useState({});         // per data set, the Sort the user picked this visit
  const [groups, setGroups] = useState(() => new Set());
  const [pins, setPins] = useState(() => new Set());
  const [sinceOn, setSinceOn] = useState(false);
  const [picked, setPicked] = useState(null);
  const [peek, setPeek] = useState(null);
  const [replay, setReplay] = useState(null);           // { pos, playing }
  const [live, setLive] = useState(null);
  const [same, setSame] = useState(null);               // sessions: the runs of one task (ids), lit alone
  const [anchor, setAnchor] = useState(null);           // "Compare from here": the dot a connection is explained from
  const api = useRef(null), root = useRef(null), sheet = useRef(null), seen = useRef({}), sig = useRef({});

  const path = pathFor(id, settings, id === "traces" && traceOf ? { session: traceOf } : {});
  const on = !setup && settings.onboarded;
  const { data, error, got, total: bytes } = useData(on ? path : null, refreshMs(settings));
  // the first load, step by step: the backend, the data set on screen, then the other data sets behind it
  const [again, setAgain] = useState(0);
  const stages = useMemo(() => [{ id: "status", label: "Connect", path: "/status", count: BROUGHT.status },
    ...shown.map((d) => ({ id: d.id, label: d.name, path: pathFor(d.id, settings), count: BROUGHT[d.id] })),
    ...(shown.some((d) => d.id === "sessions" || d.id === "skills") ? [{ id: "links", label: "Connections", path: pathFor("links", settings), count: BROUGHT.links }] : [])], [settings]);
  const boot = useStages(stages, on, id, again);
  const [held, setHeld] = useState(false);              // the finished bar stays a moment, so its result can be read
  useEffect(() => { if (boot.busy) { setHeld(true); return; } const t = setTimeout(() => setHeld(false), 1400); return () => clearTimeout(t); }, [boot.busy]);
  const loading = on && (boot.busy || held);
  const retry = () => { load(path, { force: true }).catch(() => {}); setAgain((n) => n + 1); };
  const rings = settings.arrange[id].rings;
  // recorded connections (edges, descriptors, evidence) for the sessions and skills maps; the map draws without them and redraws when they land
  // read after the staged load has fetched them (the backend answers one request at a time), never in front of the map
  const linksReady = boot.rows.some((r) => r.id === "links" && r.state === "done");
  const linksPath = on && linksReady && (id === "sessions" || id === "skills") ? pathFor("links", settings) : null;
  const linksData = useData(linksPath).data;
  const built = useMemo(() => (data ? buildView(id, data, settings, { links: id === "sessions" || id === "skills" ? linksData : null }) : null), [data, id, rings, linksData]);
  const lensId = built ? lensIdFor(built, settings, id, lensWant[id]) : "path";
  const org = useMemo(() => (built ? orgFor(built, lensId) : null), [built, lensId]);
  const layout = useMemo(() => layoutOf(settings), [settings.density]);

  // a new data set or sort starts unfiltered
  const reset = useCallback(() => { setGroups(new Set()); setPins(new Set()); setSinceOn(false); setPicked(null); setReplay(null); setPeek(null); setSame(null); setAnchor(null); }, []);
  const pickDataset = (next, session = null) => { setWant(next); remember("dataset", next); setTraceOf(session); reset(); };
  const pickSort = (l) => { setLensWant((w) => ({ ...w, [id]: l })); setGroups(new Set()); };

  // since you last looked: what appeared after the previous visit to this data set
  const since = useMemo(() => {
    if (!built) return [];
    if (!(id in seen.current)) { seen.current[id] = recall(`seen:${id}`, 0); remember(`seen:${id}`, Math.floor(Date.now() / 1000)); }
    return sinceOf(built, seen.current[id]);
  }, [built, id]);

  // live pulse: when a reload shows something changed, its wedge glows for a moment
  useEffect(() => {
    if (!built) return;
    const key = path + "|" + rings, was = sig.current[key]; sig.current[key] = signature(built);
    const moved = settings.pulse ? changed(was, built) : [];
    if (!moved.length) return;
    setLive({ name: moved[0].name, n: moved.length });
    api.current?.setGlow(org?.of(moved[0]) ?? null);
    const t = setTimeout(() => { api.current?.setGlow(null); setLive(null); }, 6000);
    return () => clearTimeout(t);
  }, [built]);

  // replay: dots appear in the order things happened
  const line = useMemo(() => (!built ? [] : id === "traces" && picked && built.byId.get(picked) ? built.bySession.get(built.byId.get(picked).sid) ?? [] : replayOrder(built)), [built, id, replay ? null : picked]);
  useEffect(() => {
    if (!replay?.playing) return;
    const stepBy = Math.max(1, Math.ceil(line.length / 140)), ms = line.length < 80 ? 320 : 70;
    const t = setInterval(() => setReplay((r) => (!r ? r : r.pos >= line.length ? { ...r, playing: false } : { ...r, pos: Math.min(line.length, r.pos + stepBy) })), ms);
    return () => clearInterval(t);
  }, [replay?.playing, line]);

  const item = built && picked ? built.byId.get(picked) ?? null : null;
  // how the anchor dot and the picked one connect on the record (lineage, friction, know-how), or "no recorded connection"
  const route = useMemo(() => (built?.explain && anchor && item && anchor !== item.id && built.byId.has(anchor) ? { from: built.byId.get(anchor).name, ...built.explain(anchor, item.id) } : null), [built, anchor, item]);
  // traces: while one session's timeline is open, the other sessions step back (their dots and names dim)
  const reading = id === "traces" && item ? item.sid : null;
  const lit = useMemo(() => (built && org ? litFor(built, org, { groups, pins, since: sinceOn ? since : null, replay: replay ? line.slice(0, replay.pos).map((t) => t.id) : null,
    only: reading ? (built.bySession.get(reading) ?? []).map((t) => t.id) : id === "sessions" ? same : null }) : null), [built, org, groups, pins, sinceOn, since, replay, line, reading, same, id]);
  const chips = useMemo(() => (built && org ? legend(built, org) : []), [built, org]);
  const names = useMemo(() => new Map((built?.items ?? []).map((t) => [t.id, t.name])), [built]);
  const kindOrg = useMemo(() => (built && id === "traces" ? orgFor(built, rings === "kind" ? "path" : "kind") : null), [built, id, rings]);

  useEffect(() => { const A = api.current; if (!A || !built) return; A.setLinks(item ? item.id : null, item ? built.related(item.id).filter((x) => built.byId.has(x)).map((x) => ({ id: x, w: 1 })) : []); if (item && !A.inView(item.id, 40)) A.focus(item.id, 500); }, [item, built]);
  // for the browser tests and the tour: the renderer, and the traces of several chosen sessions at once
  useEffect(() => { if (root.current) { root.current.__atlas = api; root.current.__traces = (ids, sort) => { if (sort) setLensWant((w) => ({ ...w, traces: sort })); pickDataset("traces", [].concat(ids).join(",")); }; } });

  const onTap = useCallback((n) => { if (n?.level === 4) setPicked(n.id); else if (n?.level === 1 && n.top != null) setGroups((g) => { const s = new Set(g); s.has(n.top) ? s.delete(n.top) : s.add(n.top); return s; }); else if (!n) setPicked(null); }, []);
  const onHold = useCallback((phase, n, x, y) => { if ((phase === "fire" || phase === "move") && n?.level === 4) setPeek({ id: n.id, x, y }); else if (phase === "end") { setPeek(null); if (n?.level === 4) setPicked(n.id); } else if (phase === "cancel" || !n) setPeek(null); }, []);
  const toggle = (set, v) => set((g) => { const s = new Set(g); s.has(v) ? s.delete(v) : s.add(v); return s; });
  const openSession = (sid) => { try { const p = host?.openSession?.(String(sid)); p?.catch?.(() => {}); } catch { /* an older app without openSession: nothing to open */ } };
  const showTrace = (sid) => pickDataset("traces", String(sid));

  const peekItem = peek && built ? built.byId.get(peek.id) : null;
  const total = built?.items.length ?? 0, litN = lit ? lit.length : total;
  const at = replay && line.length ? line[Math.max(0, Math.min(line.length, replay.pos) - 1)] : null;

  let body;
  if (setup || !settings.onboarded) {
    body = <Setup settings={settings} first={!settings.onboarded} onCancel={closeSetup} onReset={resetSettings}
      onDone={(s) => { saveSettings(s); closeSetup(); reset(); setLensWant({}); }} />;
  } else {
    const session = id === "traces" && item ? built.sessions.find((s) => s.id === item.sid) : null;
    body = <>
      <div className="matlas-bar">
        <div className="matlas-scroll" data-testid="datasets"><SegmentedControl sizing="content" value={id} onChange={(v) => pickDataset(v)} options={shown.map((d) => ({ id: d.id, label: d.name }))} /></div>
        <span className="matlas-count" data-testid="count">{built ? (litN === total ? built.adapter.count?.(built.items) ?? `${total} ${built.adapter.noun[total === 1 ? 0 : 1]}` : `${litN} of ${total}`) : ""}</span>
        <span className="grow" />
        {built && total ? <Button variant={replay ? "secondary" : "outline"} size="sm" data-testid="replay" onClick={() => setReplay(replay ? null : { pos: 0, playing: true })}>{replay ? "Stop" : REPLAY[id]}</Button> : null}
        <Button variant="outline" size="sm" data-testid="customize" onClick={openSetup}>Customize</Button>
      </div>
      {built ? <div className="matlas-row" data-testid="sortrow">
        <span className="matlas-lab">Sort</span>
        <div data-testid="sort"><SegmentedControl sizing="content" value={lensId} onChange={pickSort} options={sorts(built).map((s) => ({ id: s.id, label: s.name }))} /></div>
        <span className="matlas-lab" data-testid="sort-legend">{org?.lens?.legend ?? ""}</span>
        {id === "traces" && traceOf ? <button className="matlas-chip" data-testid="trace-all" onClick={() => pickDataset("traces")}>← Newest sessions</button> : null}
      </div> : null}
      {built ? <div className="matlas-row" data-testid="legend">
        {chips.map((G) => <button key={G.id} className="matlas-chip" aria-pressed={groups.has(G.id)} data-group={G.id} title={G.ask} onClick={() => toggle(setGroups, G.id)}>
          <i style={{ background: mode === "dark" ? G.night : G.color }} />{G.name}<small>{G.n}</small></button>)}
        {(built.pins ?? []).length || since.length ? <span className="matlas-sep" /> : null}
        {(built.pins ?? []).map((p) => <button key={p.id} className="matlas-chip" aria-pressed={pins.has(p.id)} data-pin={p.id} onClick={() => toggle(setPins, p.id)}>{p.label}</button>)}
        {since.length ? <button className="matlas-chip" aria-pressed={sinceOn} data-testid="since" onClick={() => setSinceOn(!sinceOn)}>{since.length} new since you last looked</button> : null}
        {same && id === "sessions" ? <button className="matlas-chip" aria-pressed="true" data-testid="same" title="Sessions with the same title" onClick={() => setSame(null)}>{same.length} runs of one task</button> : null}
        {groups.size || pins.size || sinceOn || (same && id === "sessions") ? <button className="matlas-chip" data-testid="clear" onClick={() => { setGroups(new Set()); setPins(new Set()); setSinceOn(false); setSame(null); }}>Clear</button> : null}
      </div> : null}
      <div className="matlas-body">
        <AtlasMap built={built} org={org} mode={mode} layout={layout} pulse={settings.pulse} lit={lit} keep={reading && org ? org.byId[org.of(item)]?.name ?? null : null} apiRef={api} onTap={onTap} onHold={onHold} sheet={sheet} />
        {!built ? (error ? <div className="matlas-over" data-testid="error"><div style={{ textAlign: "center", maxWidth: 420, padding: 16 }}>
            <div className="matlas-title">The map's data could not be read</div><p className="matlas-note">Memory Atlas reads through its own local backend. Enable it with <code>hermes plugins enable memory-atlas</code>, then restart Hermes.</p><p className="matlas-note" data-testid="error-text">{error}</p>
            <div className="matlas-acts" style={{ justifyContent: "center" }}><Button size="sm" variant="outline" data-testid="retry" onClick={retry}>Try again</Button></div></div></div>
          : <div className="matlas-over" data-testid="loading">{loading ? <LoadPanel boot={boot} onRetry={retry} /> : <Reading got={got} total={bytes} />}</div>)
          : !total ? <div className="matlas-over" data-testid="empty"><div style={{ textAlign: "center", maxWidth: 420, padding: 16 }}><div className="matlas-title">Nothing here yet</div>
            <p className="matlas-note">{id === "skills" ? "This profile has no skills or memories yet." : "No sessions in this time window. Widen it in Customize."}</p></div></div> : null}
        {built && loading ? <LoadStrip boot={boot} /> : null}
        {replay ? <div className="matlas-play" data-testid="player" style={item || session ? { right: "auto", width: "min(60%, 520px)" } : null}>
          <Button variant="ghost" size="sm" data-testid="play" onClick={() => setReplay((r) => ({ pos: r.pos >= line.length ? 0 : r.pos, playing: !r.playing }))}>{replay.playing ? "Pause" : "Play"}</Button>
          <input type="range" min={0} max={line.length} value={replay.pos} aria-label="Replay position" onChange={(e) => setReplay({ pos: Number(e.target.value), playing: false })} />
          <span data-testid="play-at">{replay.pos}/{line.length}{at ? ` · ${id === "traces" ? at.name : fmtDate(at.born)}` : ""}</span>
        </div> : null}
        {session ? <Timeline session={session} items={built.bySession.get(session.id) ?? []} current={item.id} upTo={replay ? replay.pos - 1 : null} onPick={setPicked} onClose={() => setPicked(null)} onOpenSession={openSession} sheet={sheet}
            colorOf={(t) => { const G = kindOrg?.byId[kindOrg.of(t)]; return G ? (mode === "dark" ? G.night : G.color) : "var(--ui-text-quaternary)"; }} card={built.card(item)} />
          : item ? <Card card={built.card(item)} item={item} datasetId={id} names={names} sheet={sheet} onClose={() => setPicked(null)} onPick={setPicked} onOpenSession={openSession} onTrace={showTrace} onSame={setSame} route={route} anchor={anchor} onAnchor={setAnchor} /> : null}
      </div>
      <div className="matlas-foot" data-testid="foot">
        <span className="grow">{live ? <span className="matlas-live" data-testid="live">● {live.name}{live.n > 1 ? ` and ${live.n - 1} more` : ""} just changed</span>
          : built ? [id === "skills" ? null : DATASETS.find((d) => d.id === id) && (settings.window === "all" ? "all time" : `last ${settings.window} days`), id === "tools" && built.scanned ? `${built.scanned} sessions read` : null,
            built.truncated ? "newest part shown" : null, id !== "skills" && id !== "sessions" ? (settings.previews === true ? "text previews on" : settings.previews === "results" && id === "traces" ? "tool result previews only" : settings.previews === "failures" && id === "traces" ? "failed tool results shown, other text off" : "text previews off") : null, "hold a dot to read it"].filter(Boolean).join(" · ") : ""}</span>
        <span>{built && data ? `read ${fmtTime(Date.now() / 1000)}` : ""}</span>
      </div>
      {peekItem ? <div className="matlas-peek" data-testid="peek" style={{ left: peek.x, top: peek.y }}><b>{peekItem.name}</b><span>{built.card(peekItem).kicker} · {peekItem.sub}</span></div> : null}
    </>;
  }
  return <div className="matlas" ref={root} data-testid="memory-atlas" data-dataset={id} data-lens={lensId} data-rings={rings} data-mode={mode} data-density={settings.density}
    data-count={total} data-lit={litN} data-groups={chips.length} data-path={path} data-pulse={settings.pulse ? "on" : "off"} data-ready={built ? "1" : "0"} data-loaded={`${boot.done}/${boot.total}`}>
    <style>{CSS}</style>{body}
  </div>;
}
