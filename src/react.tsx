import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { formatResult, formatResults } from "./core/format";
import { resolveRoute } from "./core/route";
import {
  initSettingsRefresh,
  loadSettings,
  refreshSettings,
  saveSettings,
} from "./core/settings";
import { enrichResult } from "./core/source/enrich";
import { detectPrestaShop } from "./core/source/prestashop";
import { resolvePagesUrl } from "./core/source/site-plan";
import { pickResultFromElement } from "./core/search/element-search";
import { startCapture } from "./core/devpanel/capture";
import { runConsoleExpression } from "./core/devpanel/console-eval";
import { loadPanelState, savePanelState } from "./core/devpanel/panel-state";
import { setInspected } from "./core/devpanel/inspected";
import { NPM_MARKER_ATTR } from "./core/inspector/constants/behavior";
import { ACCENT, UI_Z } from "./core/inspector/constants/picker";
import {
  initModuleOverlaySurface,
  resolveModuleContextFor,
  setModuleOverlayContextMenuHandler,
} from "./core/inspector/surfaces/module-overlays";
import {
  PANEL_BORDER,
  SOLID_BG,
  TOOLTIP_SHADOW,
} from "./core/inspector/constants/theme";
import type { PickResult } from "./core/types";
import { DevPanel } from "./ui/dev-panel/dev-panel";
import { SearchPopover } from "./ui/search/popover";
import { ContextMenu, type ContextMenuState } from "./ui/context-menu";
import {
  CrosshairIcon,
  ExternalLinkIcon,
  FolderIcon,
  GitBranchIcon,
  HardDriveIcon,
  HookIcon,
  PackageIcon,
  TagIcon,
} from "./ui/icons";
import { PickerToolbar } from "./ui/picker-toolbar";
import { SettingsBar } from "./ui/settings-bar";
import { elementMenuItems } from "./ui/element-menu-items";
import { SitePlan } from "./ui/site-plan/site-plan";
import { pageToUi, UiRootContext } from "./ui/ui-root";
import { useRenderPicker } from "./ui/use-render-picker";

export type { PickResult } from "./core/types";
export {
  OUTPUT_PREFIX,
  formatResult,
  formatResults,
  formatHtml,
} from "./core/format";
export {
  useRenderPicker,
  type UseRenderPickerOptions,
} from "./ui/use-render-picker";

function copy(text: string): void {
  navigator.clipboard?.writeText(text).catch(() => {});
}

/** Props de `RenderPickerButton`. */
export interface RenderPickerButtonProps {
  /** Route copiée, complétée par `window.location.search` si elle n'a pas de `?` (hash exclu). Défaut : `window.location.pathname`. */
  pathname?: string;
  /** Raccourci d'armement. Défaut : `"shift shift"`. */
  hotkey?: string | string[] | false;
  /** Accumulation Maj+clic. Défaut : `true`. */
  multi?: boolean;
  /** Accent du bouton. Défaut : `#3b82f6`. */
  color?: string;
  /** Pick simple (clic). Défaut : copie presse-papier + toast. */
  onPick?: (result: PickResult, formatted: string) => void;
  /** Confirmation sélection multiple (Entrée). Défaut : copie + toast. */
  onPickMany?: (results: PickResult[], formatted: string) => void;
  /**
   * Route dev `/api/render-picker` disponible (app Next avec `app/api/render-picker/route.ts`).
   * `false` sans serveur Node (build standalone / PrestaShop) — évite le bruit 404 en
   * console (poll GET + `saveSettings` tentent sinon la route à chaque sync). Défaut : `true`.
   */
  useRoute?: boolean;
  /**
   * Élément où monter l'interface (barre du bas, inspecteur, menu, recherche, toast), hors de la barre
   * d'outils. Picker dans une iframe de même origine : passer un élément de la page parente
   * (`window.parent.document.body`) ; le survol et le choix restent dans l'iframe, l'interface en sort.
   * Défaut : le `body` du document du picker.
   */
  uiRoot?: HTMLElement | null;
}

/**
 * Trigger render-picker : bouton custom branché sur l'inspecteur maison via
 * `useRenderPicker`. Enrichit la sortie (`fichier:ligne`), feedback de copie, et
 * barre du bas (statut + paramètres padding/gap/margin) quand armé.
 */
