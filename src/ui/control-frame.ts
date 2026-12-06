import type { CSSProperties } from "react";

import { CONTROL_GAP, CONTROL_PADDING, CONTROL_RADIUS } from "../core/inspector/constants/layout";
import { CONTROL_BORDER, ELEVATED_BG } from "../core/inspector/constants/theme";

/**
 * Cadre commun des contrôles flottants déplaçables (bouton du haut, barre des
 * paramètres, recherche) : ligne centrée, fond élevé, bordure secondaire, rayon 8.
 */
export const CONTROL_FRAME: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: CONTROL_GAP,
  boxSizing: "border-box",
  padding: CONTROL_PADDING,
  background: ELEVATED_BG,
  border: CONTROL_BORDER,
  borderRadius: CONTROL_RADIUS,
};
