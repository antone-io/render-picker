# Construire le module Firefox depuis les sources

**Français** · [English](../en/BUILD.md)

Ces étapes créent une copie exacte des fichiers du paquet envoyé
(`render-picker-extension-firefox-<version>.zip`).

## Prérequis

| Élément | Version | Installation |
| --- | --- | --- |
| Système | Linux, macOS ou Windows (testé sur Linux x86_64) | — |
| Node.js | 20 ou plus (testé avec 26.13.1) | https://nodejs.org/en/download (ou `nvm install 26`) |
| npm | 10 ou plus, fourni avec Node.js (testé avec 12.2.3) | inclus avec Node.js |

Aucun autre programme n'est nécessaire. npm installe tous les outils de build (esbuild, types
TypeScript, React) aux versions exactes fixées dans `package-lock.json`.

## Étapes

Lancer ces commandes à la racine de l'archive des sources (le dossier qui contient
`package.json`) :

1. **Installer** les dépendances fixées :

   ```bash
   npm ci
   ```

2. **Construire** l'extension :

   ```bash
   npm run ext:build
   ```

3. Le module Firefox est dans `extension/dist-firefox/`. Les source maps (`*.map`) ne font
   pas partie du paquet envoyé.

4. Optionnel : **créer** le même zip que celui envoyé :

   ```bash
   npm run ext:zip:firefox
   ```

   Sortie : `extension/render-picker-extension-firefox-<version>.zip`.

## Ce que fait le script de build

`extension/build.mjs` (lancé par `npm run ext:build`) :

1. Bundle 4 points d'entrée de `extension/src/entries/` avec esbuild (IIFE, minifié) :
   `content.js`, `main-world.js`, `options.js`, `background.js`. Ils importent le code
   partagé de `src/core/` et `src/ui/` (TypeScript et TSX, écrits à la main).
2. Écrit `manifest.json` depuis `extension/manifest.json`, avec la version de
   `package.json`, et `options.html`.
3. Copie les icônes de `extension/icons/`.
4. Copie le résultat dans `extension/dist-firefox/` et écrit le manifest Firefox
   (`background.scripts`, `options_ui`, `browser_specific_settings.gecko`).

Tous les fichiers source de `src/` et `extension/src/` sont écrits à la main. Seul esbuild
génère la sortie bundlée.
