# render-picker — extension Chrome et Firefox (MV3)

<img src="icons/icon.svg" alt="render-picker" width="64" height="64">

Version extension du picker : marche sur n'importe quelle app **Next.js lancée en dev local**,
sans l'installer dans le projet. Réutilise le moteur maison de `../src`.

## Fonctions

- Survol → overlay + tooltip (**classes CSS** de l'élément) ; clic → copie **route + XPath + CSS + composant React + `fichier:ligne`**.
- Clic droit → **menu contextuel** (le même que le paquet npm) : copier le HTML, le rendu (HTML autoportant), les classes, le texte ou le XPath ; masquer l'élément.
- Maj+clic → sélection multiple, Entrée valide.
- Barre de paramètres : commandes remappables (persistées via `chrome.storage.sync`).
- `Maj Maj` ou l'**icône de la barre d'outils** arme/désarme le picker.
- Pas d'ouverture VS Code dans l'extension (feature réservée au package npm).
- Pas de prompt dans l'onglet Console : l'extension n'utilise pas `eval` (interdit par les stores).
- Outils PrestaShop absents : le module PrestaShop charge le paquet npm, et l'extension se
  désactive alors d'elle-même (voir « Désactivation auto »).
- **Ctrl + F F** → recherche d'éléments (tag, classe, sélecteur), même picker désarmé.
  - Clic sur un élément de la page : ses classes deviennent la requête (`.card.b`).
  - Bouton **⋯** d'une ligne (ou clic droit) : menu de copie (contexte, texte, sélecteur, HTML, rendu, classes, XPath).
  - Échap ferme d'abord le menu, puis la recherche.
- **Ctrl + i** (sur l'élément survolé) → **panneau d'inspection** flottant (déplaçable/redimensionnable),
  ouvert sur l'onglet **HTML** (arbre DOM live, élément révélé). Onglets Console / Network capturés
  en MAIN world, streamés au content via `postMessage`. Chaque requête Network est **dépliable**
  (headers / payload / response / initiator ; corps texte capé ~10k).
- **Surfaces déplaçables** : bouton du haut, barre du bas et recherche se glissent par leur poignée
  (6 points). Un encart pointillé montre la place d'origine : lâcher dessus remet la surface à sa
  place. Le panneau se glisse librement par son en-tête (sans encart ni retour à l'origine). Position mémorisée (`localStorage` de la page), gardée dans la fenêtre.

## Installation (dev, non empaquetée)

```bash
npm run ext:build          # → extension/dist/
# ou en watch : npm run ext:watch
```

1. `chrome://extensions` → activer **Mode développeur**.
2. **Charger l'extension non empaquetée** → sélectionner `extension/dist/`.
3. (Optionnel) **page d'options** → régler les commandes par défaut.

Firefox (140 ou plus) :

1. `about:debugging#/runtime/this-firefox` → **Charger un module complémentaire temporaire**.
2. Choisir `extension/dist-firefox/manifest.json`.

## Publication (Chrome Web Store)

```bash
npm run ext:zip            # build + extension/render-picker-extension-<version>.zip
```

- Le ZIP contient `extension/dist/` sans les `.map`, `manifest.json` à la racine.
- Version : celle de `package.json`, recopiée dans le manifest au build (rien à monter à la main).
- Textes du store, justification des permissions, questionnaire « data usage », visuels : [`store-listing.md`](store-listing.md).
- Politique de confidentialité : [`PRIVACY.md`](PRIVACY.md).

## Publication (Firefox, addons.mozilla.org)

```bash
npm run ext:zip:firefox    # build + extension/render-picker-extension-firefox-<version>.zip
```

- Même code que Chrome. Seul le manifest change (généré par `build.mjs` dans `dist-firefox/`) :
  `background.scripts`, `options_ui`, id `render-picker@antone-io`, aucune donnée collectée.
- Firefox 140 minimum (142 sur Android).
- Les scripts sont bundlés et minifiés : AMO demande les **sources** (archive du repo) et la
  commande de build (`npm ci && npm run ext:build`).
- Textes de la fiche, notes pour les relecteurs : [`store-listing-firefox.md`](store-listing-firefox.md).
- Instructions de build pour les relecteurs (en anglais) : [`BUILD.md`](BUILD.md).
- `npx web-ext lint --source-dir extension/dist-firefox` : 0 erreur. Les avertissements
  `innerHTML` viennent de React et du formatage HTML (parsing inerte dans un `<template>`).

## Structure des sources

```
src/
  entries/          points d'entrée des bundles (1 fichier = 1 sortie, câblage mince)
    content.tsx     orchestration : inject MAIN world, storage, montage UI, messaging
    main-world.ts   annotation fibers (injecté en MAIN world)
    options.tsx     monte <OptionsPage/>
    background.ts   service worker (Chrome) / script d'arrière-plan (Firefox) : icône → toggle
  ui/
    root.tsx        ExtensionRoot (bouton + barre + inspecteur via useRenderPicker)
    options-page.tsx OptionsPage (commandes par défaut)
  storage.ts        adapteur chrome.storage (snapshot sync des commandes)
icons/              logo : icon.svg (source) + PNG 16, 32, 48, 128 copiés dans dist/
```

## Architecture

- **MAIN world** (`main-world.js`, injecté dans la page) : lit les fibers React (`_debugStack`) +
  sourcemaps des chunks → pose `data-component` / `data-source` / `data-owner-source`.
- **Content script** (`content.js`, monde isolé) : monte l'UI (shadow root), pilote l'inspecteur,
  lit les **attributs DOM** posés par le MAIN world (partagés entre les mondes), gère clipboard et
  `chrome.storage`.
- **Background** (`background.js`) : clic sur l'icône → message `toggle` au content script (injecte
  le content script à la demande si absent).

## Désactivation auto

Si l'app utilise déjà le **package npm** `@antone-io/render-picker` (il pose `data-render-picker`
sur `<html>`), l'extension **reste inactive** — pas de double picker. Si le package s'initialise
après le chargement, l'extension se démonte dès l'apparition du marqueur.

## Limites

- **Composant React + source** : seulement sur un **build dev Next avec sourcemaps**
  (`/_next/static/chunks/*._.js`). Sur du prod minifié → picker générique (route/xpath/css/html).
- `matches` limité à `localhost` / `127.0.0.1` (modifiable dans `manifest.json`).
- La CSP de certains sites peut bloquer le script injecté (localhost dev → OK).
