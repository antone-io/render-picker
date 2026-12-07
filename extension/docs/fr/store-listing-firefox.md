# Fiche Firefox Add-ons (addons.mozilla.org)

**Français** · [English](../en/store-listing-firefox.md)

> Textes à coller dans le Developer Hub de Mozilla. Le contenu de la fiche est en anglais.
> Paquet à envoyer : `npm run ext:zip:firefox` → `extension/render-picker-extension-firefox-<version>.zip`.
> Fiche Chrome : [`store-listing.md`](store-listing.md).

## Étapes de l'envoi

| Étape | Choix |
| --- | --- |
| How to Distribute this Version | **On this site** (fiche publique, mises à jour automatiques, gratuit) |
| Compatible applications | **Firefox** seulement (pas Firefox for Android : outil de bureau) |
| Source code | **Yes** : scripts bundlés et minifiés, envoyer une archive du repo |

## Name

```
render-picker
```

## Summary (250 caractères max)

```
Pick any element on a web page and copy a ready-to-paste reference: route, XPath, CSS selector, React component and source file:line. Built for AI coding agents and bug reports.
```

## Description

```
render-picker is an element picker for web developers. Hover any element of a web page, click it, and get a ready-to-paste reference: page route (with query string), XPath, CSS selector, React component name and source file:line.

Built for working with AI coding agents and for bug reports: one click gives the exact location of an element. No more digging through DevTools.

Picking
- Hover: an overlay glides from element to element, with padding, gap and margin shown, and a tooltip with the element's CSS classes.
- Click: copies route, XPath, CSS selector, React component and source file:line.
- Shift+click: select several elements, then press Enter to copy them all.
- Right click: copy the HTML, a self-contained render (inline styles, pastes anywhere), the classes, the text or the XPath, or hide the element.

Search (Ctrl+F F)
- Find elements by tag, class or CSS selector, even when the picker is off.
- Arrow keys move through suggestions, Enter jumps to the next match.
- Click an element in the page to search for its classes.
- The ⋯ menu on each result copies its context, text, selector, HTML, render, classes or XPath.

Inspection panel (Ctrl+I)
- Live HTML tree that reveals the hovered element.
- Console and Network tabs, with expandable requests (headers, payload, response, initiator).

Comfort
- Every floating control can be dragged anywhere. Positions are remembered.
- Shift Shift or the toolbar icon turns the picker on or off.
- All commands can be remapped. Settings sync with your Firefox account.

React component and source detection works on Next.js dev builds with source maps. On other pages you still get route, XPath, CSS selector and HTML.

Privacy: everything stays on your machine. No analytics, no tracking, no remote server, no data collected.

Open source (MIT): https://github.com/antone-io/render-picker
```

## Autres champs

| Champ | Valeur |
| --- | --- |
| Categories | `Web Development` |
| Tags | `developer tools`, `inspector`, `css`, `react`, `debugging` |
| Support website | `https://github.com/antone-io/render-picker/issues` |
| Support email | facultatif (adresse perso seulement) |
| License | `MIT License` |
| Homepage | `https://github.com/antone-io/render-picker` |

## Version notes (exemple pour 0.3.3)

```
First Firefox release.
- Element picker: route, XPath, CSS selector, React component and source file:line.
- Single-block search with keyboard navigation and a ⋯ menu per result.
- Draggable controls and inspection panel (HTML tree, console, network).
```

## Notes to Reviewer

```
The 5 innerHTML warnings are not user-facing injection:
- 4 come from the bundled React DOM runtime (dangerouslySetInnerHTML handling).
- 1 comes from formatHtml (src/core/format.ts): it parses an element's outerHTML
  inside an inert <template> element to pretty-print it for the clipboard.
  Nothing is rendered or executed.
No eval, no remote code. No account needed: open any web page and click the toolbar icon.

Build from source: see extension/docs/en/BUILD.md in the source archive.
  1. npm ci
  2. npm run ext:build
Requirements: Node.js 20+ and npm 10+ (tested on Linux with Node 26.13.1, npm 12.2.3).
Output: extension/dist-firefox/ (same files as the uploaded package, without *.map).
```

## Privacy policy

> AMO demande le texte lui-même (cocher « This add-on has a privacy policy »). Coller le contenu
> de [`PRIVACY.md`](../en/PRIVACY.md) sans le titre.
