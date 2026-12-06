import { useCallback, useEffect, useRef, useState, type FC } from "react";

import { ACCENT, UI_Z } from "../../../src/core/inspector/constants/picker";
import {
  PANEL_BORDER,
  SOLID_BG,
  TOOLTIP_SHADOW,
} from "../../../src/core/inspector/constants/theme";
import { formatResult, formatResults } from "../../../src/core/format";
import { tooltipClasses } from "../../../src/core/inspector/surfaces/tooltip";
import { enrichResult } from "../../../src/core/source/enrich";
import type { RenderPickerSettings } from "../../../src/core/settings";
import { setInspected } from "../../../src/core/devpanel/inspected";
import {
  loadPanelState,
  savePanelState,
} from "../../../src/core/devpanel/panel-state";
import { DevPanel } from "../../../src/ui/dev-panel/dev-panel";
import { elementMenuItems } from "../../../src/ui/element-menu-items";
import {
  ContextMenu,
  type ContextMenuState,
} from "../../../src/ui/context-menu";
import { PickerToolbar } from "../../../src/ui/picker-toolbar";
import { SettingsBar } from "../../../src/ui/settings-bar";
import { SearchPopover } from "../../../src/ui/search/popover";
import { useRenderPicker } from "../../../src/ui/use-render-picker";
import { getCommandsSync, onCommandsChange, saveCommands } from "../storage";

type Commands = RenderPickerSettings["commands"];

function copy(text: string): void {
  navigator.clipboard?.writeText(text).catch(() => {});
}

/**
 * Racine React de l'extension (montée dans un shadow root par le content script).
 * Reprend `useRenderPicker` + `SettingsBar` du package ; les commandes viennent de
 * `chrome.storage` (via storage.ts). Expose `toggle` à l'appelant pour le bouton
 * de la barre d'outils.
 */
export interface ExtensionRootProps {
  /** Reçoit `toggle` (arme / désarme), branché sur le bouton de la barre d'outils. */
  onReady: (toggle: () => void) => void;
}

export const ExtensionRoot: FC<ExtensionRootProps> = ({ onReady }) => {
  const [commands, setCommands] = useState<Commands>(() => getCommandsSync());
  const [hasSelection, setHasSelection] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(() => loadPanelState().open);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => onCommandsChange(setCommands), []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1600);
  }, []);

  const changeCommands = useCallback((next: Commands) => {
    setCommands(next);
    saveCommands(next);
  }, []);

  const hotkey = commands.arm === "off" ? false : commands.arm;

  const { isActive, toggle, setSearchMode, disarm, getSelection } =
    useRenderPicker({
      hotkey,
      commands,
      getTitle: tooltipClasses,
      overlays: { padding: true, gap: true, margin: true },
      onPick: (r) => {
        copy(formatResult(enrichResult(r)));
        showToast("Copié ✓");
      },
      onPickMany: (rs) => {
        copy(formatResults(rs.map((r) => enrichResult(r))));
        showToast(`Copié ✓ · ${rs.length}`);
      },
      onContextMenu: (el, pos) => {
        if (el instanceof HTMLElement) {
          setContextMenu({ el, x: pos.x, y: pos.y });
        }
      },
      onInspect: (el) => {
        setInspected(el); // cible révélée dans l'arbre HTML (comme le paquet npm)
        savePanelState({ open: true, tab: "html" });
        setPanelOpen(true);
      },
      onSearch: () => setSearchOpen((o) => !o),
      onSelectionChange: (n) => setHasSelection(n > 0),
    });

  useEffect(() => onReady(toggle), [toggle, onReady]);

  useEffect(() => {
    if (!isActive) {
      setHasSelection(false);
      setSettingsOpen(false);
      setSearchOpen(false);
    }
  }, [isActive]);

  useEffect(() => {
    setSearchMode(searchOpen);
    return () => setSearchMode(false);
  }, [searchOpen, setSearchMode]);

  return (
    <>
      <PickerToolbar
        active={isActive}
        accent={ACCENT}
        onToggle={toggle}
        label="render-picker — pick an element"
      />

      {isActive && (
        <SettingsBar
          hasSelection={hasSelection}
          settingsOpen={settingsOpen}
          onToggleSettings={() => setSettingsOpen((o) => !o)}
          onCloseSettings={() => setSettingsOpen(false)}
          commands={commands}
          onChangeCommands={changeCommands}
          searchOpen={searchOpen}
          onToggleSearch={() => setSearchOpen((o) => !o)}
          onTogglePanel={() => {
            const next = !panelOpen;
            setPanelOpen(next);
            savePanelState({ open: next });
          }}
          showVsCode={false}
        />
      )}

      {searchOpen && (
        <SearchPopover
          onClose={() => setSearchOpen(false)}
          onCopied={showToast}
          onContextMenuElement={(el, pos) => {
            setContextMenu({ el, x: pos.x, y: pos.y });
          }}
        />
      )}

      {contextMenu && (
        <ContextMenu
          at={contextMenu}
          onClose={() => setContextMenu(null)}
          items={elementMenuItems(
            contextMenu.el,
            getSelection(),
            (text, msg) => {
              copy(text);
              showToast(msg);
            },
            () => {
              setContextMenu(null);
              disarm();
            },
          )}
        />
      )}

      {panelOpen && (
        <DevPanel
          size={{
            width: loadPanelState().width,
            height: loadPanelState().height,
          }}
          onSizeChange={(s) => savePanelState(s)}
          onClose={() => {
            setPanelOpen(false);
            savePanelState({ open: false });
          }}
        />
      )}

      {toast && (
        <div
          data-pathpicker-ignore=""
          role="status"
          style={{
            position: "fixed",
            bottom: 16,
            right: 16,
            zIndex: UI_Z,
            padding: "6px 12px",
            borderRadius: 8,
            fontSize: 12,
            fontFamily: "system-ui, sans-serif",
            color: "#fff",
            background: SOLID_BG,
            border: PANEL_BORDER,
            boxShadow: TOOLTIP_SHADOW,
            pointerEvents: "none",
          }}
        >
          {toast}
        </div>
      )}
    </>
  );
};
