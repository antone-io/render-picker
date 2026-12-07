# render-picker — Chrome and Firefox extension

[Français](../fr/README.md) · **English**

<img src="../../icons/icon.svg" alt="render-picker" width="64" height="64">

Click an element on a web page. The extension copies its reference: route, XPath, CSS selector, React component and `file:line`.
Paste it into an AI agent or a bug report.

![Hovering an element](../../screenshots/1-hover.png)

## Install

1. **Run** `npm run ext:build`.
2. **Open** `chrome://extensions` and turn on **Developer mode**.
3. **Click** **Load unpacked**, then select `extension/dist/`.

Firefox (140 or later): open `about:debugging#/runtime/this-firefox`, then load `extension/dist-firefox/manifest.json`.

## Use

| Gesture | Action |
| --- | --- |
| `Shift Shift` or the toolbar icon | Turns the picker on or off |
| Hover | Shows the element and its CSS classes |
| Click | Copies the element reference |
| Shift + click, then Enter | Copies several elements |
| Right click | Copies the HTML, the render, the classes, the text or the XPath |
| `Ctrl + F F` | Searches elements in the page |
| `Ctrl + I` | Opens the inspection panel (HTML, Console, Network) |

You can change the commands on the extension options page.

## Good to know

- The extension runs by itself on `localhost` and `127.0.0.1`. On other sites, click its icon.
- The React component and source file need a Next.js dev build with source maps.
- If the page already uses the npm package, the extension stays off.
- Nothing leaves your machine: [privacy policy](PRIVACY.md).

## For maintainers

- Build from source: [`BUILD.md`](BUILD.md).
- Chrome publishing (`npm run ext:zip`): [`store-listing.md`](store-listing.md).
- Firefox publishing (`npm run ext:zip:firefox`): [`store-listing-firefox.md`](store-listing-firefox.md).
