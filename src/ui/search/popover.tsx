import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type KeyboardEvent,
} from "react";

import {
  classPrefixOf,
  classQueryOf,
  groupResults,
  searchCounter,
  searchElements,
  SEARCH_UI_ATTR,
  wrapIndex,
} from "../../core/search/element-search";
import { makeQueryHistory } from "../../core/search/query-history";
import { createSearchHighlight } from "../../core/search/highlight";
import { initSearchPageClick } from "../../core/search/page-click";
import { vscodeOpenFor } from "../../core/dev/click-to-source";
import { resolveRoute } from "../../core/route";
import {
  CONTROL_GAP,
  CONTROL_HEIGHT,
  CONTROL_PADDING,
  ICON_BUTTON_SIZE,
  SEARCH_BOTTOM,
  SEARCH_INPUT_FONT_SIZE,
  SEARCH_META_FONT_SIZE,
  SEARCH_WIDTH,
} from "../../core/inspector/constants/layout";
import { UI_Z } from "../../core/inspector/constants/picker";
import {
  DISABLED_OPACITY,
  FAINT_FG,
  MONO_FONT,
  MUTED,
  SUBTLE_FG,
  SUBTLE_FG_HOVER,
  UI_FONT,
} from "../../core/inspector/constants/theme";

import { ContextMenu, type ContextMenuState } from "../context-menu";
import { CONTROL_FRAME } from "../control-frame";
import { ChevronIcon, SearchIcon } from "../icons";
import { IconButton } from "../icon-button";
import { MoveHandle } from "../move-handle";
import { MoveHomeSlot } from "../move-home-slot";
import { useMovable } from "../use-movable";
import { useOutsideClose } from "../use-outside-close";
import { searchMenuItems } from "./menu-items";
import { ResultList, type RowMenuRequest } from "./results";

export interface SearchPopoverProps {
  /** Ferme la recherche (bouton, changement de page, clic hors du popover). */
  onClose: () => void;
  /** Clic droit sur une surbrillance → menu contextuel de l'élément sous le pointeur. */
  onContextMenuElement?: (
    el: HTMLElement,
    pos: { x: number; y: number },
  ) => void;
  /** Route du contexte copié par le menu ⋯ (voir `resolveRoute`). Défaut : `location.pathname`. */
  pathname?: string;
  /** Après une copie depuis le menu ⋯ : message du toast (« Copié ✓ »…). */
  onCopied?: (message: string) => void;
}

/** Menu ⋯ ouvert : ligne (groupe) et occurrence visée. */
interface RowMenu {
  at: ContextMenuState;
  group: number;
  /** Occurrence visée, figée à l'ouverture. */
  target: HTMLElement;
  /** Ouvert au clavier : focus sur la 1re action. */
  keyboard: boolean;
}

/**
 * Recherche d'éléments (tag / classe / sélecteur CSS / composant) : un seul bloc
 * au-dessus de la barre du bas. Ligne de saisie (poignée, loupe, champ, compteur,
 * flèches) puis, si la requête matche, la liste groupée (`./results`). Les
 * résultats sont surlignés sur la page (couche highlight). Un clic sur un élément de
 * la page (ou un rect) met ses classes en requête. Échap ferme.
 */
