// Onboarding and Customize: the same five sections, one per step on first open (skippable), all at once on the
// Settings -> Plugins page. Built from the app's own controls; every choice changes what the map draws
// (src/settings.js maps them to the backend query and the adapter).
import { useState } from "react";
import { Button, SegmentedControl, Switch } from "@hermes/plugin-sdk";
import { CSS } from "./css.js";
import { DATASETS, ARRANGE, WINDOWS, REFRESH, DEFAULTS, lensOptions, normalize } from "../settings.js";

const seg = (list) => list.map(([id, label]) => ({ id, label }));
function Opt({ title, hint, children, col, id }) {
  return <div className={"matlas-opt" + (col ? " col" : "")} data-testid={id}><div><b>{title}</b>{hint ? <span>{hint}</span> : null}</div><div className="matlas-scroll">{children}</div></div>;
}
const Toggle = ({ id, title, hint, value, onChange }) => <Opt id={id} title={title} hint={hint}><Switch checked={!!value} onCheckedChange={onChange} aria-label={title} /></Opt>;
const Pick = ({ id, title, hint, value, options, onChange }) => <Opt id={id} title={title} hint={hint} col><SegmentedControl options={seg(options)} value={value} onChange={onChange} sizing="content" /></Opt>;

export const SECTIONS = [
  { id: "data", title: "What to map", blurb: "Each data set is its own map; you switch between them at the top of the page.",
    body: (s, set) => DATASETS.map((d) => <Toggle key={d.id} id={`set-${d.id}`} title={d.name} hint={d.blurb} value={s.datasets[d.id]} onChange={(v) => set({ datasets: { ...s.datasets, [d.id]: v } })} />) },
  { id: "arrange", title: "How each map is arranged", blurb: "The rings file every dot from the centre out. Colour says one more thing about it.",
    body: (s, set) => DATASETS.filter((d) => s.datasets[d.id]).map((d) => { const a = s.arrange[d.id], upd = (p) => set({ arrange: { ...s.arrange, [d.id]: { ...a, ...p } } }); return <div key={d.id}>
      <h2>{d.name}</h2>
      <Pick id={`rings-${d.id}`} title="Rings" hint="centre → edge" value={a.rings} options={ARRANGE[d.id].rings} onChange={(v) => upd({ rings: v, lens: a.lens === v ? "path" : a.lens })} />
      <Pick id={`lens-${d.id}`} title="Opens sorted and coloured by" hint="you can change it any time with the Sort pill" value={a.lens === a.rings ? "path" : a.lens} options={lensOptions(d.id, a.rings)} onChange={(v) => upd({ lens: v })} />
    </div>; }) },
  { id: "scope", title: "How far back, and which sessions", blurb: "Applies to sessions, tool calls and traces. Skills and memories always show in full.",
    body: (s, set) => <>
      <Pick id="window" title="Time window" value={s.window} options={WINDOWS} onChange={(v) => set({ window: v })} />
      <Toggle id="inc-subagent" title="Subagent sessions" hint="sessions another session spawned" value={s.include.subagent} onChange={(v) => set({ include: { ...s.include, subagent: v } })} />
      <Toggle id="inc-cron" title="Scheduled sessions" hint="cron and other unattended runs" value={s.include.cron} onChange={(v) => set({ include: { ...s.include, cron: v } })} />
      <Toggle id="inc-hidden" title="Hidden and archived sessions" value={s.include.hidden} onChange={(v) => set({ include: { ...s.include, hidden: v } })} />
    </> },
  { id: "privacy", title: "Message text", blurb: "Off by default. The maps work from counts, names and times alone.",
    body: (s, set) => <Toggle id="previews" title="Show short text previews" hint="the first 240 characters of a message, tool arguments or result, on cards and trace timelines. Read from your local session store, shown only here, never sent anywhere."
      value={s.previews === true} onChange={(v) => set({ previews: v })} /> },
  { id: "look", title: "Motion and look", blurb: "",
    body: (s, set) => <>
      <Toggle id="pulse" title="Live pulse" hint="a wedge glows when something in it was just used; recent dots send out slow rings" value={s.pulse} onChange={(v) => set({ pulse: v })} />
      <Pick id="refresh" title="Refresh" hint="how often the map reloads while open" value={s.refresh} options={REFRESH} onChange={(v) => set({ refresh: v })} />
      <Pick id="theme" title="Map colours" value={s.theme} options={[["app", "Follow app"], ["dark", "Dark"], ["light", "Light"]]} onChange={(v) => set({ theme: v })} />
      <Pick id="density" title="Density" hint="compact packs more rows on a smaller ring" value={s.density} options={[["comfortable", "Comfortable"], ["compact", "Compact"]]} onChange={(v) => set({ density: v })} />
    </> },
];

