import type { FC } from "react";

import { CONTROL_TRANSITION_MS, IGNORE_ATTR } from "../core/inspector/constants/behavior";
import { CONTROL_RADIUS } from "../core/inspector/constants/layout";
import { UI_Z } from "../core/inspector/constants/picker";
import {
  MOVE_HOME_BG,
  MOVE_HOME_BG_OVER,
  MOVE_HOME_BORDER,
  MOVE_HOME_BORDER_OVER,
} from "../core/inspector/constants/theme";
import type { Rect } from "../core/movable";

export interface MoveHomeSlotProps {
  /** Place d'origine (`home` de `useMovable`) ; `null` = rien à afficher. */
  home: Rect | null;
  /** La surface est au-dessus : l'encart s'allume. */
  over: boolean;
  /** Rayon des coins (px), celui de la surface. Défaut : `CONTROL_RADIUS` (8). */
  radius?: number;
}

/**
 * Encart en pointillés bleus montrant la place d'origine pendant un glisser,
 * plus marqué quand la surface est au-dessus. À rendre en frère de la surface,
 * juste avant elle (pas en enfant : la surface a un `translate`, qui deviendrait
 * le repère du `position: fixed`). Jamais pické ni cliquable.
 */
export const MoveHomeSlot: FC<MoveHomeSlotProps> = ({ home, over, radius = CONTROL_RADIUS }) => {
  if (!home) return null;
  return (
    <div
      {...{ [IGNORE_ATTR]: "" }}
      data-rp-move-home=""
      data-active={over ? "" : undefined}
      aria-hidden="true"
      style={{
        position: "fixed",
        left: home.x,
        top: home.y,
        width: home.width,
        height: home.height,
        boxSizing: "border-box",
        border: over ? MOVE_HOME_BORDER_OVER : MOVE_HOME_BORDER,
        borderRadius: radius,
        background: over ? MOVE_HOME_BG_OVER : MOVE_HOME_BG,
        transition: `border-color ${CONTROL_TRANSITION_MS}ms, background-color ${CONTROL_TRANSITION_MS}ms`,
        pointerEvents: "none",
        zIndex: UI_Z,
      }}
    />
  );
};
