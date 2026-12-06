import type { FC } from "react";

import { UI_Z } from "../core/inspector/constants/picker";
import type { RenderPickerSettings } from "../core/settings";

import { CONTROL_FRAME } from "./control-frame";
import { GearIcon, MapIcon, PanelIcon, SearchIcon } from "./icons";
import { IconButton } from "./icon-button";
import { MoveHandle } from "./move-handle";
import { MoveHomeSlot } from "./move-home-slot";
import { SettingsMenu } from "./settings-menu/settings-menu";
import { ToolbarTooltip } from "./toolbar-tooltip";
import { useMovable } from "./use-movable";

type Commands = RenderPickerSettings["commands"];

export interface SettingsBarProps {
  hasSelection: boolean;
  settingsOpen: boolean;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  commands: Commands;
  onChangeCommands: (next: Commands) => void;
  /** Rectangles permanents sur les modules PrestaShop (nom + durée, Ctrl+clic). */
  showModuleOverlay?: boolean;
  /** Absent : réglage des rectangles modules masqué (page non PrestaShop). */
  onChangeShowModuleOverlay?: (next: boolean) => void;
  /** Ouvre/ferme le panneau d'inspection (bouton à gauche). */
  onTogglePanel: () => void;
  /** Ouvre la recherche d'éléments (bouton loupe, avant l'engrenage). */
  onToggleSearch: () => void;
  /** Recherche ouverte (état du bouton — fond actif). */
  searchOpen: boolean;
  /** Afficher les commandes VS Code (source/usage). Défaut : `true`. */
  showVsCode?: boolean;
  /** Ouvre la fenêtre « Plan du site » (PrestaShop). Absent : bouton masqué. */
  onOpenSitePlan?: () => void;
}

/**
 * Barre du bas (cadre des contrôles flottants, déplaçable par sa poignée) : statut
 * + engrenage ouvrant le dropdown paramètres vers le haut. Interactive :
 * `data-pathpicker-ignore` pour échapper au hit-test de l'inspecteur.
 */
export const SettingsBar: FC<SettingsBarProps> = ({
  hasSelection,
  settingsOpen,
  onToggleSettings,
  onCloseSettings,
  commands,
  onChangeCommands,
  showModuleOverlay,
  onChangeShowModuleOverlay,
  onTogglePanel,
  onToggleSearch,
  searchOpen,
  showVsCode = true,
  onOpenSitePlan,
}) => {
  const movable = useMovable("settings-bar");
  return (
    <>
      <MoveHomeSlot home={movable.home} over={movable.overHome} />
      <div
        ref={movable.ref}
        data-pathpicker-ignore=""
        data-rp-settings=""
        style={{
          position: "fixed",
          bottom: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: UI_Z,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          pointerEvents: "none",
          ...movable.style,
        }}
      >
        {settingsOpen && (
          <SettingsMenu
            commands={commands}
            onChangeCommands={onChangeCommands}
            onClose={onCloseSettings}
            showVsCode={showVsCode}
            showModuleOverlay={showModuleOverlay}
            onChangeShowModuleOverlay={onChangeShowModuleOverlay}
          />
        )}

        <div
          style={{
            ...CONTROL_FRAME,
            pointerEvents: "auto",
            fontSize: 12,
            fontWeight: 500,
            fontFamily: "system-ui, sans-serif",
            color: "#fff",
          }}
        >
          <MoveHandle {...movable.handleProps} />
          <span style={{ padding: "0 4px" }}>
            {hasSelection ? "Entrée pour valider" : "Échap pour annuler"}
          </span>
          <ToolbarTooltip label="Inspecteur" shortcut="Ctrl+I">
            <IconButton
              data-rp-panel=""
              aria-label="Ouvrir l'inspecteur"
              onClick={onTogglePanel}
            >
              <PanelIcon color="currentColor" />
            </IconButton>
          </ToolbarTooltip>
          <ToolbarTooltip label="Rechercher" shortcut="Ctrl+F">
            <IconButton
              data-rp-search=""
              data-rp-search-ui=""
              aria-label="Rechercher des éléments"
              aria-expanded={searchOpen}
              active={searchOpen}
              onClick={onToggleSearch}
            >
              <SearchIcon color="currentColor" />
            </IconButton>
          </ToolbarTooltip>
          {onOpenSitePlan && (
            <ToolbarTooltip label="Plan du site">
              <IconButton
                data-rp-site-plan-btn=""
                aria-label="Plan du site"
                onClick={onOpenSitePlan}
              >
                <MapIcon color="currentColor" />
              </IconButton>
            </ToolbarTooltip>
          )}
          <ToolbarTooltip label="Paramètres">
            <IconButton
              data-rp-gear=""
              aria-label="Paramètres d'affichage"
              aria-expanded={settingsOpen}
              active={settingsOpen}
              onClick={onToggleSettings}
            >
              <GearIcon color="currentColor" />
            </IconButton>
          </ToolbarTooltip>
        </div>
      </div>
    </>
  );
};