export const SearchPopover: FC<SearchPopoverProps> = ({
  onClose,
  onContextMenuElement,
  pathname,
  onCopied,
}) => {
  const movable = useMovable("search");
  const ref = movable.ref;
  const inputRef = useRef<HTMLInputElement>(null);
  const onContextMenuRef = useRef(onContextMenuElement);
  onContextMenuRef.current = onContextMenuElement;

  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  /** Ligne de suggestion survolée (souris) ; `-1` = aucune (tous les rects visibles). */
  const [rowHover, setRowHover] = useState(-1);
  /** Occurrence courante dans le groupe actif (cycling via flèches/↑/↓). */
  const [member, setMember] = useState(0);
  const [menu, setMenu] = useState<RowMenu | null>(null);
  /** Dernière occurrence localisée par Entrée (`groupe:occurrence`) : l'appui suivant avance. */
  const locatedRef = useRef<string | null>(null);
  // Undo/redo maison : l'input contrôlé + les changements programmatiques (clic
  // suggestion) ne remontent pas via l'undo natif du navigateur.
  const historyRef = useRef(makeQueryHistory(""));
  const commit = useCallback((next: string) => {
    historyRef.current.push(next);
    setQuery(next);
  }, []);
  /** Élément cliqué (page ou rect) → ses classes en requête (Ctrl+Z la défait). */
  const fillFrom = (el: Element) => {
    commit(classQueryOf(el));
    setMenu(null);
    setIndex(0);
    setMember(0);
    setRowHover(-1);
    inputRef.current?.focus();
  };
  const fillFromRef = useRef(fillFrom);
  fillFromRef.current = fillFrom;
  const stepHistory = useCallback((forward: boolean) => {
    const history = historyRef.current;
    const moved = forward ? history.redo() : history.undo();
    if (!moved) return;
    setMenu(null);
    setQuery(history.current);
    setIndex(0);
    setMember(0);
  }, []);
  // Cap interne (SEARCH_MAX_RESULTS) : la liste reste lisible sur les grosses pages.
  const results = useMemo(() => searchElements(query), [query]);
  // Suggestions = sélecteurs regroupés ; le token matchant la frappe partielle
  // part en tête de clé (sinon invisible au-delà de la 3e classe).
  const prefix = useMemo(() => classPrefixOf(query) ?? "", [query]);
  const groups = useMemo(
    () => groupResults(results, prefix),
    [results, prefix],
  );
  const highlightRef = useRef<ReturnType<typeof createSearchHighlight> | null>(
    null,
  );

  // Autofocus à l'ouverture + couche de highlights (détruite à la fermeture).
  useEffect(() => {
    inputRef.current?.focus();
    ref.current?.animate?.(
      [
        {
          opacity: 0,
          transform: "translateX(-50%) scale(.95) translateY(4px)",
        },
        { opacity: 1, transform: "translateX(-50%)" },
      ],
      { duration: 120, easing: "ease-out" },
    );
    const highlight = createSearchHighlight();
    highlightRef.current = highlight;
    // Clic sur la page (à travers les rects) : l'élément que montre le survol de
    // l'inspecteur ; ses classes deviennent la requête.
    const stopPageClick = initSearchPageClick({
      onElement: (el) => fillFromRef.current(el),
      onContextMenu: (el, pos) => {
        if (el instanceof HTMLElement) onContextMenuRef.current?.(el, pos);
      },
      onEditor: (el, action) => vscodeOpenFor(el, action),
      covers: (x, y) => highlight.covers(x, y),
    });
    return () => {
      stopPageClick();
      highlight.destroy();
      highlightRef.current = null;
    };
  }, []);

  // Les rects suivent la recherche et l'élément actif.
  useEffect(() => {
    highlightRef.current?.update(results);
  }, [results]);
  useEffect(() => {
    const highlight = highlightRef.current;
    if (!highlight) return;
    const group = groups[index];
    // Engagement find-bar : une seule occurrence est « courante » (rect net),
    // les autres matches du groupe restent translucides.
    const currentFlat =
      group && group.indices.length > 0
        ? group.indices[wrapIndex(member, group.indices.length)]!
        : -1;
    highlight.setActive(currentFlat === -1 ? [] : [currentFlat]);
    // Seules les occurrences de la suggestion active (survol souris, sinon clavier) sont
    // surlignées : changer de suggestion ne fait plus clignoter tous les résultats.
    highlight.setFilter(
      groups[rowHover === -1 ? index : rowHover]?.indices ?? null,
    );
  }, [index, groups, rowHover, member]);

  // Fermeture au clic hors du popover (toute surface `data-rp-search-ui`).
  useOutsideClose(SEARCH_UI_ATTR, onClose);

  const locate = (el: HTMLElement) => {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  /** Occurrence m du groupe actif : déplace le rect net, SANS scroller le site (Entrée localise). */
  const stepTo = (m: number) => {
    const group = groups[index];
    if (!group || group.indices.length === 0) return;
    setMember(wrapIndex(m, group.indices.length));
  };

  /**
   * Fait défiler la page jusqu'à une occurrence de la suggestion `gi` : la courante au
   * premier appel, puis la suivante (ou la précédente avec `back`) aux appels suivants.
   */
  const goToOccurrence = (gi: number, back = false) => {
    const group = groups[gi];
    if (!group || group.indices.length === 0) return;
    const n = group.indices.length;
    const current = gi === index ? wrapIndex(member, n) : 0;
    const target =
      locatedRef.current === `${gi}:${current}`
        ? wrapIndex(current + (back ? -1 : 1), n)
        : current;
    setIndex(gi);
    setMember(target);
    locatedRef.current = `${gi}:${target}`;
    locate(results[group.indices[target]!]!);
  };

  const closeMenu = useCallback(() => {
    setMenu(null);
    inputRef.current?.focus();
  }, []);

  /**
   * Menu ⋯ / clic droit sur la ligne `gi` : vise l'occurrence courante du groupe (sa 1re
   * si la ligne n'est pas active), la rend active et la surligne, SANS défiler la page.
   * Re-clic sur le ⋯ de la ligne déjà ouverte = fermeture.
   */
  const openMenu = (gi: number, req: RowMenuRequest) => {
    const group = groups[gi];
    if (!group || group.indices.length === 0) return;
    if (req.toggle && menu?.group === gi) {
      closeMenu();
      return;
    }
    const m = gi === index ? wrapIndex(member, group.indices.length) : 0;
    setIndex(gi);
    setMember(m);
    setRowHover(-1);
    setMenu({
      at: { el: req.row, x: req.x, y: req.y },
      group: gi,
      target: results[group.indices[m]!]!,
      keyboard: req.keyboard,
    });
  };

  const menuItems = useMemo(() => {
    if (!menu) return [];
    const group = groups[menu.group];
    if (!group) return [];
    return searchMenuItems(
      {
        el: menu.target,
        all: group.indices.map((k) => results[k]!),
        selector: group.selector,
        route: resolveRoute(pathname, window.location),
      },
      (text, message) => {
        navigator.clipboard?.writeText(text).catch(() => {});
        onCopied?.(message);
      },
      closeMenu,
    );
  }, [menu, groups, results, pathname, onCopied, closeMenu]);

  // Menu ouvert au clavier : focus sur sa 1re action (le reste au Tab).
  useEffect(() => {
    if (!menu?.keyboard) return;
    const rootNode = ref.current?.getRootNode() as Document | ShadowRoot | undefined;
    rootNode
      ?.querySelector<HTMLButtonElement>(`[${SEARCH_UI_ATTR}][data-rp-contextmenu] button`)
      ?.focus();
  }, [menu]);

  const onKeyDown = (e: KeyboardEvent) => {
    const metaHeld = e.ctrlKey || e.metaKey;
    if (metaHeld && (e.key === "z" || e.key === "Z")) {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) stepHistory(true);
      else stepHistory(false);
      return;
    }
    if (metaHeld && (e.key === "y" || e.key === "Y")) {
      e.preventDefault();
      e.stopPropagation();
      stepHistory(true);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      // ↑/↓ : suggestion précédente / suivante (l'occurrence repart de la première).
      if (groups.length === 0) return;
      e.preventDefault();
      setIndex(
        wrapIndex(index + (e.key === "ArrowDown" ? 1 : -1), groups.length),
      );
      setMember(0);
      setRowHover(-1);
      return;
    }
    if (e.key === "Enter") {
      // Entrée : localise l'occurrence courante, puis la suivante à chaque appui.
      // Maj+Entrée : occurrence précédente.
      e.preventDefault();
      e.stopPropagation(); // Pas de confirmation de sélection multiple côté inspecteur.
      goToOccurrence(index, e.shiftKey);
    }
    // Échap : laisse-propager → désarme aussi (sémantique « Échap désarme toujours »).
  };

  const counter = searchCounter(query, groups[index], member);
  const empty = groups.length === 0;
  const showList = query.trim() !== "" && !empty;
  const arrows = [
    { dir: "left" as const, step: -1, label: "Occurrence précédente" },
    { dir: "right" as const, step: 1, label: "Occurrence suivante" },
  ];

  return (
    // Bloc centré sur le viewport = aligné avec la barre du bas (elle aussi
    // `left:50% translateX(-50%)`). Le déplacement passe par `translate`
    // (propriété distincte de `transform`) : centrage et animation d'entrée intacts.
    <>
      <MoveHomeSlot home={movable.home} over={movable.overHome} />
      <div
        ref={ref}
        data-pathpicker-ignore=""
        data-rp-search-popover=""
        data-rp-search-ui=""
        style={{
          position: "fixed",
          bottom: SEARCH_BOTTOM,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: UI_Z,
          ...CONTROL_FRAME,
          flexDirection: "column",
          alignItems: "stretch",
          gap: 0,
          padding: 0,
          width: SEARCH_WIDTH,
          overflow: "hidden",
          ...movable.style,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: CONTROL_GAP,
            boxSizing: "border-box",
            // Hauteur du cadre moins sa bordure (1 px en haut et en bas).
            height: CONTROL_HEIGHT - 2,
            padding: CONTROL_PADDING,
            flexShrink: 0,
          }}
        >
          <MoveHandle {...movable.handleProps} />
          <span
            style={{
              display: "inline-flex",
              justifyContent: "center",
              width: ICON_BUTTON_SIZE,
              flexShrink: 0,
            }}
          >
            <SearchIcon color={SUBTLE_FG} />
          </span>
          <input
            ref={inputRef}
            role="searchbox"
            aria-label="Rechercher un élément"
            placeholder="Rechercher un élément"
            spellCheck={false}
            autoComplete="off"
            value={query}
            onChange={(e) => {
              commit(e.target.value);
              setMenu(null);
              setIndex(0);
              setMember(0);
            }}
            onKeyDown={onKeyDown}
            style={{
              flex: 1,
              minWidth: 0,
              height: "100%",
              margin: 0,
              padding: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              color: SUBTLE_FG_HOVER,
              font: `${SEARCH_INPUT_FONT_SIZE}px ${UI_FONT}`,
            }}
          />
          {counter !== "" && (
            <span
              data-rp-search-counter=""
              style={{
                flexShrink: 0,
                padding: "0 4px",
                font: `${SEARCH_META_FONT_SIZE}px ${MONO_FONT}`,
                fontVariantNumeric: "tabular-nums",
                color: empty ? FAINT_FG : MUTED,
              }}
            >
              {counter}
            </span>
          )}
          {arrows.map(({ dir, step, label }) => (
            <IconButton
              key={dir}
              aria-label={label}
              title={label}
              disabled={empty}
              onClick={() => stepTo(member + step)}
              style={
                empty
                  ? {
                      opacity: DISABLED_OPACITY,
                      cursor: "default",
                      background: "transparent",
                    }
                  : undefined
              }
            >
              <ChevronIcon dir={dir} color="currentColor" />
            </IconButton>
          ))}
        </div>

        {showList && (
          <ResultList
            groups={groups}
            index={index}
            onHoverRow={(i) => {
              // Menu ouvert : la ligne visée reste active.
              if (menu) return;
              setIndex(i);
              setRowHover(i);
            }}
            onLeave={() => setRowHover(-1)}
            onPick={(i) => {
              // Clic : défile jusqu'à l'élément (puis au suivant à chaque clic), sans
              // toucher à la requête. Le focus reste dans le champ pour le clavier.
              goToOccurrence(i);
              inputRef.current?.focus();
            }}
            menuIndex={menu?.group ?? -1}
            onMenu={openMenu}
          />
        )}
      </div>
      {menu && (
        <ContextMenu
          at={menu.at}
          onClose={closeMenu}
          items={menuItems}
          attr={SEARCH_UI_ATTR}
        />
      )}
    </>
  );
};
