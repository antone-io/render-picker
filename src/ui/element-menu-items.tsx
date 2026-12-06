import { serializeWithComputedStyles } from "../core/computed-html";
import { elementText, formatHtml } from "../core/format";
import { getXPath } from "../core/inspector/xpath";

import type { ContextMenuItem } from "./context-menu";
import {
  CodeIcon,
  EyeIcon,
  GitBranchIcon,
  TagIcon,
  TrashIcon,
  TypeIcon,
} from "./icons";

/**
 * Items communs du clic droit sur un élément (paquet npm et extension) : copier le
 * HTML, le rendu, les classes, le texte, le XPath, et masquer l'élément.
 * `selection` : éléments sélectionnés (Maj+clic) ; s'ils contiennent `el`, les copies
 * HTML et classes portent sur toute la sélection. `copy` écrit le texte et affiche le
 * toast ; `done` ferme le menu (et désarme le picker).
 */
export function elementMenuItems(
  el: HTMLElement,
  selection: readonly Element[],
  copy: (text: string, toast: string) => void,
  done: () => void,
): ContextMenuItem[] {
  const run = (fn: () => void) => () => {
    fn();
    done();
  };
  const targets =
    selection.length > 0 && selection.some((s) => s.contains(el))
      ? selection
      : [el];
  const many = targets.length > 1;

  return [
    {
      label: "Copier en HTML",
      icon: <CodeIcon />,
      onClick: run(() =>
        copy(
          targets.map((t) => formatHtml(t.outerHTML)).join("\n\n"),
          many ? `HTML copié ✓ · ${targets.length}` : "HTML copié ✓",
        ),
      ),
    },
    {
      label: "Copier le rendu",
      icon: <EyeIcon />,
      info: "Permet de copier à l'identique l'UI d'un composant",
      onClick: run(() =>
        copy(serializeWithComputedStyles(el), "HTML reproductible copié ✓"),
      ),
    },
    {
      label: "Copier les classes",
      icon: <TagIcon />,
      onClick: run(() => {
        const list = targets.map((t) => t.getAttribute("class") ?? "");
        const toast = !list.some(Boolean)
          ? "Aucune classe"
          : many
            ? `Classes copiées ✓ · ${targets.length}`
            : "Classes copiées ✓";
        copy(list.join("\n\n"), toast);
      }),
    },
    {
      label: "Copier le texte",
      icon: <TypeIcon />,
      onClick: run(() => {
        const txt = elementText(el);
        copy(txt ?? "", txt ? "Texte copié ✓" : "Aucun texte");
      }),
    },
    {
      label: "Copier le XPath",
      icon: <GitBranchIcon />,
      onClick: run(() => copy(getXPath(el), "XPath copié ✓")),
    },
    {
      label: "Supprimer l'élément",
      icon: <TrashIcon />,
      danger: true,
      disabled: el === document.body || el === document.documentElement,
      // Masqué plutôt que retiré : le reconciler React de l'app hôte recréerait le
      // nœud au prochain rendu, alors qu'un `display: none !important` survit.
      onClick: run(() => el.style.setProperty("display", "none", "important")),
    },
  ];
}
