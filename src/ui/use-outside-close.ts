import { useEffect, useRef } from "react";

import { isElementNode, listenDocs, useUiHost } from "./ui-root";

/**
 * Ferme un popover au clic hors de tout élément portant l'attribut `attr`.
 * `composedPath()` traverse le shadow DOM (content script) et le light DOM.
 * Partagé par `search/popover` et `settings-menu`. Retire le listener au cleanup.
 */
export function useOutsideClose(attr: string, onClose: () => void): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const host = useUiHost();

  useEffect(() => {
    const onDown = (e: Event) => {
      const path = e.composedPath?.() ?? [];
      const inside = path.some(
        (n) => isElementNode(n) && n.hasAttribute(attr),
      );
      if (!inside) onCloseRef.current();
    };
    const docs = listenDocs(host);
    for (const d of docs) d.addEventListener("pointerdown", onDown, true);
    return () => {
      for (const d of docs) d.removeEventListener("pointerdown", onDown, true);
    };
  }, [attr]);
}
