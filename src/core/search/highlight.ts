import { IGNORE_ATTR } from "../inspector/constants/behavior";
import {
  HIGHLIGHT_BG,
  HIGHLIGHT_BORDER,
  HIGHLIGHT_Z,
  OVERLAY_RADIUS,
  SELECTED_BG,
} from "../inspector/constants/picker";
import { assign } from "../inspector/surfaces/dom";
import { SEARCH_UI_ATTR } from "./element-search";

/**
 * Highlights « survol » pour les résultats de recherche : tout match porte un
 * rect au style de l'overlay de survol de l'inspecteur, l'élément actif
 * (↑/↓ ou survol de la ligne) en reçoit un plus net par-dessus. Repositionne en
 * continu (rAF) pour suivre le scroll/resize de la page, sans React.
 * Rects toujours `pointer-events: none` : le pointeur les traverse, le survol de
 * l'inspecteur (au-dessus) et les clics visent l'élément le plus profond dessous.
 */

export interface SearchHighlight {
  /** (Re)dessine les rects pour la liste d'éléments (cap ~50 côté recherche). */
  update(elements: HTMLElement[]): void;
  /** Rects nets (indices dans la dernière liste, sélection de groupe multi). */
  setActive(indices: number[]): void;
  /** Filtre souris (survol d'une ligne de suggestion) : `null` = tous, sinon SEULES ces occurrences visibles. */
  setFilter(indices: number[] | null): void;
  /** Vrai si un rect visible couvre le point (x, y) du viewport. */
  covers(x: number, y: number): boolean;
  /** Retire tous les rects (input vidé). */
  clear(): void;
  /** Retire la couche du DOM et arrête la boucle rAF. */
  destroy(): void;
}

export function createSearchHighlight(): SearchHighlight {
  const root = document.createElement("div");
  root.setAttribute(IGNORE_ATTR, "");
  root.setAttribute(SEARCH_UI_ATTR, "");
  assign(root, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: String(HIGHLIGHT_Z),
  });
  document.documentElement.appendChild(root);

  let rects: HTMLElement[] = [];
  let elements: HTMLElement[] = [];
  let activeSet = new Set<number>();
  let filterSet: Set<number> | null = null;
  let disposed = false;
  let rafId = 0;

  function makeRect(): HTMLElement {
    const rect = document.createElement("div");
    rect.setAttribute(SEARCH_UI_ATTR, "");
    assign(rect, {
      position: "fixed",
      background: HIGHLIGHT_BG,
      border: HIGHLIGHT_BORDER,
      borderRadius: OVERLAY_RADIUS,
      boxSizing: "border-box",
      pointerEvents: "none",
      display: "none",
    });
    root.appendChild(rect);
    return rect;
  }

  function place(rect: HTMLElement, el: HTMLElement): void {
    const r = el.getBoundingClientRect();
    rect.style.display = "block";
    rect.style.top = `${r.top}px`;
    rect.style.left = `${r.left}px`;
    rect.style.width = `${r.width}px`;
    rect.style.height = `${r.height}px`;
  }

  function redraw(): void {
    if (disposed) return;
    elements.forEach((el, i) => {
      const rect = rects[i];
      if (filterSet && !filterSet.has(i)) {
        if (rect) rect.style.display = "none";
        return;
      }
      if (!rect || !el.isConnected) {
        if (rect) rect.style.display = "none";
        return;
      }
      const active = activeSet.has(i);
      rect.style.background = active ? SELECTED_BG : HIGHLIGHT_BG;
      rect.style.border = active
        ? HIGHLIGHT_BORDER
        : "1px solid rgba(59,130,246,0.35)";
      place(rect, el);
    });
  }

  // Suivi scroll/resize en continu (les scrolls de sous-conteneurs ne
  // déclenchent pas `scroll` sur window).
  const loop = (): void => {
    if (disposed) return;
    redraw();
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return {
    update(next) {
      elements = next;
      filterSet = null;
      // Réutilise les rects existants (pool), crée le manque, cache le surplus.
      while (rects.length < elements.length) rects.push(makeRect());
      for (const rect of rects.slice(elements.length)) rect.style.display = "none";
      rects.length = elements.length;
      redraw();
    },
    setActive(indices) {
      activeSet = new Set(indices);
      redraw();
    },
    setFilter(indices) {
      filterSet = indices ? new Set(indices) : null;
      redraw();
    },
    covers(x, y) {
      return elements.some((el, i) => {
        if (rects[i]?.style.display !== "block") return false;
        const r = el.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      });
    },
    clear() {
      elements = [];
      activeSet = new Set();
      filterSet = null;
      for (const rect of rects) rect.style.display = "none";
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      root.remove();
      rects = [];
      elements = [];
    },
  };
}
