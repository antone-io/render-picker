render-picker est un sélecteur d'éléments pour les développeurs web. Survolez un élément d'une page web, cliquez dessus et obtenez une référence prête à coller : route de la page (avec la query string), XPath, sélecteur CSS, nom du composant React et fichier:ligne source.

Fait pour travailler avec des agents IA de code et pour les rapports de bug : un clic donne l'emplacement exact d'un élément. Plus besoin de fouiller dans les DevTools.

Sélection
- Survol : un overlay glisse d'élément en élément, avec padding, gap et margin visibles, et une infobulle avec les classes CSS de l'élément.
- Clic : copie route, XPath, sélecteur CSS, composant React et fichier:ligne source.
- Maj+clic : sélectionne plusieurs éléments, puis Entrée les copie tous.
- Clic droit : copie le HTML, un rendu autonome (styles inline, se colle partout), les classes, le texte ou le XPath, ou masque l'élément.

Recherche (Ctrl+F F)
- Trouve des éléments par tag, classe ou sélecteur CSS, même quand le picker est désactivé.
- Les flèches parcourent les suggestions, Entrée va au résultat suivant.
- Un clic sur un élément de la page cherche ses classes.
- Le menu ⋯ de chaque résultat copie son contexte, son texte, son sélecteur, son HTML, son rendu, ses classes ou son XPath.

Panneau d'inspection (Ctrl+I)
- Arbre HTML live qui révèle l'élément survolé.
- Onglets Console et Network, avec des requêtes dépliables (headers, payload, response, initiator).

Confort
- Chaque contrôle flottant se déplace où vous voulez. Les positions sont mémorisées.
- Maj Maj ou l'icône de la barre d'outils active ou désactive le picker.
- Toutes les commandes sont modifiables. Les réglages se synchronisent avec votre compte Firefox.

La détection du composant React et de la source marche sur les builds de dev Next.js avec source maps. Sur les autres pages, vous avez quand même la route, le XPath, le sélecteur CSS et le HTML.

Confidentialité : tout reste sur votre machine. Pas d'analytics, pas de suivi, pas de serveur distant, aucune donnée collectée.

Open source (MIT) : https://github.com/antone-io/render-picker
