import { serializeWithComputedStyles } from "../../core/computed-html";
import { canOpenInEditor, vscodeOpenFor } from "../../core/dev/click-to-source";
import { elementText, formatHtml, formatResult, formatResults } from "../../core/format";
import { getXPath } from "../../core/inspector/xpath";
import { pickResultFromElement } from "../../core/search/element-search";
import { enrichResult } from "../../core/source/enrich";

import type { ContextMenuItem } from "../context-menu";
import {
  CodeIcon,
  CrosshairIcon,
  EyeIcon,
  GitBranchIcon,
  MultiIcon,
  SearchIcon,
  TagIcon,
  TypeIcon,
  VsCodeIcon,
} from "../icons";

export interface SearchMenuTarget {
  /** Occurrence visée (courante du groupe). */
  el: HTMLElement;
  /** Toutes les occurrences du groupe, dans l'ordre du document. */
  all: HTMLElement[];
  /** Sélecteur du groupe (valide pour `querySelectorAll`). */
  selector: string;
  /** Route copiée dans le contexte. */
  route: string;
}

/**
 * Items du menu ⋯ d'une ligne de recherche. `copy` écrit le texte et affiche le toast ;
 * `close` ferme le menu (la recherche reste ouverte).
 */
export function searchMenuItems(
  { el, all, selector, route }: SearchMenuTarget,
  copy: (text: string, toast: string) => void,
  close: () => void,
): ContextMenuItem[] {
  const run = (fn: () => void) => () => {
    fn();
    close();
  };
  const context = (target: HTMLElement) => enrichResult(pickResultFromElement(target, route));
  const sourceEl = el.closest<HTMLElement>("[data-source]");
  const cls = (el.getAttribute("class") ?? "").trim().replace(/\s+/g, " ");
  const txt = elementText(el);

  const items: ContextMenuItem[] = [
    {
      label: "Copier le contexte",
      icon: <CrosshairIcon color="#d4d4d8" size={13} />,
      onClick: run(() => copy(formatResult(context(el)), "Copié ✓")),
    },
  ];
  if (all.length > 1) {
    items.push({
      label: `Copier le contexte de tous (${all.length})`,
      icon: <MultiIcon />,
      onClick: run(() => copy(formatResults(all.map(context)), `Copié ✓ · ${all.length}`)),
    });
  }
  items.push(
    {
      label: "Copier le texte",
      icon: <TypeIcon />,
      onClick: run(() => copy(txt ?? "", txt ? "Texte copié ✓" : "Aucun texte")),
    },
    {
      label: "Copier le sélecteur",
      icon: <SearchIcon />,
      onClick: run(() => copy(selector, "Sélecteur copié ✓")),
    },
    {
      label: "Copier le HTML",
      icon: <CodeIcon />,
      onClick: run(() => copy(formatHtml(el.outerHTML), "HTML copié ✓")),
    },
    {
      label: "Copier le rendu",
      icon: <EyeIcon />,
      info: "Permet de copier à l'identique l'UI d'un composant",
      onClick: run(() => copy(serializeWithComputedStyles(el), "HTML reproductible copié ✓")),
    },
    {
      label: "Copier les classes",
      icon: <TagIcon />,
      onClick: run(() => copy(cls, cls ? "Classes copiées ✓" : "Aucune classe")),
    },
    {
      label: "Copier le XPath",
      icon: <GitBranchIcon />,
      onClick: run(() => copy(getXPath(el), "XPath copié ✓")),
    },
  );
  if (sourceEl && canOpenInEditor()) {
    items.push({
      label: "Ouvrir dans l'éditeur",
      icon: <VsCodeIcon />,
      onClick: run(() => vscodeOpenFor(sourceEl, "source")),
    });
  }
  return items;
}
