import { useEffect, useReducer, useRef, useState, type FC } from "react";

import { UI_Z } from "../../core/inspector/constants/picker";
import {
  CARD_SHADOW,
  ELEVATED_BG,
  HOVER_BG,
  MUTED,
  SECONDARY_BORDER,
  SECONDARY_SURFACE,
  SOLID_BG,
  TOOLTIP_SHADOW,
} from "../../core/inspector/constants/theme";
import { clearLogs, getState, subscribe } from "../../core/devpanel/store";
import { savePanelState } from "../../core/devpanel/panel-state";

import { HtmlTree } from "../html-tree/html-tree";
import { useMovable } from "../use-movable";
import { ConsoleTab } from "./console-tab";
import { NetworkTab } from "./network-tab";
import {
  ACCENT_CORNER,
  GUTTER,
  HANDLE_BG,
  PANEL_INSET,
  plainBtn,
  THIN_SCROLLBAR,
} from "./styles";
import { useResize } from "./use-resize";

type Tab = "console" | "network" | "html";

export interface DevPanelProps {
  onClose: () => void;
  /** Taille initiale (persistée par l'appelant : config .json côté npm). */
  size?: { width: number; height: number };
  /** Appelé à la fin d'un redimensionnement avec la nouvelle taille. */
  onSizeChange?: (size: { width: number; height: number }) => void;
  /** Évalue une saisie de la console (prompt REPL). Absent : onglet Console sans prompt. */
  onConsoleRun?: (code: string) => void;
}

/**
 * Panneau d'inspection flottant : Console / Network / HTML. Déplaçable par son
 * en-tête (`useMovable`, position mémorisée) et redimensionnable (`useResize`).
 */
