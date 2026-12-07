# Chrome Web Store listing

[Français](../fr/store-listing.md) · **English**

> Texts to paste in the developer dashboard. The store content is in English.
> Package to upload: `npm run ext:zip` → `extension/render-picker-extension-<version>.zip`.

## Name

```
render-picker
```

## Short summary (manifest `description`, 132 characters max)

```
Pick any element on a local dev page to copy its route, XPath, CSS selector, React component, source file:line or raw HTML.
```

## Detailed description

```
render-picker is an element picker for web developers. Hover any element of your local dev app, click it, and get a ready-to-paste reference: page route, XPath, CSS selector, React component name and source file:line.

Built for working with AI coding agents and bug reports: one click gives the exact location of an element, with no copy and paste from DevTools.

Features
- Hover: overlay and tooltip with the element's CSS classes.
- Click: copies route, XPath, CSS selector, React component and source file:line.
- Right click: copy the raw HTML, a self-contained render, the classes or the XPath.
- Shift+click: select several elements, Enter to confirm.
- Ctrl+F F: search elements by tag, class or selector.
- Ctrl+I: floating inspection panel with a live HTML tree, console and network tabs.
- Shift Shift or the toolbar icon: turn the picker on or off.
- Remappable commands, saved in Chrome settings.

React component and source file detection works on Next.js dev builds with source maps. On other pages, you still get route, XPath, CSS selector and HTML.

Runs automatically on localhost and 127.0.0.1. On other tabs, click the toolbar icon to use it on demand.

Privacy: everything stays on your machine. No analytics, no tracking, no remote server.

Open source (MIT): https://github.com/antone-io/render-picker
```

## Suggested category

`Developer Tools`

## Language

`English`

## Single purpose

```
Inspect elements of a web page under development and copy a precise reference to them (route, XPath, CSS selector, React component and source location, HTML) for debugging and for coding tools.
```

## Permission justifications

### `storage`

```
Saves the user's settings (remapped keyboard commands) with chrome.storage.sync, so they persist between sessions and are shared with the options page.
```

### `activeTab`

```
When the user clicks the toolbar icon on a tab outside localhost, activeTab grants temporary access to that tab only, so the picker can be turned on there on demand. No access is kept after that.
```

### `scripting`

```
Used with activeTab to inject the extension's own content script (content.js, shipped in the package) into the current tab when the user clicks the toolbar icon and the script is not already present.
```

### Host permission `http://localhost/*` and `https://localhost/*`

```
The picker is a tool for local development. It runs automatically on apps served from localhost (HTTP or HTTPS dev servers) to read the page DOM and show the overlay. No data leaves the machine.
```

### Host permission `http://127.0.0.1/*` and `https://127.0.0.1/*`

```
Same purpose as localhost: many dev servers are served on 127.0.0.1, over HTTP or HTTPS. The extension reads the page DOM locally to show the overlay. No data leaves the machine.
```

### Remote code

Answer: **No, I am not using remote code.**

```
All JavaScript is bundled in the package. The extension does not load or evaluate any external script.
```

## "Data usage" form

Collected data types: **check nothing**. The extension reads the page content, but locally: nothing leaves the machine.

| Data type | Checked | Why |
| --- | --- | --- |
| Personally identifiable information | No | No personal data read or sent |
| Health information | No | None |
| Financial and payment information | No | None |
| Authentication information | No | None |
| Personal communications | No | None |
| Location | No | None |
| Web history | No | No history read |
| User activity | No | Clicks handled locally, never saved or sent |
| Website content | No | Read locally for inspection, never sent |

Certifications to check (all three):

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

## Privacy policy URL

```
https://github.com/antone-io/render-picker/blob/master/extension/docs/en/PRIVACY.md
```

## Visuals to provide

| Visual | Format | Required |
| --- | --- | --- |
| Icon | 128×128 PNG | Yes (already in the package: `icons/128.png`) |
| Screenshots | 1280×800 or 640×400, PNG or JPEG, 1 to 5 | Yes, at least 1 |
| Small promo tile | 440×280 PNG or JPEG | Yes |
| Marquee promo tile | 1400×560 | No |

Screenshot ideas (on a local Next.js demo app):

1. **Hover**: overlay and class tooltip on a card of the page.
2. **Click**: copied text (route, XPath, CSS, component, `file:line`) pasted in an editor or an AI agent.
3. **Context menu**: right click, HTML copy options.
4. **Inspection panel** (Ctrl+I): HTML tree, Network tab with an expanded request.
5. **Search** (Ctrl+F F): results highlighted in the page.

Promo tile: logo, the name "render-picker" and a short tagline, for example "Click an element. Get its source.".

Ready screenshots (1280×800) in [`extension/screenshots/`](../../screenshots/) :

| File | Content |
| --- | --- |
| `1-hover.png` | Hover: overlay (padding, gap, margin) and class tooltip on the hero |

> Logo: `extension/icons/icon.svg` (source), PNG 16, 32, 48 and 128 next to it.
