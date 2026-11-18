// The desktop loader only resolves these three imports; anything else bundled or imported fails to load
// ("Dynamic require of react is not supported"). Guards the shipped bundle, not the source.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ALLOWED = new Set(["@hermes/plugin-sdk", "react", "react/jsx-runtime"]);
const src = readFileSync(new URL("../desktop/plugin.js", import.meta.url), "utf8");

test("desktop bundle imports only what the plugin loader provides", () => {
  const imports = [...src.matchAll(/^import\s[^;]*?from\s+"([^"]+)"/gm)].map((m) => m[1]);
  assert.ok(imports.length, "found the imports");
  assert.deepEqual(imports.filter((i) => !ALLOWED.has(i)), []);
  assert.ok(!/__require\(|node_modules\//.test(src), "no bundled CommonJS (react-dom etc.)");
});
