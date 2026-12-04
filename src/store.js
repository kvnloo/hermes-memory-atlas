// The plugin's one piece of shared state: the stored onboarding choices and whether setup is open.
// Everything is kept through ctx.storage (the app's per-plugin store); nothing leaves the machine.
import { useSyncExternalStore } from "react";
import { normalize } from "./settings.js";

let ctx = null, snap = { settings: normalize(null), setup: false };
const subs = new Set();
const emit = (next) => { snap = { ...snap, ...next }; subs.forEach((f) => f()); };
const read = (k, d) => { try { const v = ctx?.storage?.get(k, d); return v === undefined ? d : v; } catch { return d; } };
const write = (k, v) => { try { ctx?.storage?.set(k, v); } catch { /* storage is best effort */ } };

export function init(c) { ctx = c; snap = { settings: normalize(read("settings", null)), setup: false }; subs.forEach((f) => f()); }
export const getSettings = () => snap.settings;
export function saveSettings(next) { const settings = normalize(next); write("settings", settings); emit({ settings }); }
export function resetSettings() { try { ctx?.storage?.remove("settings"); } catch { /* same */ } emit({ settings: normalize(null) }); }
export const openSetup = () => emit({ setup: true });
export const closeSetup = () => emit({ setup: false });
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => snap, () => snap);

export const recall = (k, d) => read(k, d);
export const remember = (k, v) => write(k, v);
// The plugin's own backend (dashboard/plugin_api.py, mounted at /api/plugins/memory-atlas): the only thing fetched.
// onProgress(bytes so far, total or 0) is called only where the host can stream a response (ctx.restStream: the
// browser harness and the static demo); the desktop app's ctx.rest returns the parsed payload in one piece.
export const rest = (path, onProgress) => (ctx?.restStream && onProgress ? ctx.restStream(path, onProgress) : ctx?.rest ? ctx.rest(path) : Promise.reject(new Error("no host")));
