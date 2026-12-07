# Extension render-picker : politique de confidentialité

**Français** · [English](../en/PRIVACY.md)

Dernière mise à jour : 2026-12-06

render-picker est un outil de développeur. Il aide à inspecter les pages d'une app web qui tourne sur votre propre machine.

## Ce que l'extension lit

- Le DOM de la page en cours (éléments, classes, attributs, HTML), pour afficher l'overlay et construire le texte copié.
- Les messages console et les requêtes réseau de la page, capturés dans la page pour remplir le panneau d'inspection.
- Les chunks JavaScript et les source maps de la page, demandés au même serveur de dev local, pour trouver le composant React et le fichier source d'un élément.

Elle tourne automatiquement sur `localhost` et `127.0.0.1` seulement. Sur un autre onglet, elle tourne seulement quand vous cliquez sur son icône dans la barre d'outils.

## Ce que l'extension enregistre

- Vos réglages (commandes clavier) dans le stockage sync des extensions du navigateur. Chrome ou Firefox peut les synchroniser entre vos navigateurs si la synchro est active.
- Un peu d'état d'interface (position et taille du panneau) dans le `localStorage` de la page.

## Ce qui sort de votre machine

Rien. L'extension ne fait aucune requête vers un serveur à elle ou à un tiers. Le texte copié va seulement dans votre presse-papiers.

- Pas d'analytics, pas de suivi, pas de télémétrie.
- Pas de compte, aucune donnée personnelle collectée.
- Aucune donnée vendue, partagée ou transférée.
- Pas de code distant : tout le code est dans le paquet de l'extension.

## Contact

Questions ou problèmes : https://github.com/antone-io/render-picker/issues
