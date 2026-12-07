// Build the desktop bundle (desktop/plugin.js) and, with --preview, the browser harness (preview/dist).
//   node scripts/build.mjs            the committed bundle the desktop app loads
//   node scripts/build.mjs --preview  + a page that runs the same plugin code against an SDK stand-in
// The desktop loader resolves only @hermes/plugin-sdk, react and react/jsx-runtime: everything else (the
// atlas-engine renderer, fonts as data URLs) is bundled in.
import { build } from "esbuild";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const common = {
  bundle: true, format: "esm", target: "es2022", jsx: "automatic", logLevel: "warning", legalComments: "none",
  loader: { ".woff2": "dataurl", ".json": "json" }, define: { __VERSION__: JSON.stringify(pkg.version) },
};

await build({
  ...common, entryPoints: [join(root, "src/plugin.jsx")], outfile: join(root, "desktop/plugin.js"),
  external: ["@hermes/plugin-sdk", "react", "react/jsx-runtime"],
  banner: { js: `// Memory Atlas ${pkg.version} (GPL-3.0-only). Built from src/ by scripts/build.mjs; do not edit.\n// Bundles atlas-engine (github.com/kvnloo/radial-atlas, GPL-3.0-only) and four OFL fonts (assets/fonts/*-OFL.txt).` },
});

if (process.argv.includes("--preview")) {
  // --static: the GitHub Pages demo (answers from data/*.json, with the landing header); --out <dir> to build elsewhere
  const isStatic = process.argv.includes("--static"), oi = process.argv.indexOf("--out");
  const out = oi > 0 ? process.argv[oi + 1] : join(root, "preview/dist");
  mkdirSync(out, { recursive: true });
  await build({
    ...common, entryPoints: [join(root, "preview/main.jsx")], outfile: join(out, "main.js"),
    alias: { "@hermes/plugin-sdk": join(root, "preview/sdk-stub.jsx") }, define: { ...common.define, "process.env.NODE_ENV": '"production"', __STATIC__: String(isStatic) },
  });
  let html = readFileSync(join(root, "preview/index.html"), "utf8");
  if (isStatic) {
    const land = readFileSync(join(root, "preview/landing.html"), "utf8");
    html = html.replace("<title>Memory Atlas harness</title>", "<title>Memory Atlas, a Hermes Agent plugin</title>" + land.split("<!--body-->")[0]).replace('<div id="root"></div>', land.split("<!--body-->")[1] + '<div id="root"></div>');
  }
  writeFileSync(join(out, "index.html"), html);
  writeFileSync(join(out, "version.txt"), pkg.version + "\n");
}
