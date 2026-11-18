import { createRoot } from "react-dom/client";
import { createElement as h } from "react";
import plugin from "../src/plugin.js";
// Fake host: collect registrations, render the route; ctx.rest reads graph.json / node files.
const regs = [];
plugin.register({ registerMany: (xs) => regs.push(...xs), rest: async (p) => {
  if (p !== "/graph") { const d = (globalThis.__nodes ??= await (await fetch("./nodes.json")).json())[new URLSearchParams(p.split("?")[1]).get("id")]; if (!d) throw new Error("404"); return d; }
  const r = await fetch("./graph.json"); if (!r.ok) throw new Error(r.status); return r.json(); } });
// a light host app behind the popup, so the test sees the popup keep its own dark default
document.body.style.cssText = "margin:0;background:#fafaf8;color:#1c1c1c;font:13px system-ui";
globalThis.__regs = regs.map((r) => ({ id: r.id, area: r.area, data: r.data && { path: r.data.path, label: r.data.label } }));
globalThis.__palette = () => regs.find((r) => r.area === "palette").data.run();
createRoot(document.getElementById("app")).render(h("div", { style: { display: "flex", justifyContent: "flex-end", padding: 8, borderBottom: "1px solid #ddd" } }, regs.find((r) => r.area === "titleBar.right").render()));
