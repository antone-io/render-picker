import { IGNORE_ATTR, SWALLOW_MS } from "../inspector/constants/behavior";
import { resolveTarget } from "../inspector/hit-test";
import { vscodeActionFor } from "../dev/click-to-source";
import { SEARCH_UI_ATTR } from "./element-search";

/** Events du même geste avalés après le `pointerdown` pris en charge. */
const TRAILING_EVENTS = ["mousedown", "pointerup", "mouseup", "click"] as const;

export interface SearchPageClickOptions {
  /** Clic gauche : l'élément visé (le plus profond sous le pointeur). */
  onElement: (el: Element) => void;
  /** Clic droit sur une surbrillance : menu contextuel de l'élément visé. */
  onContextMenu?: (el: Element, pos: { x: number; y: number }) => void;
  /**
   * Ctrl/Alt+clic sur une surbrillance : ouvre l'éditeur (geste du picker éteint).
   * `true` quand l'ouverture est prise en charge, sinon le clic remplit la requête.
   */
  onEditor?: (el: HTMLElement, action: "source" | "usage") => boolean;
  /** Vrai si une surbrillance couvre (x, y) : clic droit et modificateurs y restent pour la recherche. */
  covers?: (x: number, y: number) => boolean;
}

/**
 * Recherche ouverte : les clics sur la page (hors UI render-picker) visent l'élément que
 * montre le survol de l'inspecteur, via le même hit-test (`resolveTarget`). Les rects de
 * surbrillance sont `pointer-events: none` : un clic sur un enfant surligné par son parent
 * vise l'enfant.
 * - Clic gauche simple : `onElement`, action native avalée, la recherche reste ouverte.
 * - Sur une surbrillance : Ctrl/Alt+clic → `onEditor` (sinon `onElement`) ; clic droit →
 *   `onContextMenu`. Ailleurs, ces gestes passent (le clic-hors ferme la recherche).
 * Capture sur `window` : passe avant le clic-hors (`document`). Retourne le `dispose`.
 */
export function initSearchPageClick(options: SearchPageClickOptions): () => void {
  const { onElement, onContextMenu, onEditor, covers } = options;
  let swallowing = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const stop = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  };

  /** Élément visé par le geste, ou `null` sur l'UI render-picker. */
  const targetOf = (e: MouseEvent): Element | null => {
    const path = e.composedPath?.() ?? [];
    const ui = path.some(
      (n) => n instanceof Element && (n.hasAttribute(IGNORE_ATTR) || n.hasAttribute(SEARCH_UI_ATTR)),
    );
    if (ui) return null;
    if (typeof document.elementFromPoint === "function") return resolveTarget(e.clientX, e.clientY);
    // Sans hit-test (jsdom), repli sur la cible de l'event.
    const fallback = path[0] ?? e.target;
    return fallback instanceof Element ? fallback : null;
  };

  const swallowTrailing = () => {
    swallowing = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      swallowing = false;
    }, SWALLOW_MS);
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.button !== 2) return;
    const modified = e.ctrlKey || e.altKey || e.metaKey || e.shiftKey;
    const onHighlight = covers?.(e.clientX, e.clientY) ?? false;
    if ((e.button === 2 || modified) && !onHighlight) return;
    const target = targetOf(e);
    if (!target) return;
    stop(e);
    // Clic droit : le menu s'ouvre au `contextmenu` qui suit.
    if (e.button === 2) return;
    swallowTrailing();
    const action = modified ? vscodeActionFor(e) : null;
    if (action && target instanceof HTMLElement && onEditor?.(target, action)) return;
    onElement(target);
  };

  const onMenu = (e: MouseEvent) => {
    if (!covers?.(e.clientX, e.clientY)) return;
    const target = targetOf(e);
    if (!target) return;
    stop(e);
    onContextMenu?.(target, { x: e.clientX, y: e.clientY });
  };

  const onTrailing = (e: Event) => {
    if (!swallowing) return;
    stop(e);
    if (e.type === "click") swallowing = false;
  };

  window.addEventListener("pointerdown", onDown, true);
  window.addEventListener("contextmenu", onMenu, true);
  for (const type of TRAILING_EVENTS) window.addEventListener(type, onTrailing, true);
  return () => {
    window.removeEventListener("pointerdown", onDown, true);
    window.removeEventListener("contextmenu", onMenu, true);
    for (const type of TRAILING_EVENTS) window.removeEventListener(type, onTrailing, true);
    if (timer) clearTimeout(timer);
  };
}
