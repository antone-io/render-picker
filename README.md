<p align="center">
  <img src="https://raw.githubusercontent.com/antone-io/render-picker/master/.github/logo.svg" alt="render-picker" width="96" height="96">
</p>

# render-picker

Dev-only toolkit for **Next.js + React 19** — and **PrestaShop / Smarty (`.tpl`)**: click any element
and get a clipboard-ready snippet for your AI agent — route, XPath, CSS selector, React component (or
`.tpl` template) **and its source `file:line`** — plus **Alt+click to open the source in your editor**
(VS Code, Cursor, WebStorm… — 10 supported) (and **Ctrl+click to jump to the usage site** — where a
shared component is written, not its definition).

> **PrestaShop** pages resolve the source to the Smarty `.tpl:line` — see
> [PrestaShop / Smarty](#prestashop--smarty-tpl) below.

```
[renderPicker]
Page: /dashboard
XPath: /html/body/main/section
CSS: main > section
Text: Revenue this month
Source: src/components/dashboard-card.tsx:42
React: DashboardCard
```

`Text:` (below `CSS:`) is the element's text content (whitespace collapsed, truncated), omitted when empty.

`React:` lists the nearest component chain (outer → inner), e.g. `List > ListItem > Button` — the
sub-components wrapping the picked element, same-file ones included. The hover tooltip shows the same chain.

The picking engine is fully self-contained (no runtime dependency): hit-test, overlay, hover
tooltip, multi-selection, XPath/CSS generation and the arming hotkey all live in `src/core/`.
React 19 removed `_debugSource`, so the source `file:line` can't be read from the picked element
alone. `render-picker` annotates the DOM with `data-component` / `data-source`, resolved at runtime
from React's `_debugStack` through the dev chunks' sourcemaps (plain and index maps, Turbopack
included), and merges that into the pick output.

## Install

```bash
npm install @antone-io/render-picker
```

## Setup (Next.js App Router)

**1. `next.config.mjs`** — exposes the absolute project root to the client, dev only:

```js
import { withRenderPicker } from "@antone-io/render-picker/next";

export default withRenderPicker({
  // your config
});
```

**2. `src/instrumentation-client.ts`** — DOM annotation, Ctrl+click → your editor, console hush:

```ts
import { initRenderPicker } from "@antone-io/render-picker/client";

initRenderPicker();
```

**3. Picker button** — mount once in your root layout:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { RenderPickerButton } from "@antone-io/render-picker/react";

export function DevRenderPicker() {
  const pathname = usePathname();
  if (process.env.NODE_ENV === "production") return null;
  return <RenderPickerButton pathname={pathname} project="my-app" />;
}
```

## Usage

| Gesture | Effect |
|---|---|
| Double-tap `Shift` or click the aim icon | Arm the picker |
| Click | Copy one element and close |
| `Shift`+click, then `Enter` | Copy several elements at once |
| Right-click | Context menu: copy the HTML, the rendering, the classes, the XPath, or hide the element (`display:none`, live only, not persisted — survives the host app's React re-renders, unlike removing the DOM node) |
| `Ctrl`+`F` `F` | Search elements (works even when the picker is off) |
| `Ctrl`+`I` | Open the inspection panel on the HTML tab, at the hovered element |
| `Esc` | Cancel |
| `Alt`+click (picker off) | Open the element's source in your editor (see **Editor** below) |
| `Ctrl`+click (picker **armed**) | Jump to the usage site |
| Drag a grip (six dots) | Move a floating surface: the aim button, the bottom bar, the search box. A dashed outline shows the original spot: drop the surface on it to send it back. The inspection panel moves freely by its header (no dashed outline, no snap back). Each position is saved in `localStorage` (`renderPicker.pos.<id>`) and kept inside the window |

### Right-click menu — "Copier le rendu" (self-contained HTML)

Right-click a picked element (on the page or in the HTML tree) → **Copier le rendu** copies a
**self-contained** HTML snippet: every node carries its **computed styles inline** (filtered to
values ≠ the UA default, inherited props deduplicated against the parent, CSS custom props `--*`
excluded). Below each tag, a comment maps its **own** classes to their CSS; classes shared by
several tags move to a **global** block, and the `var(--x)` they reference are **resolved** at the
bottom. Element **states** (`:hover`, `:focus`, `:active`…) are emitted in a trailing `<style>`
block with their `var()` resolved and `!important` added (to beat the inline `style=`), so the
pasted snippet **reproduces interactions**. Paste it anywhere and it renders — and reacts — almost
identically, without the page's CSS.

```html
<p class="text-lg font-medium text-white" style="color: rgb(255, 255, 255); font-size: 18px; font-weight: 500; line-height: 28px; margin: 0px">
  <!-- .text-lg { font-size: var(--text-lg); line-height: var(--text-lg--line-height) } -->
  Collaboration en temps réel
</p>

<!-- Classes globales (utilisées sur plusieurs balises)
  .font-medium { font-weight: var(--font-weight-medium) }
  .text-white { color: var(--color-white) }
-->

<!-- Variables CSS
  --text-lg: 1.125rem
  --font-weight-medium: 500
  --color-white: #fff
-->

<style>
  .btn:hover { background-color: #1e293b !important }
  .btn:focus-visible { outline: 2px solid #3b82f6 !important }
</style>
```

## API

### `initRenderPicker(options?) => dispose`

| Option | Type | Default | |
|---|---|---|---|
| `enabled` | `boolean` | `NODE_ENV !== "production"` | Master switch |
| `projectRoot` | `string` | `process.env.NEXT_PUBLIC_PROJECT_ROOT`, then `<meta name="render-picker-root">` | Absolute root used to build the editor URI (`vscode://file/…`, `webstorm://open?file=…`) |
| `source` | `"react" \| "prestashop"` | `"react"` | `"prestashop"` resolves `data-source` from Smarty `rp@file:line` comments instead of React fibers |
| `clickToSource` | `boolean` | `true` | Alt/Ctrl+click → your editor |
| `annotate` | `boolean \| { delayMs }` | `true`, `2000` ms | Annotation starts after hydration to avoid attribute mismatches (ignored for `source: "prestashop"`) |
| `hushConsole` | `boolean \| RegExp[]` | `true` | Drops "Download the React DevTools", `[HMR] connected`, `[Fast Refresh]` logs |

Returns a function that removes every listener, observer and console patch.

### `<RenderPickerButton>`

Props: `pathname` (copied route; the page query string `location.search` is appended when it has no `?`, the hash is dropped), `color`, `hotkey` (default `"shift shift"` — double-tap Shift), `multi`
(default `true`), `onPick`, `onPickMany`. Custom `onPick` / `onPickMany` receive the
already-enriched results and the formatted text. The copied text and the button tooltip use the
`[renderPicker]` prefix; `formatResult` / `formatResults` (and the `useRenderPicker` hook) are
exported from `@antone-io/render-picker/react` to build the same text or wire your own trigger.

### `withRenderPicker(nextConfig)`

Adds `env.NEXT_PUBLIC_PROJECT_ROOT = process.cwd()` outside production. Accepts a config object or
function. If a `render-picker.config.json` exists at the project root, it is also injected as
`NEXT_PUBLIC_RENDER_PICKER_CONFIG` (dev only).

### Settings — remappable commands

Layout overlays (padding / gap / margin) are **always on** when hovering while armed — no toggle.

The settings dropdown (gear) holds a **Commands** accordion to remap every shortcut: the arm hotkey
(default double `Shift`), the mouse gestures — **Copy** (default click), **Multi-select**
(default `Shift`+click), **Open source** (default `Alt`+click), **Open usage** (default
`Ctrl`+click), each a *modifier* + *click type* (click / right-click / double-click) — and the
keyboard keys **Confirm** (default `Enter`) and **Cancel** (default `Esc`), plus **Search**
(default `Ctrl` + double-tap `F`, global — works even when the picker is off) and **Inspector**
(default `Ctrl`+`I`). The right-click context menu (`copyHtml` gesture) is no longer listed in
the dropdown; it stays configurable in `render-picker.config.json`. Search opens an element finder: type a tag (`div`), a class (`.card`), a
CSS selector or a React component name (`Button`, only where the npm annotator runs); partial
typing autocompletes (`div.` lists the divs, `div.car` matches classes starting with `car`) and
`Ctrl+Z`/`Ctrl+Y` walk the query history. Search is one compact box: the input row holds the
counter (`3/12`, `0` when nothing matches) and the ‹ › arrows; below it, results group into
suggestions (selector + occurrence count), shown only when the query matches. `↑`/`↓` move
from one suggestion to the next (the list scrolls to keep it visible); the counter shows the
current element of the active suggestion (`1/2` = first of its 2 elements). The ‹ › arrows cycle
through those elements; `Enter` scrolls to the current one, and each further `Enter` goes to the
next one (`Shift+Enter`: previous). Only the active suggestion's occurrences are highlighted
(hovered row with the mouse, otherwise the keyboard selection), the current one net (live
rects, follows scroll/resize). The inspector's hover rect stays live while searching: it glides to
the deepest element under the pointer, through the search rects, with its tooltip (component,
metrics, dimensions). Every click targets that same element. Right-clicking a search rect opens
the context menu. While search is open, a plain left click on a page element (or on a search
rect) puts its classes in the query as a selector (`.card.b`, Tailwind tokens escaped; the tag
name when it has no class): the link or button does not fire, search stays open and `Ctrl+Z`
restores the previous query. A right click or a click with a modifier outside the search box
closes it; `Ctrl`/`Alt`+click on a rect still opens the editor. Clicking a suggestion row
scrolls the page to its element without touching the query; each further click goes to the
next element of that suggestion. Each row has a `⋯` button on the right (shown on the hovered
or active row, reachable with `Tab`); it opens an actions menu, and so does a right click on
the row (at the cursor). The menu targets the current element of that suggestion (its first
one if the row was not active), makes the row active and highlights the element without
scrolling: *Copy context* (same block as a pick: route, XPath, CSS, text, source, React
component), *Copy context of all (N)* (only when the suggestion has several elements, multi
selection format), *Copy text*, *Copy selector* (the suggestion selector, e.g. `div.card.b`),
*Copy HTML*, *Copy render*, *Copy classes*, *Copy XPath*, and *Open in editor* (only when the
element has a source and the npm click-to-source is active; not in the extension). Labels are in
French in the UI. A copy shows the toast, closes the menu and keeps search open. `Esc` closes
the menu first, a second `Esc` closes search. The
SettingsBar also hosts a magnifier icon next to the gear (npm package and browser extension, Chrome and Firefox).
`Esc` always disarms as a safety net (after closing an open context menu).

Choices are saved to `localStorage` by default. To persist them to a committable
**`render-picker.config.json`** at the project root, add a dev API route (one line) — changes then
write the file (GET reads it back). Settings are read **live**: UI remaps apply immediately, and
manual edits to `render-picker.config.json` are picked up on window focus — no `next dev` restart
needed (the dev route reads the file from disk).

```ts
// app/api/render-picker/route.ts
export { GET, POST } from "@antone-io/render-picker/next";
```

```json
// render-picker.config.json (written/read by the route)
{
  "commands": {
    "arm": "shift shift",
    "copy": { "modifier": "none", "trigger": "click" },
    "copyHtml": { "modifier": "none", "trigger": "rightclick" }, // opens the context menu
    "multi": { "modifier": "shift", "trigger": "click" },
    "confirm": "enter",
    "cancel": "escape",
    "inspect": { "modifier": "ctrl", "key": "i", "double": false },
    "search": { "modifier": "ctrl", "key": "f", "double": true },
    "source": { "modifier": "alt", "trigger": "click" },
    "usage": { "modifier": "ctrl", "trigger": "click" },
    "editor": "vscode" // vscode | vscode-insiders | cursor | windsurf | vscodium | zed | webstorm | phpstorm | idea | pycharm
  },
  "panel": { "width": 420, "height": 320 }
}
```

Without the route, changes stay in `localStorage` (no crash). The handlers are no-ops in production.

### Editor — where Alt/Ctrl+click opens the source

The settings dropdown has an **Éditeur** select (saved as `commands.editor`, default `vscode`).

**No system setup needed** (no URL scheme to register, no JetBrains Toolbox): with the dev route
installed (`app/api/render-picker/route.ts`, see above), Alt/Ctrl+click asks the `next dev` server
to launch the IDE itself — on Windows it reuses the executable of the IDE **already open**
(`Code.exe`, `webstorm64.exe`, `phpstorm64.exe`…), on macOS JetBrains IDEs go through
`open -na "<App>.app"`, elsewhere the IDE CLI on the `PATH` (`code`, `cursor`, `zed`, `webstorm`…).
No shell is involved and only files inside the project can be opened.

Without the route (or if the IDE isn't found), it falls back to the editor's URL scheme:

| `editor` | Editor | Fallback URI |
|---|---|---|
| `vscode` | VS Code | `vscode://file/<abs>:<line>` |
| `vscode-insiders` | VS Code Insiders | `vscode-insiders://file/…` |
| `cursor` | Cursor | `cursor://file/…` |
| `windsurf` | Windsurf | `windsurf://file/…` |
| `vscodium` | VSCodium | `vscodium://file/…` |
| `zed` | Zed | `zed://file/<abs>:<line>:<col>` |
| `webstorm` | WebStorm | `webstorm://open?file=<abs>&line=<line>` |
| `phpstorm` | PhpStorm | `phpstorm://open?file=…` |
| `idea` | IntelliJ IDEA | `idea://open?file=…` |
| `pycharm` | PyCharm | `pycharm://open?file=…` |

The fallback URI only works if the OS knows the scheme (VS Code / Cursor installers register it;
JetBrains needs Toolbox) — the route avoids that. An unknown value in `render-picker.config.json`
falls back to VS Code.

### Lower-level exports (`@antone-io/render-picker/client`)

`enrichResult`, `findPickedElement`, `annotate`, `annotateTree`, `componentInfo`,
`initComponentAnnotator`, `initClickToSource`, `buildVscodeUri`, `buildEditorUri`, `EDITORS`, `hushConsoleNoise`,
`resolvePosition`, `normalizeSourcePath`, `loadSettings`, `saveSettings`.

## PrestaShop / Smarty (`.tpl`)

A ready-to-use dev module ships in [`integrations/prestashop/renderpicker/`](integrations/prestashop/renderpicker/)
(bundled JS included — **nothing to build**). Install in 3 steps:

1. **Copy** the `renderpicker/` folder into your shop's `modules/`:
   ```
   integrations/prestashop/renderpicker/  →  <your-shop>/modules/renderpicker/
   ```
2. **Enable** it: back-office → *Modules* → search "render-picker" → *Install*.
3. **Turn on dev mode**: `_PS_MODE_DEV_ = true;` in `config/defines.inc.php`, then clear the cache
   (back-office → *Advanced Parameters → Performance → Clear cache*).

That's it — open any front-office page, arm the picker (double-tap **Shift**), pick an element, and
**Ctrl+click** opens its `.tpl` at the right line in your editor. The module auto-injects the script,
the project root and `RenderPicker.init()`; it is fully inert when `_PS_MODE_DEV_` is off.

On a PrestaShop page only (detected from the theme's `window.prestashop` object, the module's
`window.renderPickerAdminDir` or its `rp-module` / `rp@` markers), the settings menu also has a
**"Rectangles modules PrestaShop"** toggle: permanent rectangles over each
root module (name + render duration), right-click → **Modules** submenu to copy its name, relative/
absolute folder path, back-office config URL, or the whole page's module tree as Markdown. Details
(incl. the extra `PS_ADMIN_DIRNAME` env var for the config-URL link) in
[`integrations/prestashop/renderpicker/README.md`](integrations/prestashop/renderpicker/README.md#rectangles-permanents-modules-prestashop).

**Docker / remote server:** the server reports its own root (e.g. a container path
`/var/www/html`), which doesn't exist on the host where your editor runs. Set the host path once, in
the browser console, and reload:

```js
localStorage.renderPickerRoot = "C:/Users/you/path/to/public_html"
```

It overrides the server-reported root (the per-file paths are identical, only the root prefix differs).

<details>
<summary>How it works / rebuild the bundle</summary>

The module registers a Smarty prefilter that emits per-element markers (`<!-- rp@themes/.../x.tpl:42 -->`),
read client-side to set `data-source`. Ctrl+click opens `vscode://file/<root>/<relpath>:<line>` (no server
needed). To rebuild the bundled JS from source: `npm run build:standalone && npm run sync:prestashop`.
</details>

## Limitations

- Next.js dev builds only: source resolution reads the React `_debugStack` — **Turbopack** frames
  (`/_next/static/chunks/*._.js` + their sourcemaps) and **Webpack** dev frames
  (`webpack-internal:///…/src/….tsx:line`, source path read directly).
- Never ships the project path to production: both `withRenderPicker` and `initRenderPicker` are
  no-ops when `NODE_ENV === "production"`.

## License

MIT