export const RenderPickerButton: FC<RenderPickerButtonProps> = ({
  onPick,
  onPickMany,
  pathname,
  hotkey,
  multi,
  color = ACCENT,
  useRoute = true,
  uiRoot = null,
}) => {
  /** Fenêtre de l'interface : celle de `uiRoot` (page parente), sinon celle du picker. */
  const uiWindow = () => uiRoot?.ownerDocument.defaultView ?? window;
  const [toast, setToast] = useState<string | null>(null);
  const [hasSelection, setHasSelection] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sitePlanOpen, setSitePlanOpen] = useState(false);
  const pagesUrl = resolvePagesUrl(window);
  const [panelOpen, setPanelOpen] = useState(() => loadPanelState().open);
  const [searchOpen, setSearchOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [commands, setCommands] = useState(() => loadSettings().commands);
  // Outils PrestaShop (rectangles des modules) : seulement sur une page PrestaShop.
  const [isPrestaShop] = useState(
    () => typeof window !== "undefined" && detectPrestaShop(window, document),
  );
  const [showModuleOverlay, setShowModuleOverlay] = useState(
    () => loadSettings().showModuleOverlay,
  );
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1600);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  // Marqueur lu par l'extension Chrome pour se désactiver (évite le double picker).
  useEffect(() => {
    document.documentElement.setAttribute(NPM_MARKER_ATTR, "npm");
    return () => document.documentElement.removeAttribute(NPM_MARKER_ATTR);
  }, []);

  // Capture console + network pour le panneau d'inspection (si init non appelé).
  useEffect(() => startCapture(), []);

  // Ctrl+clic-droit (n'importe où sur la page) : bascule direct le toggle "rectangles
  // modules" sans passer par l'armement du picker + menu réglages.
  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setShowModuleOverlay((v) => !v);
    };
    window.addEventListener("contextmenu", onContextMenu, true);
    return () => window.removeEventListener("contextmenu", onContextMenu, true);
  }, []);

  // Config.json relu sur le disque au focus + re-sync de l'état des commandes
  // (édit manuel du fichier pris en compte sans recharger la page). Sans route
  // (standalone/PrestaShop) : rien à relire, le GET ne ferait que 404.
  useEffect(() => {
    if (!useRoute) return;
    const stop = initSettingsRefresh();
    const sync = async () => {
      await refreshSettings();
      const settings = loadSettings();
      setCommands(settings.commands);
      setShowModuleOverlay(settings.showModuleOverlay);
    };
    const onFocus = () => void sync();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void sync();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [useRoute]);

  const handlePick = useCallback(
    (result: PickResult) => {
      const enriched = enrichResult(result);
      const text = formatResult(enriched);
      if (onPick) onPick(enriched, text);
      else {
        copy(text);
        showToast("Copié ✓");
      }
    },
    [onPick, showToast],
  );

  const handlePickMany = useCallback(
    (results: PickResult[]) => {
      const enriched = results.map((r) => enrichResult(r));
      const text = formatResults(enriched);
      setHasSelection(false);
      if (onPickMany) onPickMany(enriched, text);
      else {
        copy(text);
        showToast(`Copié ✓ · ${results.length}`);
      }
    },
    [onPickMany, showToast],
  );

  // Raccourci d'armement : prop explicite prioritaire, sinon réglage `commands.arm`.
  const effectiveHotkey =
    hotkey !== undefined
      ? hotkey
      : commands.arm === "off"
        ? false
        : commands.arm;

  const { isActive, toggle, setSearchMode, disarm, getSelection } =
    useRenderPicker({
      pathname,
      hotkey: effectiveHotkey,
      multi,
      onPick: handlePick,
      onPickMany: handlePickMany,
      onContextMenu: (el, pos) => {
        if (el instanceof HTMLElement) {
          const moduleCtx = resolveModuleContextFor(el);
          setContextMenu({
            el,
            ...pageToUi(pos.x, pos.y, uiWindow()),
            modulePath: moduleCtx?.modulePath,
            getModulesTree: moduleCtx?.getModulesTree,
          });
        }
      },
      onInspect: (el) => {
        setInspected(el); // verrouille la cible du reveal (le picker se désarme → plus de survol)
        savePanelState({ open: true, tab: "html" }); // écrit avant le montage → DevPanel démarre sur HTML
        setPanelOpen(true);
      },
      onSearch: () => setSearchOpen((o) => !o),
      // Overlays layout toujours actifs (plus de toggle).
      overlays: { padding: true, gap: true, margin: true },
      commands,
      // L'inspecteur pilote directement l'état « sélection en cours » (fiable quel
      // que soit le mode de clic — Maj ou clic simple accumulé).
      onSelectionChange: (n) => setHasSelection(n > 0),
    });

  const closeContextMenu = useCallback(() => setContextMenu(null), []);
  const closeSitePlan = useCallback(() => setSitePlanOpen(false), []);

  const contextMenuItems = useMemo(
    () => [
      ...(contextMenu?.modulePath !== undefined
        ? [
            {
              label: "Copier le contexte",
              icon: <CrosshairIcon color="#d4d4d8" />,
              onClick: () => {
                if (!contextMenu) return;
                const route = resolveRoute(pathname, window.location);
                const enriched = enrichResult(
                  pickResultFromElement(contextMenu.el, route),
                );
                copy(formatResult(enriched));
                showToast("Copié ✓");
                closeContextMenu();
                disarm();
              },
            },
          ]
        : []),
      ...(contextMenu?.modulePath !== undefined
        ? [
            {
              label: "Modules",
              icon: <PackageIcon />,
              onClick: () => {
                // Clic direct = raccourci : copie le nom (action la plus utilisée).
                if (!contextMenu.modulePath) return;
                copy(contextMenu.modulePath.name);
                showToast("Nom copié ✓");
                closeContextMenu();
                disarm();
              },
              submenu: [
                {
                  label: "Copier le nom du module",
                  icon: <TagIcon />,
                  onClick: () => {
                    if (!contextMenu.modulePath) return;
                    copy(contextMenu.modulePath.name);
                    showToast("Nom copié ✓");
                    closeContextMenu();
                    disarm();
                  },
                },
                {
                  label: "Copier le chemin relatif",
                  icon: <FolderIcon />,
                  onClick: () => {
                    if (!contextMenu.modulePath?.relative) return;
                    copy(contextMenu.modulePath.relative);
                    showToast("Chemin relatif copié ✓");
                    closeContextMenu();
                    disarm();
                  },
                },
                {
                  label: "Copier le chemin absolu",
                  icon: <HardDriveIcon />,
                  onClick: () => {
                    if (!contextMenu.modulePath?.absolute) return;
                    copy(contextMenu.modulePath.absolute);
                    showToast("Chemin absolu copié ✓");
                    closeContextMenu();
                    disarm();
                  },
                },
                {
                  label: "Copier l'URL de configuration",
                  icon: <ExternalLinkIcon />,
                  onClick: () => {
                    if (!contextMenu.modulePath?.configUrl) return;
                    copy(contextMenu.modulePath.configUrl);
                    showToast("URL copiée ✓");
                    closeContextMenu();
                    disarm();
                  },
                },
                {
                  label: "Copier l'arbre des modules",
                  icon: <GitBranchIcon />,
                  onClick: () => {
                    if (!contextMenu.getModulesTree) return;
                    copy(contextMenu.getModulesTree());
                    showToast("Arbre copié ✓");
                    closeContextMenu();
                    disarm();
                  },
                },
              ],
            },
          ]
        : []),
      ...(contextMenu?.modulePath?.hookName
        ? [
            {
              label: "Hook",
              icon: <HookIcon />,
              onClick: () => {
                if (!contextMenu.modulePath?.hookName) return;
                copy(contextMenu.modulePath.hookName);
                showToast("Hook copié ✓");
                closeContextMenu();
                disarm();
              },
              submenu: [
                {
                  label: "Copier le nom du hook",
                  icon: <TagIcon />,
                  onClick: () => {
                    if (!contextMenu.modulePath?.hookName) return;
                    copy(contextMenu.modulePath.hookName);
                    showToast("Hook copié ✓");
                    closeContextMenu();
                    disarm();
                  },
                },
              ],
            },
          ]
        : []),
      ...(contextMenu
        ? elementMenuItems(
            contextMenu.el,
            getSelection(),
            (text, msg) => {
              copy(text);
              showToast(msg);
            },
            () => {
              closeContextMenu();
              disarm();
            },
          )
        : []),
    ],
    [contextMenu, closeContextMenu, getSelection, disarm, showToast, pathname],
  );

  // Reset au désarmement : Échap ferme aussi la recherche (popover + rects).
  useEffect(() => {
    if (!isActive) {
      setHasSelection(false);
      setSettingsOpen(false);
      setSearchOpen(false);
      setContextMenu(null);
    }
  }, [isActive]);

  // Mode recherche : le survol de l'inspecteur continue (rect + tooltip sur ce que le
  // clic visera), ses gestes de picking passent à la recherche.
  useEffect(() => {
    setSearchMode(searchOpen);
    return () => setSearchMode(false);
  }, [searchOpen, setSearchMode]);

  // Persistance des commandes (localStorage + POST route). Ignore la valeur initiale
  // (anti-boucle) via comparaison. Lecture initiale = loadSettings (env/localStorage).
  useEffect(() => {
    const json = JSON.stringify(commands);
    if (lastSavedRef.current === null) {
      lastSavedRef.current = json; // baseline initiale — pas de sauvegarde
      return;
    }
    if (json === lastSavedRef.current) return;
    lastSavedRef.current = json;
    saveSettings({ ...loadSettings(), commands }, useRoute);
  }, [commands, useRoute]);

  // Persistance du toggle "rectangles modules PrestaShop" — même anti-boucle.
  const lastSavedOverlayRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (lastSavedOverlayRef.current === null) {
      lastSavedOverlayRef.current = showModuleOverlay;
      return;
    }
    if (lastSavedOverlayRef.current === showModuleOverlay) return;
    lastSavedOverlayRef.current = showModuleOverlay;
    saveSettings({ ...loadSettings(), showModuleOverlay }, useRoute);
  }, [showModuleOverlay, useRoute]);

  // Overlay permanent "modules PrestaShop" : indépendant de l'armement du picker,
  // piloté uniquement par le toggle persisté. Clic droit sur un rectangle → même menu
  // contextuel (copier HTML/rendu/classes/XPath) que le picker normal.
  useEffect(() => {
    if (!showModuleOverlay || !isPrestaShop) return;
    setModuleOverlayContextMenuHandler(
      (el, pos, modulePath, getModulesTree) => {
        if (el instanceof HTMLElement)
          setContextMenu({
            el,
            ...pageToUi(pos.x, pos.y, uiWindow()),
            modulePath,
            getModulesTree,
          });
      },
    );
    const stop = initModuleOverlaySurface();
    return () => {
      setModuleOverlayContextMenuHandler(null);
      stop();
    };
  }, [showModuleOverlay, isPrestaShop]);

  // Interface hors de la barre d'outils : dans `uiRoot` s'il est donné (portail, même d'un document à l'autre).
  const mount = (ui: ReactNode) => (uiRoot ? createPortal(ui, uiRoot) : ui);

  return (
    <UiRootContext.Provider value={uiRoot}>
      <PickerToolbar
        active={isActive}
        accent={color}
        onToggle={toggle}
        label="renderPicker — pick an element (Alt+click opens VS Code)"
      />
      {mount(
        <>

      {isActive && (
        <SettingsBar
          hasSelection={hasSelection}
          settingsOpen={settingsOpen}
          onToggleSettings={() => setSettingsOpen((o) => !o)}
          onCloseSettings={() => setSettingsOpen(false)}
          commands={commands}
          onChangeCommands={setCommands}
          showModuleOverlay={showModuleOverlay}
          onChangeShowModuleOverlay={
            isPrestaShop ? setShowModuleOverlay : undefined
          }
          searchOpen={searchOpen}
          onToggleSearch={() => setSearchOpen((o) => !o)}
          onOpenSitePlan={
            pagesUrl
              ? () => {
                  setSettingsOpen(false);
                  setSitePlanOpen(true);
                  disarm();
                }
              : undefined
          }
          onTogglePanel={() => {
            const next = !panelOpen;
            setPanelOpen(next);
            savePanelState({ open: next });
          }}
        />
      )}

      {searchOpen && (
        <SearchPopover
          onClose={() => setSearchOpen(false)}
          pathname={pathname}
          onCopied={showToast}
          onContextMenuElement={(el, pos) => {
            setContextMenu({ el, ...pageToUi(pos.x, pos.y, uiWindow()) });
          }}
        />
      )}

      {panelOpen && (
        <DevPanel
          onConsoleRun={runConsoleExpression}
          size={loadSettings().panel}
          onSizeChange={(panel) =>
            saveSettings({ ...loadSettings(), panel }, useRoute)
          }
          onClose={() => {
            setPanelOpen(false);
            savePanelState({ open: false });
          }}
        />
      )}

      {contextMenu && (
        <ContextMenu
          at={contextMenu}
          onClose={closeContextMenu}
          items={contextMenuItems}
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

      {sitePlanOpen && pagesUrl && (
        <SitePlan
          indexUrl={pagesUrl}
          onClose={closeSitePlan}
          onCopied={showToast}
        />
      )}
        </>,
      )}
    </UiRootContext.Provider>
  );
};
