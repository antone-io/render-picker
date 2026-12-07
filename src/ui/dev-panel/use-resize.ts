import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import { useUiHost } from "../ui-root";

type ResizeAxis = "x" | "y" | "xy";

export interface Resize {
  width: number;
  height: number;
  /** Démarre un resize sur un axe (poignée) + fige le curseur global. */
  beginResize: (axis: ResizeAxis, cursor: string) => (e: ReactPointerEvent) => void;
}

/** Taille minimale du panneau (px). */
const MIN_WIDTH = 280;
const MIN_HEIGHT = 140;

/**
 * Redimensionnement du panneau par ses poignées. Le coin haut-gauche est lu sur
 * `ref` au début du geste (il inclut le déplacement de `useMovable`). Listeners
 * globaux pointermove/up/cancel avec cleanup ; taille finale notifiée via `onSizeChange`.
 */
export function useResize(
  ref: RefObject<HTMLElement | null>,
  initSize: { width: number; height: number },
  onSizeChange?: (size: { width: number; height: number }) => void,
): Resize {
  const host = useUiHost();
  const [width, setWidth] = useState(initSize.width);
  const [height, setHeight] = useState(initSize.height);

  const resize = useRef<{ axis: ResizeAxis; left: number; top: number } | null>(null);
  const sizeRef = useRef({ width, height });
  sizeRef.current = { width, height };
  const onSizeChangeRef = useRef(onSizeChange);
  onSizeChangeRef.current = onSizeChange;

  const beginResize = (axis: ResizeAxis, cursor: string) => (e: ReactPointerEvent) => {
    e.preventDefault();
    const rect = ref.current?.getBoundingClientRect();
    resize.current = { axis, left: rect?.left ?? 0, top: rect?.top ?? 0 };
    host.doc.body.style.cursor = cursor;
    host.doc.body.style.userSelect = "none";
    // Capture le pointeur : garantit la réception du pointerup même hors de la poignée.
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const onUp = () => {
      if (!resize.current) return;
      resize.current = null;
      host.doc.body.style.cursor = "";
      host.doc.body.style.userSelect = "";
      onSizeChangeRef.current?.({ ...sizeRef.current });
    };
    const onMove = (e: PointerEvent) => {
      const r = resize.current;
      if (!r) return;
      // Filet : bouton relâché mais pointerup raté → on termine (plus de resize collé).
      if (e.buttons === 0) {
        onUp();
        return;
      }
      if (r.axis === "x" || r.axis === "xy") setWidth(Math.max(MIN_WIDTH, e.clientX - r.left));
      if (r.axis === "y" || r.axis === "xy") setHeight(Math.max(MIN_HEIGHT, e.clientY - r.top));
    };
    const win = host.win;
    win.addEventListener("pointermove", onMove);
    win.addEventListener("pointerup", onUp);
    win.addEventListener("pointercancel", onUp);
    return () => {
      win.removeEventListener("pointermove", onMove);
      win.removeEventListener("pointerup", onUp);
      win.removeEventListener("pointercancel", onUp);
    };
  }, [ref]);

  return { width, height, beginResize };
}
