<p align="center">
  <img src="https://raw.githubusercontent.com/antone-io/render-picker/master/.github/logo.svg" alt="render-picker" width="96" height="96">
</p>

# Render Picker

Give your AI agent the exact context of a UI element, in one click.

<p align="center">
  <img src=".github/demo.webp" alt="render-picker demo" width="720">
</p>

## Why

You ask your AI agent: *"make the title of the second card bigger"*.
The agent does not see your screen. It searches the code, guesses the file, and often edits the wrong component.

With render-picker, you click the title in your app. You get the page, the element and the **source file and line**.
You paste that into your prompt. The agent goes straight to the right place.

## When to use it

- **Prompt an AI agent** (Claude Code, Cursor, Copilot…): add the context block to your request.
- **Report a bug**: paste the exact element and file into the ticket.
- **Find your way in a new codebase**: click a part of the UI to see which component renders it, then `Alt`+click to open it.
- **Copy a UI**: right click → *Copier le rendu* gives HTML with its styles, ready to paste elsewhere.

## What you get

```
[renderPicker]
Page: /dashboard
XPath: /html/body/main/section
CSS: main > section
Text: Revenue this month
Source: src/components/dashboard-card.tsx:42
React: DashboardCard
```

Each line helps the agent: `Page` says where, `Text` says which element, `Source` and `React` say which file to edit.

