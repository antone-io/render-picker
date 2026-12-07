# render-picker — extension Chrome et Firefox

**Français** · [English](../en/README.md)

<img src="../../icons/icon.svg" alt="render-picker" width="64" height="64">

Cliquez sur un élément d'une page web. L'extension copie sa référence : route, XPath, sélecteur CSS, composant React et `fichier:ligne`.
Collez-la dans un agent IA ou un ticket de bug.

![Survol d'un élément](../../screenshots/1-hover.png)

## Installer

1. **Lancez** `npm run ext:build`.
2. **Ouvrez** `chrome://extensions` et activez le **Mode développeur**.
3. **Cliquez** sur **Charger l'extension non empaquetée**, puis choisissez `extension/dist/`.

Firefox (140 ou plus) : ouvrez `about:debugging#/runtime/this-firefox`, puis chargez `extension/dist-firefox/manifest.json`.

## Utiliser

| Geste | Action |
| --- | --- |
| `Maj Maj` ou icône de la barre d'outils | Active ou désactive le picker |
| Survol | Montre l'élément et ses classes CSS |
| Clic | Copie la référence de l'élément |
| Maj + clic, puis Entrée | Copie plusieurs éléments |
| Clic droit | Copie le HTML, le rendu, les classes, le texte ou le XPath |
| `Ctrl + F F` | Cherche des éléments dans la page |
| `Ctrl + I` | Ouvre le panneau d'inspection (HTML, Console, Network) |

Les commandes se modifient dans la page d'options de l'extension.

## Bon à savoir

- L'extension marche seule sur `localhost` et `127.0.0.1`. Ailleurs, cliquez sur son icône.
- Le composant React et le fichier source demandent un build de dev Next.js avec source maps.
- Si la page utilise déjà le paquet npm, l'extension reste inactive.
- Rien ne sort de votre machine : [politique de confidentialité](PRIVACY.md).

## Pour les mainteneurs

- Build depuis les sources : [`BUILD.md`](BUILD.md).
- Publication Chrome (`npm run ext:zip`) : [`store-listing.md`](store-listing.md).
- Publication Firefox (`npm run ext:zip:firefox`) : [`store-listing-firefox.md`](store-listing-firefox.md).
