import { createContext, useContext } from "react";

/**
 * Élément où l'interface React du picker est montée (barre du bas, panneau, menu, recherche, plan du site,
 * bulles). `null` : le `body` du document du picker. Sert à afficher l'interface hors d'une iframe
 * (même origine) : le picker inspecte la page de l'iframe, son interface s'affiche dans la page parente.
 */
export const UiRootContext = createContext<HTMLElement | null>(null);

/** Document et fenêtre de l'interface (lus à l'usage : jamais pendant un rendu serveur). */
export interface UiHost {
  readonly root: HTMLElement;
  readonly doc: Document;
  readonly win: Window;
}

/** Hôte de l'interface : écouteurs (clic hors, glisser, clavier), taille de l'écran, cible des portails. */
export function useUiHost(): UiHost {
  const root = useContext(UiRootContext);
  return {
    get root() {
      return root ?? document.body;
    },
    get doc() {
      return root?.ownerDocument ?? document;
    },
    get win() {
      return root?.ownerDocument.defaultView ?? window;
    },
  };
}

/**
 * Point de la page inspectée (coordonnées écran de son document) → coordonnées du document de l'interface.
 * Même document : inchangé. Interface dans la page parente : décalé de la position de l'iframe.
 */
export function pageToUi(
  x: number,
  y: number,
  uiWin: Window,
): { x: number; y: number } {
  if (typeof window === "undefined" || uiWin === window) return { x, y };
  const frame = window.frameElement;
  if (!frame) return { x, y };
  const r = frame.getBoundingClientRect();
  return { x: x + r.left + frame.clientLeft, y: y + r.top + frame.clientTop };
}

/** Nœud élément, quel que soit son document (`instanceof Element` échoue d'une fenêtre à l'autre). */
export function isElementNode(n: unknown): n is Element {
  return typeof n === "object" && n !== null && (n as Node).nodeType === 1;
}

/** Documents où écouter un clic « hors » : la page inspectée, et celui de l'interface s'il est autre. */
export function listenDocs(host: UiHost): Document[] {
  return host.doc === document ? [document] : [document, host.doc];
}
