// Minimal @hermes/plugin-sdk stand-in so the page renders outside the desktop app (preview + browser test).
import { createElement as h } from "react";
import { QueryClient, useQuery as rq } from "./mini-query.js";
export const ROUTES_AREA = "routes", SIDEBAR_NAV_AREA = "sidebar.nav", PALETTE_AREA = "palette";
export const host = { navigate: () => {} };
export const useTheme = () => ({ resolvedMode: globalThis.__THEME__ ?? "dark" });
export const useQuery = rq;
export const GlyphSpinner = () => h("div", null, "…");
export const EmptyState = ({ title, description }) => h("div", { "data-testid": "empty" }, h("b", null, title), h("p", null, description));
export const Button = ({ children, size, variant, ...p }) => h("button", p, children);
