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
