# Building the Firefox add-on from source

[Français](../fr/BUILD.md) · **English**

These steps create an exact copy of the files in the submitted package
(`render-picker-extension-firefox-<version>.zip`).

## Requirements

| Item | Version | Install |
| --- | --- | --- |
| Operating system | Linux, macOS or Windows (tested on Linux x86_64) | — |
| Node.js | 20 or later (tested with 26.13.1) | https://nodejs.org/en/download (or `nvm install 26`) |
| npm | 10 or later, ships with Node.js (tested with 12.2.3) | included with Node.js |

No other program is needed. All build tools (esbuild, TypeScript types, React) are
installed by npm at the exact versions locked in `package-lock.json`.

## Steps

Run these commands from the root of the source archive (the folder that contains
`package.json`):

1. Install the locked dependencies:

   ```bash
   npm ci
   ```

2. Build the extension:

   ```bash
   npm run ext:build
   ```

3. The Firefox add-on is in `extension/dist-firefox/`. Source maps (`*.map`) are
   not part of the submitted package.

4. Optional: create the same zip as the submitted one:

   ```bash
   npm run ext:zip:firefox
   ```

   Output: `extension/render-picker-extension-firefox-<version>.zip`.

## What the build script does

`extension/build.mjs` (run by `npm run ext:build`):

1. Bundles 4 entry points from `extension/src/entries/` with esbuild (IIFE, minified):
   `content.js`, `main-world.js`, `options.js`, `background.js`. They import the
   shared code in `src/core/` and `src/ui/` (TypeScript and TSX, written by hand).
2. Writes `manifest.json` from `extension/manifest.json`, with the version taken from
   `package.json`, and `options.html`.
3. Copies the icons from `extension/icons/`.
4. Copies the result to `extension/dist-firefox/` and writes the Firefox manifest
   (`background.scripts`, `options_ui`, `browser_specific_settings.gecko`).

All source files in `src/` and `extension/src/` are written by hand. Only esbuild
generates the bundled output.
