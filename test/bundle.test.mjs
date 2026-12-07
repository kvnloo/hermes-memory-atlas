// Guards the shipped bundle (desktop/plugin.js), not the source. The desktop loader resolves only three imports,
// and the catalog rules forbid remote code, workers and network calls from a plugin page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const ALLOWED = new Set(["@hermes/plugin-sdk", "react", "react/jsx-runtime"]);
const src = readFileSync(new URL("../desktop/plugin.js", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
// quoted strings are data (font data URLs, classifier word lists), not code
const code = src.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');

test("desktop bundle imports only what the plugin loader provides", () => {
  const imports = [...src.matchAll(/^import\s[^;]*?from\s+"([^"]+)"/gm)].map((m) => m[1]);
  assert.ok(imports.length, "found the imports");
  assert.deepEqual(imports.filter((i) => !ALLOWED.has(i)), []);
  assert.ok(!/__require\(|__commonJS\(|node_modules\/react/.test(src), "no bundled CommonJS (react-dom etc.)");
});

test("no dynamic code, script tags, workers or network calls in the bundle", () => {
  const banned = {
    "eval(": /\beval\s*\(/, "new Function": /\bnew\s+Function\b/, "dynamic import(": /\bimport\s*\(/,
    "Worker(": /\bWorker\s*\(/, "serviceWorker": /serviceWorker/, "fetch(": /\bfetch\s*\(/,
    "XMLHttpRequest": /XMLHttpRequest/, "WebSocket": /\bWebSocket\b/, "EventSource": /\bEventSource\b/,
    "sendBeacon": /sendBeacon/, "importScripts": /importScripts/, "window.hermesDesktop": /hermesDesktop/,
  };
  for (const [name, re] of Object.entries(banned)) assert.ok(!re.test(code), `bundle must not contain ${name}`);
  assert.ok(!/createElement\(\s*["']script["']\s*\)/.test(src), "no script tags");
  assert.deepEqual([...new Set(src.match(/https?:\/\/[a-z0-9.-]+/gi) ?? [])].filter((u) => !/^http:\/\/www\.w3\.org$/.test(u)), [], "no remote URLs");
});

test("the engine is a pinned dependency, never a copy", () => {
  assert.match(pkg.dependencies["atlas-engine"], /^github:kvnloo\/radial-atlas#[0-9a-f]{40}$/);
  assert.ok(!readdirSync(new URL("..", import.meta.url)).includes("vendor"));
});

test("the bundle is the build of this version", () => {
  assert.ok(src.startsWith(`// Memory Atlas ${pkg.version} `));
  for (const f of ["../plugin.yaml", "../dashboard/manifest.json"]) assert.ok(readFileSync(new URL(f, import.meta.url), "utf8").includes(pkg.version), f);
});
