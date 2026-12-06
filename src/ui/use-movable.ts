import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import {
  MOVE_HOME_OVERLAP,
  MOVE_HOME_TOLERANCE,
  MOVE_RETURN_MS,
  MOVE_THRESHOLD_PX,
  MOVE_VIEWPORT_MARGIN,
} from "../core/inspector/constants/behavior";
import {
  clampOffset,
  clearOffset,
  exceedsThreshold,
  isOverHome,
  isZeroOffset,
  loadOffset,
  prefersReducedMotion,
  saveOffset,
  ZERO_OFFSET,
  type Point,
  type Rect,
  type Size,
} from "../core/movable";

/** Props à étaler sur la zone de glisser (poignée ou en-tête). */
export interface MoveHandleBindings {
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  style: CSSProperties;
}

export interface MovableOptions {
  /**
   * Encart pointillé de la place d'origine pendant le glisser, et retour à cette place
   * quand on lâche la surface dessus. Défaut : `true`.
   */
  returnHome?: boolean;
}

export interface Movable {
  /** À poser sur la racine de la surface (celle qui se déplace). */
  ref: RefObject<HTMLDivElement | null>;
  /** À fusionner dans le style de la racine (`translate` + transition de retour). */
  style: CSSProperties;
  /** À étaler sur la poignée. */
  handleProps: MoveHandleBindings;
  /** Place d'origine pendant un glisser (encart pointillé), sinon `null` (toujours `null` sans `returnHome`). */
  home: Rect | null;
  /** La surface est au-dessus de l'encart : la lâcher la remet à sa place. */
  overHome: boolean;
  /** La surface n'est pas à sa place d'origine. */
  moved: boolean;
}

function viewport(): Size {
  return { width: window.innerWidth, height: window.innerHeight };
}

/** Place d'origine = rect actuel moins le décalage appliqué. */
function homeOf(el: HTMLElement | null, offset: Point): Rect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return {
    x: r.left - offset.x,
    y: r.top - offset.y,
    width: r.width,
    height: r.height,
  };
}

/**
 * Rend une surface flottante déplaçable par une poignée. Le glisser démarre après
 * `MOVE_THRESHOLD_PX` (les clics passent), la surface reste dans la fenêtre (aussi
 * au `resize`), la lâcher sur sa place d'origine l'y remet, et la position est
 * mémorisée en `localStorage` sous `id`. Le décalage passe par la propriété CSS
 * `translate` : l'ancrage (`right`, `bottom`, `transform` de centrage) est conservé.
 */
export function useMovable(
  id: string,
  { returnHome = true }: MovableOptions = {},
): Movable {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState<Point>(
    () => loadOffset(id) ?? ZERO_OFFSET,
  );
  const [home, setHome] = useState<Rect | null>(null);
  const [overHome, setOverHome] = useState(false);
  const [returning, setReturning] = useState(false);
  const offsetRef = useRef(offset);
  offsetRef.current = offset;
  /** Arrête le geste en cours (listeners retirés) ; `null` hors geste. */
  const stopRef = useRef<(() => void) | null>(null);
  const returnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const apply = (next: Point) => {
    offsetRef.current = next;
    setOffset(next);
  };

  const cancelReturn = () => {
    if (returnTimer.current) clearTimeout(returnTimer.current);
    returnTimer.current = null;
    setReturning(false);
  };

  // Position mémorisée hors écran au montage, ou fenêtre réduite : on borne.
  useLayoutEffect(() => {
    const fit = () => {
      const current = offsetRef.current;
      if (isZeroOffset(current) || stopRef.current) return;
      const h = homeOf(ref.current, current);
      if (!h) return;
      const next = clampOffset(current, h, viewport(), MOVE_VIEWPORT_MARGIN);
      if (next.x !== current.x || next.y !== current.y) apply(next);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Démontage en plein geste ou pendant le retour : tout est retiré.
  useEffect(
    () => () => {
      stopRef.current?.();
      if (returnTimer.current) clearTimeout(returnTimer.current);
    },
    [],
  );

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 || stopRef.current) return;
      const from = offsetRef.current;
      const h = homeOf(ref.current, from);
      if (!h) return;
      const handle = e.currentTarget;
      const pointerId = e.pointerId;
      const start = { x: e.clientX, y: e.clientY };
      const prevUserSelect = document.body.style.userSelect;
      let dragging = false;
      let over = false;
      let last = from;

      const move = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        const p = { x: ev.clientX, y: ev.clientY };
        if (!dragging) {
          if (!exceedsThreshold(start, p, MOVE_THRESHOLD_PX)) return;
          dragging = true;
          // Capture après le seuil seulement : avant, un clic sur un bouton de la
          // zone de glisser (en-tête du panneau) doit rester un clic.
          try {
            handle.setPointerCapture(pointerId);
          } catch {
            // pointeur déjà relâché / API absente
          }
          document.body.style.userSelect = "none";
          cancelReturn();
          setHome(h);
        }
        ev.preventDefault();
        last = clampOffset(
          { x: from.x + p.x - start.x, y: from.y + p.y - start.y },
          h,
          viewport(),
          MOVE_VIEWPORT_MARGIN,
        );
        over =
          returnHome &&
          isOverHome(
            { ...h, x: h.x + last.x, y: h.y + last.y },
            h,
            MOVE_HOME_TOLERANCE,
            MOVE_HOME_OVERLAP,
          );
        apply(last);
        setOverHome(over);
      };

      const stop = () => {
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", end, true);
        window.removeEventListener("pointercancel", end, true);
        stopRef.current = null;
        if (!dragging) return;
        try {
          handle.releasePointerCapture(pointerId);
        } catch {
          // déjà relâché
        }
        document.body.style.userSelect = prevUserSelect;
        setHome(null);
        setOverHome(false);
      };

      function end(ev: PointerEvent) {
        if (ev.pointerId !== pointerId) return;
        const wasDragging = dragging;
        stop();
        if (!wasDragging) return;
        if (!over) {
          saveOffset(id, last);
          return;
        }
        clearOffset(id);
        if (!prefersReducedMotion()) {
          setReturning(true);
          returnTimer.current = setTimeout(() => {
            returnTimer.current = null;
            setReturning(false);
          }, MOVE_RETURN_MS);
        }
        apply(ZERO_OFFSET);
      }

      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", end, true);
      window.addEventListener("pointercancel", end, true);
      stopRef.current = stop;
    },
    [id, returnHome],
  );

  const moved = !isZeroOffset(offset);
  const style: CSSProperties = {};
  if (moved || returning) style.translate = `${offset.x}px ${offset.y}px`;
  if (returning) style.transition = `translate ${MOVE_RETURN_MS}ms ease-out`;

  return {
    ref,
    style,
    handleProps: {
      onPointerDown,
      style: { touchAction: "none", cursor: home ? "grabbing" : "grab" },
    },
    home: returnHome ? home : null,
    overHome,
    moved,
  };
}
