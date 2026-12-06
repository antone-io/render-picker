/**
 * Visualisation layout au survol (dropdown paramètres) : padding, gap, margin.
 * Couleurs calquées sur l'inspecteur d'éléments Chrome DevTools.
 */

/** Remplissage du padding au survol (vert #B8C480, solide). */
export const PADDING_FILL = "#B8C480";

/** Remplissage des gaps (couleur exacte Chrome DevTools : #7F20D2 @ 0.3). */
export const GAP_FILL = "rgba(127,32,210,0.3)";

/** Hachures diagonales des gaps (Chrome DevTools) : GapHatch #7F20D2 @0.8 (1px / 10px) sur GapBackground @0.3. */
export const GAP_STRIPES =
  "repeating-linear-gradient(-45deg, rgba(127,32,210,0.8) 0, rgba(127,32,210,0.8) 1px, rgba(127,32,210,0.3) 1px, rgba(127,32,210,0.3) 10px)";

/** Contour pointillé autour du conteneur à gaps (Chrome GapHatch). */
export const GAP_DASH = "rgba(127,32,210,0.8)";

/** Remplissage de la marge au survol (#B08355, solide). */
export const MARGIN_FILL = "#B08355";

/**
 * Overlay permanent "modules PrestaShop" (toggle paramètres) — teinte ambre,
 * distincte de `ACCENT` (survol picker) pour ne pas les confondre visuellement.
 */
export const MODULE_OVERLAY_BORDER = "1px solid rgba(217,119,6,0.9)";
export const MODULE_OVERLAY_BG = "rgba(217,119,6,0.08)";
export const MODULE_OVERLAY_LABEL_BG = "rgba(217,119,6,0.95)";
/** Rectangles "pages CMS" (contenu back-office) : même overlay, teinte distincte des modules. */
export const CMS_OVERLAY_BORDER = "1px solid rgba(13,148,136,0.9)";
export const CMS_OVERLAY_BG = "rgba(13,148,136,0.08)";
export const CMS_OVERLAY_LABEL_BG = "rgba(13,148,136,0.95)";

/**
 * Contrôles flottants déplaçables : cadre (bouton du haut, barre des paramètres,
 * recherche) et bouton icône `subtle` taille `sm`. Valeurs en px.
 */

/** Hauteur du cadre du bouton du haut. */
export const CONTROL_HEIGHT = 36;

/** Padding intérieur du cadre. */
export const CONTROL_PADDING = 4;

/** Espace entre les éléments du cadre. */
export const CONTROL_GAP = 4;

/** Rayon du cadre (et de son encart d'origine). */
export const CONTROL_RADIUS = 8;

/** Distance entre le bouton du haut et les bords de la fenêtre. */
export const CONTROL_INSET = 8;

/** Hauteur du séparateur vertical après la poignée. */
export const CONTROL_DIVIDER_HEIGHT = 16;

/** Côté d'un bouton icône (`sm`). */
export const ICON_BUTTON_SIZE = 24;

/** Rayon d'un bouton icône. */
export const ICON_BUTTON_RADIUS = 4;

/** Côté de l'icône dans un bouton icône. */
export const ICON_BUTTON_ICON_SIZE = 14;

/** Échelle d'un bouton icône pressé. */
export const ICON_BUTTON_PRESSED_SCALE = 0.9;

/** Recherche (Ctrl + F F) : largeur fixe du bloc. */
export const SEARCH_WIDTH = 360;

/** Recherche : distance au bas de la fenêtre (au-dessus de la barre du bas). */
export const SEARCH_BOTTOM = 70;

/** Recherche : hauteur max de la liste des résultats (défilement au-delà). */
export const SEARCH_LIST_MAX_HEIGHT = 224;

/** Recherche : hauteur d'une ligne de résultat. */
export const SEARCH_ROW_HEIGHT = 28;

/** Recherche : taille du texte de saisie. */
export const SEARCH_INPUT_FONT_SIZE = 13;

/** Recherche : taille du texte des résultats et du compteur. */
export const SEARCH_META_FONT_SIZE = 11;
