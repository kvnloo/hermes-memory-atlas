// A stand-in for @hermes/plugin-sdk, for the browser harness only (never shipped: the desktop bundle keeps the
// real SDK external). Just enough of the app's controls and host to run the plugin in a plain browser tab.
import { useSyncExternalStore } from "react";

export const ROUTES_AREA = "routes", SIDEBAR_NAV_AREA = "sidebar.nav", PALETTE_AREA = "palette", SETTINGS_PLUGINS_AREA = "settings.plugins";

export function Button({ variant = "default", size, className, ...p }) { return <button type="button" className={`stub-btn stub-${variant} ${className ?? ""}`} {...p} />; }
export function SegmentedControl({ options, value, onChange, disabled }) {
  return <div className="stub-seg" role="radiogroup">{options.map((o) => <button key={o.id} type="button" role="radio" disabled={disabled} aria-checked={o.id === value} data-id={o.id} onClick={() => onChange(o.id)}>{o.label}</button>)}</div>;
}
export function Switch({ checked, onCheckedChange, ...p }) { return <button type="button" role="switch" className="stub-switch" aria-checked={!!checked} onClick={() => onCheckedChange(!checked)} {...p}><i /></button>; }

const subs = new Set(); let mode = new URLSearchParams(location.search).get("theme") === "light" ? "light" : "dark";
export const setMode = (m) => { mode = m; document.documentElement.dataset.theme = m; subs.forEach((f) => f()); };
document.documentElement.dataset.theme = mode;
export const useTheme = () => ({ resolvedMode: useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => mode) });

export const host = {
  opened: [],
  navigate: (path) => { location.hash = "#" + path; },
  openSession: async (id) => { host.opened.push(id); document.documentElement.dataset.opened = id; },
};
