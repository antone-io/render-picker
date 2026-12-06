import type { FC } from "react";

import { GripIcon } from "./icons";
import { IconButton } from "./icon-button";
import type { MoveHandleBindings } from "./use-movable";

export type MoveHandleProps = MoveHandleBindings;

/**
 * Poignée de déplacement d'une surface flottante : bouton icône `subtle`
 * (6 points). Reçoit les `handleProps` de `useMovable`, qui posent
 * `touch-action: none` et le curseur `grab` / `grabbing`.
 */
export const MoveHandle: FC<MoveHandleProps> = ({ onPointerDown, style }) => (
  <IconButton
    data-rp-move-handle=""
    aria-label="Déplacer"
    title="Glisser pour déplacer. Lâcher sur l'encart pointillé pour remettre à sa place."
    onPointerDown={onPointerDown}
    style={style}
  >
    <GripIcon />
  </IconButton>
);
