import { createRoot } from "react-dom/client";
import { createElement as h } from "react";
import plugin from "../src/plugin.js";
// Fake host: collect registrations, render the route; ctx.rest reads graph.json / node files.
const regs = [];
plugin.register({ registerMany: (xs) => regs.push(...xs), rest: async (p) => {
  if (p !== "/graph") { const d = (globalThis.__nodes ??= await (await fetch("./nodes.json")).json())[new URLSearchParams(p.split("?")[1]).get("id")]; if (!d) throw new Error("404"); return d; }
  const r = await fetch("./graph.json"); if (!r.ok) throw new Error(r.status); return r.json(); } });
document.body.style.background = globalThis.__THEME__ === "light" ? "#fafaf8" : "#101114";
document.body.style.color = globalThis.__THEME__ === "light" ? "#1c1c1c" : "#e8e6e1";
globalThis.__regs = regs.map((r) => ({ id: r.id, area: r.area, data: r.data && { path: r.data.path, label: r.data.label } }));
createRoot(document.getElementById("app")).render(regs.find((r) => r.area === "routes").render());
