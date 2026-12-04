// Browser harness: runs the real plugin entry against the SDK stand-in and the plugin's real backend
// (scripts/serve.py serves this page and mounts dashboard/plugin_api.py at /api/plugins/memory-atlas).
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import plugin from "../src/plugin.jsx";
import { host, setMode } from "./sdk-stub.jsx";
import { staticRest, readJson } from "./static-shim.js";

const SLOW = Math.min(5000, Math.max(0, Number(new URLSearchParams(location.search).get("slow")) || 0));

// Static demo: no backend. ?static=1 or a build with --static answers every request from data/*.json.
const STATIC = (typeof __STATIC__ !== "undefined" && __STATIC__) || new URLSearchParams(location.search).get("static") === "1";
// A visitor has no setup to run: open on the shipped data, every window, nothing polled.
const DEMO_SETTINGS = { version: 1, onboarded: true, window: "all", refresh: "0" };

const reg = { routes: [], nav: [], palette: [], settings: [] };
const KEY = "memory-atlas:";
const ctx = {
  storage: {
    get: (k, d) => { try { const v = localStorage.getItem(KEY + k); return v == null ? (STATIC && k === "settings" ? DEMO_SETTINGS : d) : JSON.parse(v); } catch { return d; } },
    set: (k, v) => localStorage.setItem(KEY + k, JSON.stringify(v)),
    remove: (k) => localStorage.removeItem(KEY + k),
  },
  rest: (path) => ctx.restStream(path, null),
  // the same request, read in pieces: onProgress(bytes so far, total or 0). ?slow=<ms> delays each request, to see the loading bar.
  restStream: async (path, onProgress) => {
    if (SLOW) await new Promise((f) => setTimeout(f, SLOW));
    return STATIC ? staticRest(path, onProgress) : readJson(await fetch("/api/plugins/memory-atlas" + path), onProgress);
  },
  register: (c) => { (c.area === "routes" ? reg.routes : c.area === "sidebar.nav" ? reg.nav : c.area === "palette" ? reg.palette : reg.settings).push(c); },
  registerMany: (list) => list.forEach(ctx.register),
  registerSettingsPage: (p) => reg.settings.push(p),
  onDispose: () => {},
};
plugin.register(ctx);

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const f = () => setHash(location.hash); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const settings = hash.startsWith("#/settings");
  return <div className="app">
    <nav className="app-nav">
      {reg.nav.map((n) => <button key={n.id} data-testid="nav" onClick={() => host.navigate(n.data.path)}>{n.data.label}</button>)}
      <button data-testid="nav-settings" onClick={() => host.navigate("/settings")}>Settings</button>
      {reg.palette.map((c) => <button key={c.id} data-testid={`cmd-${c.id}`} onClick={c.data.run}>{c.data.label}</button>)}
      <button data-testid="theme" onClick={() => setMode(document.documentElement.dataset.theme === "dark" ? "light" : "dark")}>Theme</button>
    </nav>
    <main className="app-main">{settings ? <div className="app-settings">{reg.settings[0]?.render()}</div> : reg.routes[0]?.render()}</main>
  </div>;
}
if (!location.hash) location.hash = "#/memory-atlas";
createRoot(document.getElementById("root")).render(<App />);