// The stepper: first run (welcome wording, Skip) or Customize (same steps, Cancel).
export function Setup({ settings, first, onDone, onCancel, onReset }) {
  const [draft, setDraft] = useState(settings), [step, setStep] = useState(0);
  const set = (p) => setDraft((d) => normalize({ ...d, ...p }));
  const S = SECTIONS[step], last = step === SECTIONS.length - 1;
  return <div className="matlas-setup" data-testid="setup" data-step={S.id}><div>
    <h1>{first ? "Set up Memory Atlas" : "Customize Memory Atlas"}</h1>
    <p>{first ? "Five short choices about what to map and how. Skip to take the defaults; Customize brings this back." : "Change what is mapped and how it is drawn."}</p>
    <div className="matlas-steps" aria-hidden="true">{SECTIONS.map((x, i) => <i key={x.id} data-on={i <= step} />)}</div>
    <h2>{step + 1}. {S.title}</h2>
    {S.blurb ? <p>{S.blurb}</p> : null}
    {S.body(draft, set)}
    <div className="matlas-nav">
      {first ? <Button variant="ghost" size="sm" data-testid="setup-skip" onClick={() => onDone({ ...settings, onboarded: true })}>Skip</Button>
        : <Button variant="ghost" size="sm" data-testid="setup-cancel" onClick={onCancel}>Cancel</Button>}
      <Button variant="ghost" size="sm" data-testid="setup-reset" onClick={() => { setDraft(normalize(null)); setStep(0); onReset?.(); }}>Reset to defaults</Button>
      <span className="grow" />
      {step > 0 ? <Button variant="outline" size="sm" data-testid="setup-back" onClick={() => setStep(step - 1)}>Back</Button> : null}
      {last ? <Button size="sm" data-testid="setup-done" onClick={() => onDone({ ...draft, onboarded: true })}>Show the map</Button>
        : <Button size="sm" data-testid="setup-next" onClick={() => setStep(step + 1)}>Next</Button>}
    </div>
  </div></div>;
}

// Settings -> Plugins: every section at once, saved as you change it.
export function SettingsForm({ settings, onChange, onReset, onOpen }) {
  const set = (p) => onChange(normalize({ ...settings, ...p }));
  return <div className="matlas" style={{ height: "auto", overflow: "visible" }} data-testid="settings-form"><style>{CSS}</style><div className="matlas-setup" style={{ padding: 0, overflow: "visible" }}><div>
    {SECTIONS.map((S) => <div key={S.id}><h2>{S.title}</h2>{S.blurb ? <p>{S.blurb}</p> : null}{S.body(settings, set)}</div>)}
    <div className="matlas-nav">
      <Button variant="outline" size="sm" data-testid="settings-reset" onClick={onReset}>Reset and run setup again</Button>
      <span className="grow" />
      <Button size="sm" data-testid="settings-open" onClick={onOpen}>Open Memory Atlas</Button>
    </div>
  </div></div></div>;
}
export { DEFAULTS };
