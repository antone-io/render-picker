import {
  useState,
  type ButtonHTMLAttributes,
  type FC,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { CONTROL_TRANSITION_MS } from "../core/inspector/constants/behavior";
import {
  ICON_BUTTON_PRESSED_SCALE,
  ICON_BUTTON_RADIUS,
  ICON_BUTTON_SIZE,
} from "../core/inspector/constants/layout";
import {
  FOCUS_RING,
  HOVER_BG,
  SUBTLE_FG,
  SUBTLE_FG_HOVER,
} from "../core/inspector/constants/theme";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** État actif (menu ouvert, recherche ouverte) : fond survol et icône claire. */
  active?: boolean;
  /** Fond plein quand `active` (ex. picker armé), à la place du fond survol. */
  activeColor?: string;
  /** Icône SVG ; son trait suit `currentColor`. */
  children: ReactNode;
}

const TRANSITION = ["background-color", "box-shadow", "color"]
  .map((prop) => `${prop} ${CONTROL_TRANSITION_MS}ms ease-in-out`)
  .join(", ");

/** Le focus vient du clavier (`:focus-visible`), pas d'un clic. */
function isFocusVisible(el: Element): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return false;
  }
}

/**
 * Bouton icône carré repris du style bouton `subtle` taille `sm` : transparent,
 * icône grise, fond et icône claire au survol, anneau de focus clavier, léger
 * rétrécissement à l'appui. Les handlers passés en props sont conservés.
 */
export const IconButton: FC<IconButtonProps> = ({
  active = false,
  activeColor,
  children,
  style,
  type = "button",
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...rest
}) => {
  const [hover, setHover] = useState(false);
  const [focusRing, setFocusRing] = useState(false);
  const [pressed, setPressed] = useState(false);

  const filled = active && activeColor !== undefined;
  const lit = hover || active;
  const background = filled ? activeColor : lit ? HOVER_BG : "transparent";

  return (
    <button
      type={type}
      {...rest}
      onMouseEnter={(e: MouseEvent<HTMLButtonElement>) => {
        setHover(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e: MouseEvent<HTMLButtonElement>) => {
        setHover(false);
        setPressed(false);
        onMouseLeave?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLButtonElement>) => {
        setFocusRing(isFocusVisible(e.currentTarget));
        onFocus?.(e);
      }}
      onBlur={(e: FocusEvent<HTMLButtonElement>) => {
        setFocusRing(false);
        onBlur?.(e);
      }}
      onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
        if (e.button === 0) setPressed(true);
        onPointerDown?.(e);
      }}
      onPointerUp={(e: PointerEvent<HTMLButtonElement>) => {
        setPressed(false);
        onPointerUp?.(e);
      }}
      onPointerCancel={(e: PointerEvent<HTMLButtonElement>) => {
        setPressed(false);
        onPointerCancel?.(e);
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxSizing: "border-box",
        width: ICON_BUTTON_SIZE,
        height: ICON_BUTTON_SIZE,
        margin: 0,
        padding: 0,
        border: "none",
        borderRadius: ICON_BUTTON_RADIUS,
        outline: "none",
        cursor: "pointer",
        background,
        color: filled || lit ? SUBTLE_FG_HOVER : SUBTLE_FG,
        boxShadow: focusRing ? FOCUS_RING : "none",
        transform: pressed ? `scale(${ICON_BUTTON_PRESSED_SCALE})` : undefined,
        transition: TRANSITION,
        ...style,
      }}
    >
      {children}
    </button>
  );
};
