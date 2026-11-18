// Minimal @hermes/plugin-sdk stand-in so the plugin renders outside the desktop app (preview + browser test).
import { createElement as h } from "react";
import { useQuery as rq } from "./mini-query.js";
export const TITLEBAR_AREAS = { left: "titleBar.left", center: "titleBar.center", right: "titleBar.right" }, PALETTE_AREA = "palette";
export const useQuery = rq;
export const GlyphSpinner = () => h("div", null, "…");
export const EmptyState = ({ title, description }) => h("div", { "data-testid": "empty" }, h("b", null, title), h("p", null, description));
export const Button = ({ children, size, variant, ...p }) => h("button", p, children);
export const Codicon = ({ name }) => h("span", null, "✦");

// Dialog stand-ins with the host's behaviour that the plugin relies on: portal, scrim, Esc and outside click close.
import { createPortal } from "react-dom";
import { useEffect } from "react";
export const Dialog = ({ open, onOpenChange, children }) => {
  useEffect(() => { if (!open) return; const k = (e) => e.key === "Escape" && onOpenChange(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open]);
  return open ? createPortal(h("div", { "data-testid": "scrim", onPointerDown: (e) => e.target === e.currentTarget && onOpenChange(false),
    style: { position: "fixed", inset: 0, zIndex: 50, display: "grid", placeItems: "center", background: "rgba(0,0,0,.22)" } }, children), document.body) : null;
};
// Same structure as the host's (components/ui/dialog.tsx): a flex-column shell with max-h-[85vh] and a body box
// (grid, min-h-0, overflow-y-auto, p-4) around the children, so a child that assumes height:100% collapses here too.
// ...and the host's 200ms zoom-in-95 open animation, which scales getBoundingClientRect while it runs.
if (typeof document !== "undefined" && !document.getElementById("stub-anim")) document.head.append(Object.assign(document.createElement("style"),
  { id: "stub-anim", textContent: "@keyframes stubzoom{from{transform:scale(.95);opacity:0}to{transform:none;opacity:1}}" }));
export const DialogContent = ({ children, style, showCloseButton, bodyClassName, ...p }) =>
  h("div", { role: "dialog", "aria-label": "Memory Atlas", ...p, style: { display: "flex", flexDirection: "column", maxHeight: "85vh", borderRadius: 12, border: "1px solid", animation: "stubzoom 200ms", ...style } },
    h("div", { style: { display: "grid", minHeight: 0, overflowY: "auto", padding: bodyClassName?.includes("p-0") ? 0 : 16 } }, children));
export const DialogTitle = ({ children, ...p }) => h("h2", p, children);