export const DevPanel: FC<DevPanelProps> = ({
  onClose,
  size,
  onSizeChange,
  onConsoleRun,
}) => {
  // Ouverture TOUJOURS sur l'onglet HTML (taille/position restent persistées).
  const [tab, setTab] = useState<Tab>("html");
  // Pas d'encart pointillé ni de retour à l'origine pour le panneau : il se déplace librement.
  const movable = useMovable("panel", { returnHome: false });
  const { width, height, beginResize } = useResize(
    movable.ref,
    { width: size?.width ?? 420, height: size?.height ?? 320 },
    onSizeChange,
  );
  const [, force] = useReducer((n: number) => n + 1, 0);
  const bodyRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);

  const { logs, requests } = getState();

  const copyAll = () => {
    const text =
      tab === "console"
        ? logs.map((l) => l.text).join("\n")
        : requests
            .map(
              (r) =>
                `${r.status || "ERR"} ${r.method} ${r.url} ${r.durationMs}ms`,
            )
            .join("\n");
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  useEffect(() => subscribe(force), []);

  // Auto-scroll en bas sur nouvelle entrée, seulement si déjà en bas (ou onglet changé).
  useEffect(() => {
    const el = bodyRef.current;
    if (el && atBottom.current) el.scrollTop = el.scrollHeight;
  }, [logs.length, requests.length, tab]);

  // Onglet en localStorage (taille : appelant via onSizeChange ; position : useMovable).
  useEffect(() => {
    savePanelState({ tab });
  }, [tab]);

  // Onglet actif : même UI que le tooltip (surface secondary + ombre + bordure).
  const tabBtn = (id: Tab, label: string) => {
    const on = tab === id;
    return (
      <button
        type="button"
        onClick={() => setTab(id)}
        style={{
          padding: "4px 10px",
          fontSize: 11,
          fontWeight: 600,
          borderRadius: 6,
          cursor: "pointer",
          color: on ? "#fff" : MUTED,
          background: on ? SECONDARY_SURFACE : "transparent",
          border: on ? SECONDARY_BORDER : "1px solid transparent",
          boxShadow: on ? TOOLTIP_SHADOW : "none",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <>
      <div
        ref={movable.ref}
        data-pathpicker-ignore=""
        // Racine du panneau : un clic dedans (drag, onglets, resize) ne désélectionne pas l'arbre HTML.
        data-rp-devpanel=""
        style={{
          position: "fixed",
          top: PANEL_INSET,
          left: PANEL_INSET,
          zIndex: UI_Z,
          width,
          height,
          maxWidth: "95vw",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          background: SOLID_BG,
          border: SECONDARY_BORDER,
          borderRadius: 10,
          boxShadow: CARD_SHADOW,
          color: "#fff",
          fontFamily: "system-ui, sans-serif",
          overflow: "hidden",
          ...movable.style,
        }}
      >
        {/* En-tête = zone de glisser (seuil : les clics sur les onglets/boutons passent). */}
        <div
          data-rp-move-handle=""
          title="Glisser pour déplacer."
          onPointerDown={movable.handleProps.onPointerDown}
          style={{
            ...movable.handleProps.style,
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "6px 8px",
            background: ELEVATED_BG,
            borderBottom: SECONDARY_BORDER,
          }}
        >
          {tabBtn("html", "HTML")}
          {tabBtn(
            "console",
            `Console${logs.length ? ` (${logs.length})` : ""}`,
          )}
          {tabBtn(
            "network",
            `Network${requests.length ? ` (${requests.length})` : ""}`,
          )}
          <span style={{ marginLeft: "auto" }} />
          <button
            type="button"
            aria-label="Copier"
            onClick={copyAll}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = HOVER_BG;
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = ELEVATED_BG;
              e.currentTarget.style.color = MUTED;
            }}
            style={plainBtn}
          >
            Copier
          </button>
          {/* « Vider » : seulement dans l'onglet Console. */}
          {tab === "console" && (
            <button
              type="button"
              aria-label="Vider"
              onClick={clearLogs}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = HOVER_BG;
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = ELEVATED_BG;
                e.currentTarget.style.color = MUTED;
              }}
              style={plainBtn}
            >
              Vider
            </button>
          )}
          <button
            type="button"
            aria-label="Fermer"
            onClick={onClose}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = HOVER_BG;
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = ELEVATED_BG;
              e.currentTarget.style.color = MUTED;
            }}
            style={{ ...plainBtn, width: 22, padding: 0, fontSize: 14 }}
          >
            ×
          </button>
        </div>

        {/* Corps */}
        <div
          ref={bodyRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            atBottom.current =
              el.scrollTop + el.clientHeight >= el.scrollHeight - 24;
          }}
          style={{
            flex: 1,
            minHeight: 0,
            overflow: "auto",
            ...THIN_SCROLLBAR,
            padding: "8px 10px",
            marginRight: GUTTER,
            marginBottom: GUTTER,
            fontSize: 11,
          }}
        >
          {tab === "console" && <ConsoleTab logs={logs} onRun={onConsoleRun} />}
          {tab === "network" && <NetworkTab requests={requests} />}
          {tab === "html" && <HtmlTree />}
        </div>

        {/* Poignées de redimensionnement dans une gouttière (GUTTER) : hors des scrollbars
          du corps (inset par margin). Bande discrète visible au repos, accent au survol. */}
        <div
          onPointerDown={beginResize("x", "ew-resize")}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = ACCENT_CORNER)
          }
          onMouseLeave={(e) => (e.currentTarget.style.background = HANDLE_BG)}
          style={{
            position: "absolute",
            top: 38,
            right: 0,
            bottom: 0,
            width: GUTTER,
            cursor: "ew-resize",
            background: HANDLE_BG,
            borderLeft: "1px solid rgba(255,255,255,0.08)",
            boxSizing: "border-box",
          }}
        />
        <div
          onPointerDown={beginResize("y", "ns-resize")}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = ACCENT_CORNER)
          }
          onMouseLeave={(e) => (e.currentTarget.style.background = HANDLE_BG)}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: GUTTER,
            cursor: "ns-resize",
            background: HANDLE_BG,
            borderTop: "1px solid rgba(255,255,255,0.08)",
            boxSizing: "border-box",
          }}
        />
        <div
          onPointerDown={beginResize("xy", "nwse-resize")}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = ACCENT_CORNER)
          }
          onMouseLeave={(e) => (e.currentTarget.style.background = HANDLE_BG)}
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: GUTTER,
            height: GUTTER,
            cursor: "nwse-resize",
            background: HANDLE_BG,
            zIndex: 1,
          }}
        />
      </div>
    </>
  );
};