- Works with **Next.js + React 19** (dev mode) and **PrestaShop / Smarty** (`.tpl`).
- **Alt+click** opens the source in your editor (VS Code, Cursor, WebStorm and 7 more).
- Dev only: nothing runs in production. No runtime dependency.
- Also exists as a [Chrome and Firefox extension](https://github.com/antone-io/render-picker/blob/master/extension/docs/en/README.md), with no install in the project.

## Install

```bash
npm install @antone-io/render-picker
```

## Set up (Next.js App Router)

1. **Wrap** your config in `next.config.mjs`:

   ```js
   import { withRenderPicker } from "@antone-io/render-picker/next";

   export default withRenderPicker({
     // your config
   });
   ```

2. **Start** the client in `src/instrumentation-client.ts`:

   ```ts
   import { initRenderPicker } from "@antone-io/render-picker/client";

   initRenderPicker();
   ```

3. **Add** the button once, in your root layout:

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

4. Optional: **save** your settings in a file you can commit. Add this route:

   ```ts
   // app/api/render-picker/route.ts
   export { GET, POST } from "@antone-io/render-picker/next";
   ```

## Use

| Gesture | Result |
|---|---|
| `Shift` `Shift` or the aim icon | Turns the picker on |
| Click | Copies the element |
| `Shift`+click, then `Enter` | Copies several elements |
| Right click | Copies the HTML, the render, the classes, the text or the XPath. Can also hide the element |
| `Ctrl`+`F` `F` | Searches elements in the page |
| `Ctrl`+`I` | Opens the inspection panel (HTML, Console, Network) |
| `Alt`+click (picker off) | Opens the source in your editor |
| `Ctrl`+click (picker on) | Opens the place where the component is used |
| `Esc` | Cancels |
| Drag the six dots | Moves the button, the bar or the search box |

You can change every shortcut in the settings menu (gear icon).

<details>
<summary>Search in detail</summary>

- Type a tag (`div`), a class (`.card`), a CSS selector or a React component name (`Button`).
- Partial text autocompletes: `div.car` finds classes that start with `car`.
- `↑` `↓` move between suggestions. `Enter` goes to the next element, `Shift+Enter` to the previous one.
- Click an element in the page: its classes become the query. `Ctrl+Z` brings back the previous query.
- The `⋯` button of a row (or a right click) opens a copy menu: context, text, selector, HTML, render, classes, XPath, open in editor.
- `Esc` closes the menu first, then the search.

</details>

<details>
<summary>"Copier le rendu": copy an element with its styles</summary>

The right-click item **Copier le rendu** copies HTML that looks the same without the page's CSS:

- Each tag gets its computed styles inline.
- A comment lists the CSS of its classes. Shared classes and CSS variables go at the end.
- `:hover`, `:focus` and other states go in a `<style>` block, so the copy still reacts.

```html
<p class="text-lg font-medium text-white" style="color: rgb(255, 255, 255); font-size: 18px; font-weight: 500">
  <!-- .text-lg { font-size: var(--text-lg) } -->
  Collaboration en temps réel
</p>

<style>
  .btn:hover { background-color: #1e293b !important }
</style>
```

</details>

## Editor

Pick your editor in the settings menu (**Éditeur**). Default: VS Code.

- With the dev route (step 4), the `next dev` server opens the editor itself. No system setup.
- Without the route, the browser uses the editor's URL scheme (`vscode://`, `webstorm://`…).

Supported: `vscode`, `vscode-insiders`, `cursor`, `windsurf`, `vscodium`, `zed`, `webstorm`, `phpstorm`, `idea`, `pycharm`.

## Settings file

With the dev route, your settings go to `render-picker.config.json` at the project root. Without it, they stay in `localStorage`. Edits to the file apply when the window gets the focus again.

<details>
<summary>Example</summary>

```json
{
  "commands": {
    "arm": "shift shift",
    "copy": { "modifier": "none", "trigger": "click" },
    "copyHtml": { "modifier": "none", "trigger": "rightclick" },
    "multi": { "modifier": "shift", "trigger": "click" },
    "confirm": "enter",
    "cancel": "escape",
    "inspect": { "modifier": "ctrl", "key": "i", "double": false },
    "search": { "modifier": "ctrl", "key": "f", "double": true },
    "source": { "modifier": "alt", "trigger": "click" },
    "usage": { "modifier": "ctrl", "trigger": "click" },
    "editor": "vscode"
  },
  "panel": { "width": 420, "height": 320 }
}
```

</details>

## PrestaShop / Smarty

A ready dev module is in [`integrations/prestashop/renderpicker/`](https://github.com/antone-io/render-picker/tree/master/integrations/prestashop/renderpicker). Nothing to build.

1. **Copy** the `renderpicker/` folder into `<your-shop>/modules/`.
2. **Install** it: back office → *Modules* → "render-picker" → *Install*.
3. **Turn on** dev mode: `_PS_MODE_DEV_ = true;` in `config/defines.inc.php`, then clear the cache.

Open a front-office page and pick an element. `Ctrl+click` opens its `.tpl` at the right line.
On PrestaShop pages, the settings menu also shows **"Rectangles modules PrestaShop"**: one box per module, with its name and render time.

Docker or remote server: tell the browser where the project is on your machine, then reload.

```js
localStorage.renderPickerRoot = "C:/Users/you/path/to/public_html"
```

More: [module README](https://github.com/antone-io/render-picker/blob/master/integrations/prestashop/renderpicker/README.md).

## API

<details>
<summary><code>initRenderPicker(options?)</code> → <code>dispose</code></summary>

| Option | Type | Default | Use |
|---|---|---|---|
| `enabled` | `boolean` | `NODE_ENV !== "production"` | Turns everything on or off |
| `projectRoot` | `string` | `NEXT_PUBLIC_PROJECT_ROOT`, then `<meta name="render-picker-root">` | Project root for editor links |
| `source` | `"react" \| "prestashop"` | `"react"` | Where the source comes from |
| `clickToSource` | `boolean` | `true` | Alt/Ctrl+click opens the editor |
| `annotate` | `boolean \| { delayMs }` | `true`, `2000` ms | Delay before the DOM annotation |
| `hushConsole` | `boolean \| RegExp[]` | `true` | Hides dev noise in the console |

The returned function removes every listener and patch.

</details>

<details>
<summary><code>&lt;RenderPickerButton&gt;</code></summary>

| Prop | Use |
|---|---|
| `pathname` | Route to copy (the query string is added) |
| `color` | Button color |
| `hotkey` | Shortcut to turn the picker on (default `"shift shift"`) |
| `uiRoot` | Where to mount the UI (for example `window.parent.document.body` in an iframe) |
| `multi` | Multi-selection (default `true`) |
| `onPick`, `onPickMany` | Your own handler: gets the results and the formatted text |

`formatResult`, `formatResults` and `useRenderPicker` are also exported from `@antone-io/render-picker/react`.

</details>

<details>
<summary><code>withRenderPicker(nextConfig)</code></summary>

Adds `NEXT_PUBLIC_PROJECT_ROOT` (and `NEXT_PUBLIC_RENDER_PICKER_CONFIG` if `render-picker.config.json` exists) outside production. Accepts an object or a function.

</details>

<details>
<summary>Low-level exports (<code>@antone-io/render-picker/client</code>)</summary>

`enrichResult`, `findPickedElement`, `annotate`, `annotateTree`, `componentInfo`,
`initComponentAnnotator`, `initClickToSource`, `buildVscodeUri`, `buildEditorUri`, `EDITORS`, `hushConsoleNoise`,
`resolvePosition`, `normalizeSourcePath`, `loadSettings`, `saveSettings`.

</details>

## Limits

- The source `file:line` needs a Next.js dev build (Turbopack or Webpack). React 19 hides it, so render-picker reads it from the dev source maps.
- Nothing reaches production: `withRenderPicker` and `initRenderPicker` do nothing when `NODE_ENV === "production"`.

## License

MIT
