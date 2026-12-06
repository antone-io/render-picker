import type { FC } from "react";

import {
  CONTROL_DIVIDER_HEIGHT,
  CONTROL_HEIGHT,
  CONTROL_INSET,
  ICON_BUTTON_ICON_SIZE,
} from "../core/inspector/constants/layout";
import { UI_Z } from "../core/inspector/constants/picker";
import { CONTROL_DIVIDER } from "../core/inspector/constants/theme";

import { CONTROL_FRAME } from "./control-frame";
import { CrosshairIcon } from "./icons";
import { IconButton } from "./icon-button";
import { MoveHandle } from "./move-handle";
import { MoveHomeSlot } from "./move-home-slot";
import { useMovable } from "./use-movable";

export interface PickerToolbarProps {
  /** Picker armé : le bouton prend le fond `accent`. */
  active: boolean;
  /** Couleur du bouton armé. */
  accent: string;
  /** Arme / désarme le picker. */
  onToggle: () => void;
  /** Nom accessible du bouton du picker. */
  label: string;
}

/**
 * Bouton du haut (coin haut droit) : cadre flottant déplaçable avec poignée,
 * séparateur et bouton du picker. Position mémorisée sous l'id `toolbar`.
 */
export const PickerToolbar: FC<PickerToolbarProps> = ({ active, accent, onToggle, label }) => {
  const toolbar = useMovable("toolbar");
  return (
    <>
      <MoveHomeSlot home={toolbar.home} over={toolbar.overHome} />
      <div
        ref={toolbar.ref}
        data-pathpicker-ignore=""
        data-rp-toolbar=""
        style={{
          ...CONTROL_FRAME,
          position: "fixed",
          top: CONTROL_INSET,
          right: CONTROL_INSET,
          zIndex: UI_Z,
          height: CONTROL_HEIGHT,
          ...toolbar.style,
        }}
      >
        <MoveHandle {...toolbar.handleProps} />
        <span
          aria-hidden="true"
          style={{ width: 1, height: CONTROL_DIVIDER_HEIGHT, background: CONTROL_DIVIDER }}
        />
        <IconButton
          data-pathpicker-ignore=""
          data-rp-picker=""
          aria-label={label}
          aria-pressed={active}
          active={active}
          activeColor={accent}
          onClick={onToggle}
        >
          <CrosshairIcon color="currentColor" size={ICON_BUTTON_ICON_SIZE} />
        </IconButton>
      </div>
    </>
  );
};
