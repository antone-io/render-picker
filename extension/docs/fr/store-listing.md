# Fiche Chrome Web Store

**Français** · [English](../en/store-listing.md)

> Textes à coller dans le tableau de bord développeur. Le contenu du store est en anglais.
> Paquet à envoyer : `npm run ext:zip` → `extension/render-picker-extension-<version>.zip`.

## Nom

```
render-picker
```

## Résumé court (manifest `description`, 132 caractères max)

```
Pick any element on a local dev page to copy its route, XPath, CSS selector, React component, source file:line or raw HTML.
```

## Description détaillée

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

## Catégorie proposée

`Developer Tools`

## Langue

`English`

## Single purpose

```
Inspect elements of a web page under development and copy a precise reference to them (route, XPath, CSS selector, React component and source location, HTML) for debugging and for coding tools.
```

## Justification des permissions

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

### Host permission `http://localhost/*` et `https://localhost/*`

```
The picker is a tool for local development. It runs automatically on apps served from localhost (HTTP or HTTPS dev servers) to read the page DOM and show the overlay. No data leaves the machine.
```

### Host permission `http://127.0.0.1/*` et `https://127.0.0.1/*`

```
Same purpose as localhost: many dev servers are served on 127.0.0.1, over HTTP or HTTPS. The extension reads the page DOM locally to show the overlay. No data leaves the machine.
```

### Code distant

Réponse : **No, I am not using remote code.**

```
All JavaScript is bundled in the package. The extension does not load or evaluate any external script.
```

## Questionnaire « Data usage »

Types de données collectées : **ne rien cocher**. L'extension lit le contenu de la page, mais en local : rien n'est transmis hors de la machine.

| Type de donnée | Coché | Pourquoi |
| --- | --- | --- |
| Personally identifiable information | Non | Aucune donnée personnelle lue ni envoyée |
| Health information | Non | Aucune |
| Financial and payment information | Non | Aucune |
| Authentication information | Non | Aucune |
| Personal communications | Non | Aucune |
| Location | Non | Aucune |
| Web history | Non | Pas d'historique lu |
| User activity | Non | Clics traités en local, jamais enregistrés ni envoyés |
| Website content | Non | Lu en local pour l'inspection, jamais transmis |

Certifications à cocher (les trois) :

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

## URL de la politique de confidentialité

```
https://github.com/antone-io/render-picker/blob/master/extension/docs/en/PRIVACY.md
```

## Visuels à fournir

| Visuel | Format | Obligatoire |
| --- | --- | --- |
| Icône | 128×128 PNG | Oui (déjà dans le paquet : `icons/128.png`) |
| Captures d'écran | 1280×800 ou 640×400, PNG ou JPEG, 1 à 5 | Oui, au moins 1 |
| Image promo (petite) | 440×280 PNG ou JPEG | Oui |
| Image promo (marquee) | 1400×560 | Non |

Idées de captures (sur une app Next.js de démo en local) :

1. **Survol** : overlay et tooltip des classes sur une carte de la page.
2. **Clic** : texte copié (route, XPath, CSS, composant, `fichier:ligne`) collé dans un éditeur ou un agent IA.
3. **Menu contextuel** : clic droit, options de copie du HTML.
4. **Panneau d'inspection** (Ctrl+I) : arbre HTML, onglet Network avec une requête dépliée.
5. **Recherche** (Ctrl+F F) : résultats surlignés dans la page.

Image promo : logo, nom « render-picker » et une accroche courte, par exemple « Click an element. Get its source. ».

Captures prêtes (1280×800) dans [`extension/screenshots/`](../../screenshots/) :

| Fichier | Contenu |
| --- | --- |
| `1-hover.png` | Survol : overlay (padding, gap, margin) et tooltip des classes sur le hero |

> Logo : `extension/icons/icon.svg` (source), PNG 16, 32, 48 et 128 à côté.
