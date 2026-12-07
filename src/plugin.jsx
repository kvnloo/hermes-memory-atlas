// Memory Atlas: the desktop half. Registers a page, its sidebar row, two palette commands and a settings page.
// Everything it reads comes from the plugin's own backend (ctx.rest -> /api/plugins/memory-atlas, loopback only).
import * as sdk from "@hermes/plugin-sdk";
import { init, useStore, saveSettings, resetSettings, openSetup } from "./store.js";
import { loadFonts, unloadFonts } from "./ui/css.js";
import { Page } from "./ui/Page.jsx";
import { SettingsForm } from "./ui/Setup.jsx";

const ROUTE = "/memory-atlas";
const go = () => sdk.host?.navigate?.(ROUTE);

function SettingsPage() {
  const { settings } = useStore();
  return <SettingsForm settings={settings} onChange={saveSettings} onReset={() => { resetSettings(); openSetup(); go(); }} onOpen={go} />;
}

export default {
  id: "memory-atlas",
  name: "Memory Atlas",
  version: __VERSION__,
  register(ctx) {
    init(ctx);
    loadFonts();
    ctx.onDispose?.(unloadFonts);
    for (const c of [
      { id: "page", area: sdk.ROUTES_AREA, data: { path: ROUTE }, render: () => <Page /> },
      { id: "nav", area: sdk.SIDEBAR_NAV_AREA, data: { path: ROUTE, label: "Memory Atlas", codicon: "compass" } },
      { id: "open", area: sdk.PALETTE_AREA, data: { id: "memory-atlas.open", label: "Open Memory Atlas", keywords: ["memory", "atlas", "skills", "sessions", "tools", "traces", "map"], run: go } },
      { id: "customize", area: sdk.PALETTE_AREA, data: { id: "memory-atlas.customize", label: "Memory Atlas: Customize", keywords: ["memory", "atlas", "setup", "onboarding", "settings"], run: () => { openSetup(); go(); } } },
    ]) ctx.register(c);
    const page = { id: "settings", title: "Memory Atlas", icon: "compass", render: () => <SettingsPage /> };
    if (ctx.registerSettingsPage) ctx.registerSettingsPage(page);
    else if (typeof sdk.SETTINGS_PLUGINS_AREA === "string") ctx.register({ area: sdk.SETTINGS_PLUGINS_AREA, id: page.id, title: page.title, render: page.render, data: { icon: page.icon } });
  },
};
