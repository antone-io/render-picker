# Tests — `search/` ↔ `src/core/search/`

> Recherche d'éléments par tag / classe / sélecteur CSS (finder), clic page vers requête.

| Fichier                    | Module testé                          | Couvre                                                                                     |
| -------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------ |
| `element-search.test.ts`   | `src/core/search/element-search.ts`   | `toSelector` (tag/classe/CSS/invalides, multi-classes `p-4 space-y-4` → `.a.b`), `searchElements` (multi-classes ET, exclusion UI hôte, cap, ordre), `searchCounter` (vide, `0`, `3/12`), `wrapIndex` (cyclage négatif, total nul) et `classQueryOf` (toutes les classes échappées Tailwind, sélecteur valide, tag sans classe, SVG). |
| `highlight.test.ts`        | `src/core/search/highlight.ts`        | Couche highlight (rects de survol), style actif, filtre, pooling au refetch, rects jamais interactifs sans tooltip propre, couche sous l'overlay (`HIGHLIGHT_Z`), `covers` (rect visible, filtre, clear), clear/destroy + rAF. |
| `page-click.test.ts`       | `src/core/search/page-click.ts`       | `initSearchPageClick` : clic gauche page = callback + geste avalé (action native, clic-hors), clic suivant libre ; cible = hit-test (élément le plus profond), UI sous le pointeur = rien ; hors surbrillance : clic droit, modificateur, UI = rien ; sur surbrillance : clic droit = menu de l'élément visé (clic-hors bloqué), Ctrl/Alt+clic = éditeur (usage / source) sinon remplit ; avalage borné (`SWALLOW_MS`) ; dispose (clic et clic droit). |
| `query-history.test.ts`     | `src/core/search/query-history.ts`    | Undo/redo des requêtes : push (no-op identique, tronque le redo), bornes, cap 100.           |
