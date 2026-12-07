# render-picker extension: privacy policy

[Français](../fr/PRIVACY.md) · **English**

Last updated: 2026-12-06

render-picker is a developer tool. It helps you inspect pages of a web app that runs on your own machine.

## What the extension reads

- The DOM of the current page (elements, classes, attributes, HTML), to show the overlay and build the copied text.
- The page's console messages and network requests, captured inside the page to fill the inspection panel.
- The page's own JavaScript chunks and source maps, requested from the same local dev server, to find the React component and source file of an element.

It runs automatically on `localhost` and `127.0.0.1` only. On any other tab, it runs only when you click its toolbar icon.

## What the extension stores

- Your settings (keyboard commands) in the browser's extension sync storage. Chrome or Firefox may sync them across your own browsers if sync is on.
- Some UI state (panel position and size) in the page's `localStorage`.

## What leaves your machine

Nothing. The extension makes no request to any server of its own or of a third party. Text you copy goes to your system clipboard only.

- No analytics, no tracking, no telemetry.
- No account, no personal data collected.
- No data sold, shared or transferred to anyone.
- No remote code: all code ships inside the extension package.

## Contact

Questions or issues: https://github.com/antone-io/render-picker/issues
