import { useEffect, useRef, useState, type FC } from "react";

import {
  CONTROL_PADDING,
  ICON_BUTTON_RADIUS,
  SEARCH_LIST_MAX_HEIGHT,
  SEARCH_META_FONT_SIZE,
  SEARCH_ROW_HEIGHT,
} from "../../core/inspector/constants/layout";
import {
  CONTROL_DIVIDER,
  HOVER_BG,
  MONO_FONT,
  SUBTLE_FG,
  SUBTLE_FG_HOVER,
} from "../../core/inspector/constants/theme";
import type { SearchGroup } from "../../core/search/element-search";
import { initWheelScroll } from "../../core/wheel";

import { THIN_SCROLLBAR } from "../dev-panel/styles";
import { IconButton } from "../icon-button";
import { MoreIcon } from "../icons";

/** Ouverture du menu ⋯ d'une ligne : position, ligne d'ancrage, geste clavier ou non. */
export interface RowMenuRequest {
  x: number;
  y: number;
  row: HTMLElement;
  /** Geste clavier (Entrée / Espace sur le ⋯) : focus sur la 1re action. */
  keyboard: boolean;
  /** Bouton ⋯ : un 2e clic sur la même ligne referme le menu. */
  toggle: boolean;
}

export interface ResultListProps {
  groups: SearchGroup[];
  /** Groupe actif (fond survol). */
  index: number;
  /** Survol d'une ligne (met l'index actif + la ligne survolée). */
  onHoverRow: (i: number) => void;
  /** Sortie de la liste (réinitialise le survol). */
  onLeave: () => void;
  /** Clic sur une ligne → défile jusqu'à un élément du groupe `i`. */
  onPick: (i: number) => void;
  /** Ligne dont le menu ⋯ est ouvert (`-1` = aucun). */
  menuIndex: number;
  /** Bouton ⋯ ou clic droit sur la ligne `i` → ouvre (ou referme) son menu. */
  onMenu: (i: number, req: RowMenuRequest) => void;
}

/**
 * Suggestions sous la ligne de saisie, dans le même bloc : une ligne par groupe,
 * sélecteur (tag + classes atténuées) à gauche, nombre d'occurrences puis bouton ⋯
 * à droite. Le ⋯ n'est visible que sur la ligne survolée, active ou focalisée (sa place
 * reste réservée) ; clic droit sur la ligne = même menu, au curseur.
 */
export const ResultList: FC<ResultListProps> = ({
  groups,
  index,
  onHoverRow,
  onLeave,
  onPick,
  menuIndex,
  onMenu,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  /** Ligne survolée / dont le ⋯ a le focus clavier (`-1` = aucune). */
  const [hovered, setHovered] = useState(-1);
  const [focused, setFocused] = useState(-1);

  // Ligne active toujours visible quand on la change au clavier (↑/↓).
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>("[role='option'][aria-selected='true']")
      ?.scrollIntoView?.({ block: "nearest" });
  }, [index]);

  // Molette au survol des lignes : la liste défile, pas la page (même si l'hôte capte la molette).
  useEffect(() => {
    const el = listRef.current;
    return el ? initWheelScroll(el) : undefined;
  }, []);

  return (
    <div
      ref={listRef}
      role="listbox"
      onMouseLeave={() => {
        setHovered(-1);
        onLeave();
      }}
      style={{
        display: "flex",
        flexDirection: "column",
        maxHeight: SEARCH_LIST_MAX_HEIGHT,
        overflowY: "auto",
        overscrollBehavior: "contain",
        padding: CONTROL_PADDING,
        borderTop: `1px solid ${CONTROL_DIVIDER}`,
        ...THIN_SCROLLBAR,
      }}
    >
      {groups.map((g, i) => (
        <div
          key={g.key}
          role="option"
          aria-selected={i === index}
          onMouseEnter={() => {
            setHovered(i);
            onHoverRow(i);
          }}
          onClick={() => onPick(i)}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onMenu(i, {
              x: e.clientX,
              y: e.clientY,
              row: e.currentTarget,
              keyboard: false,
              toggle: false,
            });
          }}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexShrink: 0,
            height: SEARCH_ROW_HEIGHT,
            // Bouton ⋯ collé au bord droit (même retrait que le cadre).
            padding: "0 2px 0 8px",
            borderRadius: ICON_BUTTON_RADIUS,
            cursor: "pointer",
            background: i === index ? HOVER_BG : "transparent",
            font: `${SEARCH_META_FONT_SIZE}px/1 ${MONO_FONT}`,
          }}
        >
          <span
            style={{
              minWidth: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              color: SUBTLE_FG_HOVER,
            }}
          >
            {g.tag}
            <span style={{ color: SUBTLE_FG }}>{g.cls}</span>
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              flexShrink: 0,
            }}
          >
            <span
              data-rp-search-count=""
              style={{ color: SUBTLE_FG, fontVariantNumeric: "tabular-nums" }}
            >
              {g.count}
            </span>
            <IconButton
              aria-label="Actions"
              aria-haspopup="menu"
              aria-expanded={menuIndex === i}
              title="Actions"
              active={menuIndex === i}
              // Reconnu comme partie du menu : le pointerdown ne le ferme pas, le clic
              // qui suit le referme (bascule) ou le déplace sur une autre ligne.
              data-rp-contextmenu=""
              onClick={(e) => {
                e.stopPropagation();
                const row = e.currentTarget.closest<HTMLElement>("[role='option']")!;
                const r = e.currentTarget.getBoundingClientRect();
                // À droite du bouton ; ouvert vers le haut (cas courant, recherche en
                // bas d'écran), le bas du menu s'aligne sur celui du bouton.
                onMenu(i, {
                  x: r.right + 4,
                  y: r.bottom,
                  row,
                  keyboard: e.detail === 0,
                  toggle: true,
                });
              }}
              onFocus={() => setFocused(i)}
              onBlur={() => setFocused(-1)}
              style={{
                opacity:
                  i === index || i === hovered || i === focused || menuIndex === i
                    ? 1
                    : 0,
              }}
            >
              <MoreIcon />
            </IconButton>
          </span>
        </div>
      ))}
    </div>
  );
};
