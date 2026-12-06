# Index des tests

> Vitest + jsdom. Un fichier de test par module de `src/` (voir `.claude/rules/tests.md` et `.claude/rules/test-structure.md`).
> **Arborescence miroir de `src/`**. Un `index.md` **par dossier** décrit ses tests ; celui-ci couvre la racine + renvoie aux sous-dossiers.
> Mettre l'`index.md` du dossier concerné à jour à **chaque** ajout, suppression ou changement de portée d'un fichier de test.

## Racine — entrées + modules racine du core

| Fichier            | Module testé                                        | Couvre                                                                                      |
| ------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `client.test.ts`   | `src/client.ts`                                     | `initRenderPicker` : montage, no-op en production, cleanup des listeners/patchs ; `source:"prestashop"` (annotation immédiate via marqueurs Smarty) ; `projectRoot` repli sur `<meta name=render-picker-root>`. |
| `next.test.ts`     | `src/next.ts`                                        | `withRenderPicker` + handlers `GET`/`POST` (écriture `render-picker.config.json`, dev only) + `POST { open }` (ouvre l'IDE : chemin absolu + ligne/col, 400 éditeur/source invalide, 403 hors projet, 404 inexistant, 500 IDE introuvable, no-op prod). |
| `computed-html.test.ts` | `src/core/computed-html.ts`                    | `serializeWithComputedStyles` : structure préservée, nettoyage iframe, fallback sans getComputedStyle, exclusion des variables `--*`, commentaire CSS par balise (classes propres sous la balise), bloc « Classes globales » (classes partagées en bas), bloc « Variables CSS » (résolution des `var(--x)`), `<style>` des états (`:hover` + `!important`, `var()` résolus, absent si aucun état), casse SVG préservée (`linearGradient`/`clipPath`). |
| `route.test.ts`    | `src/core/route.ts`                                 | `resolveRoute` : location.pathname + search sans prop, prop `pathname` sans query complétée par `search`, pas de doublon si `?` déjà présent, search vide, repli `/`. |
| `movable.test.ts`  | `src/core/movable.ts`                               | `clampOffset` (dans la fenêtre, bornes droite/bas/gauche/haut avec marge, surface plus grande que l'écran) ; `isOverHome` (recouvrement, tolérance, ratio indépendant de la taille, loin / sans surface) ; `exceedsThreshold` (sous / au-delà du seuil) ; `parseOffset` (valide + JSON cassé, mauvais types, non fini) ; `loadOffset`/`saveOffset`/`clearOffset` (clé par surface, décalage nul efface, localStorage qui throw) ; `prefersReducedMotion`. |
| `wheel.test.ts`    | `src/core/wheel.ts`                                 | `wheelPixels` (px, lignes, pages) ; `initWheelScroll` : la liste défile à la molette, la page ne reçoit pas l'événement, pas de `preventDefault` sans débordement, dispose retire le listener. |
| `settings.test.ts` | `src/core/settings.ts`                              | `loadSettings` / `saveSettings` : défauts, localStorage, priorité fichier racine (env), bindings search/inspect (modificateur + touche + double-tap, normalisation legacy string), éditeur `commands.editor` (défaut vscode, delta, valeur inconnue → vscode) ; `modifierMatches("off", …)` toujours faux. |
| `react.test.tsx`   | `src/react.tsx` · `src/ui/*` · `src/core/format.ts` | `formatResult` / `formatResults` (pures) + `RenderPickerButton` (rendu, poignées de déplacement bouton du haut / barre du bas / recherche, hints, sélection, menu : deux dropdowns search/inspect, search global Ctrl + F F non armé, bloc de recherche unique avec flèches dans la ligne de saisie, dropdown « Éditeur » 10 IDE persisté) + `Tooltip` (portal, affichage/masquage au survol) + `HtmlTree` (survol page → révèle au plus près ; clic page → ligne centrée ; sélection fige l'arbre ; clic dans le panneau garde la sélection ; désélection → reprend) + `formatHtml` (fragment de tableau `<tr>` gardé) + `DevPanel` (corps : scrollbars fines et sombres ; prompt console seulement avec `onConsoleRun` ; bouton « Vider » seulement dans l'onglet Console) + `ContextMenu` (items label/icône, onClick ligne, tooltip ⓘ au survol, clic ⓘ n'appelle pas la copie, suit l'élément ancre au scroll/resize) + `SitePlan` (pages CMS et pages avec modules en liens triés A à Z, chemin cliquable en nouvel onglet, vue Arbre des pages par URL, pages sans module masquées, Échap ferme, index indisponible → message).  |

## Sous-dossiers (miroir de `src/core/`)

| Dossier                 | Correspond à                         | Index                             |
| ----------------------- | ------------------------------------ | --------------------------------- |
| `inspector/`            | `src/core/inspector/`                | [`inspector/index.md`](inspector/index.md) |
| `inspector/surfaces/`   | `src/core/inspector/surfaces/`       | [`inspector/surfaces/index.md`](inspector/surfaces/index.md) |
| `source/`               | `src/core/source/`                   | [`source/index.md`](source/index.md) |
| `dev/`                  | `src/core/dev/`                      | [`dev/index.md`](dev/index.md)    |
| `devpanel/`             | `src/core/devpanel/`                 | [`devpanel/index.md`](devpanel/index.md) |
| `search/`               | `src/core/search/`                   | [`search/index.md`](search/index.md) |
| `server/`               | `src/server/` (Node, route dev)      | [`server/index.md`](server/index.md) |
| `ui/`                   | `src/ui/` (hooks et widgets React)   | [`ui/index.md`](ui/index.md)      |
