import * as esbuild from "esbuild";
import {
  cpSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const out = resolve(root, "dist");
/** Copie pour Firefox : mêmes scripts, manifest adapté (voir `firefoxManifest`). */
const outFirefox = resolve(root, "dist-firefox");
const watch = process.argv.includes("--watch");

rmSync(out, { recursive: true, force: true });
rmSync(outFirefox, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const common = {
  bundle: true,
  format: "iife",
  target: ["chrome110", "firefox140"],
  jsx: "automatic",
  logLevel: "info",
  minify: !watch,
  sourcemap: true,
  define: {
    "process.env.NODE_ENV": watch ? '"development"' : '"production"',
  },
};

const entries = [
  "content.tsx",
  "main-world.ts",
  "options.tsx",
  "background.ts",
];

// Page options minimale (charge options.js).
const OPTIONS_HTML = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>render-picker — options</title><link rel="icon" type="image/svg+xml" href="icons/icon.svg"><link rel="icon" type="image/png" href="icons/32.png"></head><body><div id="root"></div><script src="options.js"></script></body></html>`;

/**
 * Manifest Firefox (MV3) dérivé du manifest Chrome :
 * - `background.scripts` : Firefox n'a pas de service worker d'extension ;
 * - `options_ui` : forme attendue par Firefox pour la page d'options ;
 * - `browser_specific_settings.gecko` : id stable (exigé pour `storage.sync` et AMO),
 *   version min 140 (déclaration `data_collection_permissions`), aucune donnée collectée.
 */
function firefoxManifest(chrome) {
  const { background, options_page, ...rest } = chrome;
  return {
    ...rest,
    background: { scripts: [background.service_worker] },
    options_ui: { page: options_page, open_in_tab: true },
    browser_specific_settings: {
      gecko: {
        id: "render-picker@antone-io",
        // 140 : première version qui lit `data_collection_permissions` (142 sur Android).
        strict_min_version: "140.0",
        data_collection_permissions: { required: ["none"] },
      },
      gecko_android: { strict_min_version: "142.0" },
    },
  };
}

function writeFirefox() {
  cpSync(out, outFirefox, { recursive: true });
  const chrome = chromeManifest();
  writeFileSync(
    resolve(outFirefox, "manifest.json"),
    `${JSON.stringify(firefoxManifest(chrome), null, 2)}\n`,
  );
}

/**
 * Manifest source avec la version de `package.json` : une seule version à monter
 * (`npm version`), l'extension suit le paquet npm.
 */
function chromeManifest() {
  const manifest = JSON.parse(readFileSync(resolve(root, "manifest.json"), "utf8"));
  const pkg = JSON.parse(readFileSync(resolve(root, "../package.json"), "utf8"));
  return { ...manifest, version: pkg.version };
}

function writeAssets() {
  writeFileSync(resolve(out, "manifest.json"), `${JSON.stringify(chromeManifest(), null, 2)}\n`);
  writeFileSync(resolve(out, "options.html"), OPTIONS_HTML);
  // Logo : `icons/*.png` rendus depuis `icons/icon.svg` (même dessin que `.github/logo.svg`).
  cpSync(resolve(root, "icons"), resolve(out, "icons"), { recursive: true });
}

const ctxs = await Promise.all(
  entries.map((e) =>
    esbuild.context({
      ...common,
      entryPoints: [resolve(root, "src/entries", e)],
      outfile: resolve(out, `${e.replace(/\.tsx?$/, "")}.js`),
    }),
  ),
);

writeAssets();

if (watch) {
  await Promise.all(ctxs.map((c) => c.watch()));
  console.log("render-picker extension: watching…");
} else {
  await Promise.all(
    ctxs.map(async (c) => {
      await c.rebuild();
      await c.dispose();
    }),
  );
  writeFirefox();
  console.log(`render-picker extension built → ${out} (Chrome), ${outFirefox} (Firefox)`);
}
