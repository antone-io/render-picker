import { act, type FC, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { positionKey } from "../../src/core/movable";
import { DevPanel } from "../../src/ui/dev-panel/dev-panel";
import { MoveHandle } from "../../src/ui/move-handle";
import { MoveHomeSlot } from "../../src/ui/move-home-slot";
import { useMovable } from "../../src/ui/use-movable";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

/** Place d'origine du panneau (`top/left: 80`, taille par défaut). */
const PANEL_BASE = "80,80,420,320";

/** Rect de base (place d'origine) d'une surface marquée `data-base="x,y,w,h"`, plus son `translate`. */
function stubRects(): void {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      const base =
        this.getAttribute("data-base") ??
        (this.hasAttribute("data-rp-devpanel") ? PANEL_BASE : null);
      if (!base) return new DOMRect(0, 0, 0, 0);
      const [x = 0, y = 0, w = 0, h = 0] = base.split(",").map(Number);
      const [tx = 0, ty = 0] = (this.style.translate || "0px 0px")
        .split(" ")
        .map((v) => parseFloat(v));
      return new DOMRect(x + tx, y + ty, w, h);
    },
  );
}

function pointer(
  type: string,
  x: number,
  y: number,
  target: EventTarget = window,
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      button: 0,
      clientX: x,
      clientY: y,
      pointerId: 1,
    }),
  );
}

const onButton = vi.fn();

const Probe: FC = () => {
  const m = useMovable("probe");
  return (
    <>
      <MoveHomeSlot home={m.home} over={m.overHome} />
      <div
        ref={m.ref}
        data-probe=""
        data-base="900,6,40,20"
        style={{ position: "fixed", ...m.style }}
      >
        <MoveHandle {...m.handleProps} />
        <button type="button" onClick={onButton}>
          ok
        </button>
      </div>
    </>
  );
};

let host: HTMLDivElement;
let root: Root;

function mount(node: ReactNode): void {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(node));
}

const probe = () => document.querySelector<HTMLElement>("[data-probe]")!;
const handle = () =>
  document.querySelector<HTMLElement>("[data-rp-move-handle]")!;
const slot = () => document.querySelector<HTMLElement>("[data-rp-move-home]");

beforeEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  onButton.mockClear();
  vi.stubGlobal("innerWidth", 1000);
  vi.stubGlobal("innerHeight", 800);
  stubRects();
});

afterEach(() => {
  act(() => root.unmount());
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("useMovable", () => {
  it("glisser par la poignée : encart d'origine, déplacement, position mémorisée", () => {
    mount(<Probe />);
    expect(handle().getAttribute("aria-label")).toBe("Déplacer");
    expect(handle().style.touchAction).toBe("none");

    act(() => pointer("pointerdown", 910, 10, handle()));
    act(() => pointer("pointermove", 610, 210));

    const s = slot();
    expect(s).not.toBeNull();
    expect(s?.getAttribute("data-pathpicker-ignore")).not.toBeNull();
    expect(s?.style.position).toBe("fixed");
    expect(s?.style.left).toBe("900px");
    expect(s?.style.top).toBe("6px");
    expect(s?.style.borderRadius).toBe("8px");
    expect(s?.style.border).toBe("1px dashed rgba(43, 127, 255, 0.3)");
    expect(s?.style.background).toBe("rgba(59, 130, 246, 0.1)");
    expect(s?.hasAttribute("data-active")).toBe(false);
    expect(handle().style.cursor).toBe("grabbing");
    expect(probe().style.translate).toBe("-300px 200px");
    expect(document.body.style.userSelect).toBe("none");

    act(() => pointer("pointerup", 610, 210));
    expect(slot()).toBeNull();
    expect(document.body.style.userSelect).toBe("");
    expect(localStorage.getItem(positionKey("probe"))).toBe(
      '{"x":-300,"y":200}',
    );
  });

  it("sous le seuil : rien ne bouge, rien n'est stocké", () => {
    mount(<Probe />);
    act(() => pointer("pointerdown", 910, 10, handle()));
    act(() => pointer("pointermove", 912, 11));
    expect(slot()).toBeNull();
    act(() => pointer("pointerup", 912, 11));
    expect(probe().style.translate).toBe("");
    expect(localStorage.getItem(positionKey("probe"))).toBeNull();
  });

  it("reste dans la fenêtre pendant le glisser", () => {
    mount(<Probe />);
    act(() => pointer("pointerdown", 910, 10, handle()));
    act(() => pointer("pointermove", 5000, 5000));
    // droite : 1000 - 4 - 40 - 900 = 56 ; bas : 800 - 4 - 20 - 6 = 770
    expect(probe().style.translate).toBe("56px 770px");
    act(() => pointer("pointerup", 5000, 5000));
  });

  it("lâcher sur l'encart : retour animé à l'origine, position effacée", () => {
    vi.useFakeTimers();
    localStorage.setItem(positionKey("probe"), '{"x":-300,"y":200}');
    mount(<Probe />);
    expect(probe().style.translate).toBe("-300px 200px");

    act(() => pointer("pointerdown", 610, 210, handle()));
    act(() => pointer("pointermove", 905, 12));
    // Surface au-dessus de l'encart : bordure et fond plus marqués.
    expect(slot()?.hasAttribute("data-active")).toBe(true);
    expect(slot()?.style.border).toBe("1px dashed rgba(43, 127, 255, 0.5)");
    expect(slot()?.style.background).toBe("rgba(59, 130, 246, 0.2)");
    act(() => pointer("pointerup", 905, 12));

    expect(localStorage.getItem(positionKey("probe"))).toBeNull();
    expect(probe().style.translate).toBe("0px 0px");
    expect(probe().style.transition).toContain("250ms");
    act(() => vi.advanceTimersByTime(250));
    expect(probe().style.translate).toBe("");
    expect(probe().style.transition).toBe("");
  });

  it("prefers-reduced-motion : retour sans animation", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    localStorage.setItem(positionKey("probe"), '{"x":-300,"y":200}');
    mount(<Probe />);
    act(() => pointer("pointerdown", 610, 210, handle()));
    act(() => pointer("pointermove", 905, 12));
    act(() => pointer("pointerup", 905, 12));
    expect(probe().style.translate).toBe("");
    expect(probe().style.transition).toBe("");
  });

  it("position stockée hors écran au chargement : bornée", () => {
    localStorage.setItem(positionKey("probe"), '{"x":5000,"y":5000}');
    mount(<Probe />);
    expect(probe().style.translate).toBe("56px 770px");
  });

  it("position stockée invalide : place d'origine", () => {
    localStorage.setItem(positionKey("probe"), "{cassé");
    mount(<Probe />);
    expect(probe().style.translate).toBe("");
  });

  it("resize de la fenêtre : la surface est rebornée", () => {
    localStorage.setItem(positionKey("probe"), '{"x":-800,"y":300}');
    mount(<Probe />);
    expect(probe().style.translate).toBe("-800px 300px");
    vi.stubGlobal("innerHeight", 200);
    act(() => window.dispatchEvent(new Event("resize")));
    // bas : 200 - 4 - 20 - 6 = 170
    expect(probe().style.translate).toBe("-800px 170px");
  });

  it("démontage en plein glisser : listeners retirés, sélection de texte restaurée", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    mount(<Probe />);
    act(() => pointer("pointerdown", 910, 10, handle()));
    act(() => pointer("pointermove", 610, 210));
    act(() => root.unmount());
    const types = remove.mock.calls.map((c) => c[0]);
    expect(types).toEqual(
      expect.arrayContaining([
        "pointermove",
        "pointerup",
        "pointercancel",
        "resize",
      ]),
    );
    expect(document.body.style.userSelect).toBe("");
    root = createRoot(host); // unmount de afterEach sur une racine neuve
  });

  it("le bouton voisin de la poignée reste cliquable", () => {
    mount(<Probe />);
    const btn = document.querySelector<HTMLButtonElement>(
      "[data-probe] button:not([data-rp-move-handle])",
    )!;
    act(() => pointer("pointerdown", 930, 10, btn));
    act(() => pointer("pointerup", 930, 10));
    act(() => btn.click());
    expect(onButton).toHaveBeenCalledTimes(1);
    expect(slot()).toBeNull();
  });
});

describe("DevPanel déplaçable", () => {
  const panel = () =>
    document.querySelector<HTMLElement>("[data-rp-devpanel]")!;
  const header = () =>
    panel().querySelector<HTMLElement>("[data-rp-move-handle]")!;

  function mountPanel(onClose = vi.fn(), onSizeChange = vi.fn()) {
    mount(<DevPanel onClose={onClose} onSizeChange={onSizeChange} />);
    return { onClose, onSizeChange };
  }

  it("glisser l'en-tête déplace le panneau et mémorise la position", () => {
    mountPanel();
    act(() => pointer("pointerdown", 100, 90, header()));
    act(() => pointer("pointermove", 300, 190));
    expect(slot()).toBeNull(); // pas d'encart pointillé pour le panneau
    act(() => pointer("pointerup", 300, 190));
    expect(panel().style.translate).toBe("200px 100px");
    expect(localStorage.getItem(positionKey("panel"))).toBe(
      '{"x":200,"y":100}',
    );
  });

  it("lâché près de sa place d'origine : pas de retour automatique", () => {
    mountPanel();
    act(() => pointer("pointerdown", 100, 90, header()));
    act(() => pointer("pointermove", 110, 95));
    expect(slot()).toBeNull();
    act(() => pointer("pointerup", 110, 95));
    expect(panel().style.translate).toBe("10px 5px");
    expect(localStorage.getItem(positionKey("panel"))).toBe('{"x":10,"y":5}');
  });

  it("un petit mouvement sur « Fermer » reste un clic", () => {
    const { onClose } = mountPanel();
    const close = panel().querySelector<HTMLButtonElement>(
      "button[aria-label='Fermer']",
    )!;
    act(() => pointer("pointerdown", 480, 90, close));
    act(() => pointer("pointermove", 482, 91));
    act(() => pointer("pointerup", 482, 91));
    act(() => close.click());
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(slot()).toBeNull();
  });

  it("le redimensionnement suit le panneau déplacé", () => {
    localStorage.setItem(positionKey("panel"), '{"x":100,"y":50}');
    const { onSizeChange } = mountPanel();
    const corner = Array.from(
      panel().querySelectorAll<HTMLElement>("div"),
    ).find((d) => d.style.cursor === "nwse-resize")!;
    act(() => pointer("pointerdown", 700, 450, corner));
    // coin haut-gauche : 80 + 100 = 180 ; 80 + 50 = 130
    act(() => {
      window.dispatchEvent(
        new PointerEvent("pointermove", {
          clientX: 780,
          clientY: 530,
          buttons: 1,
          pointerId: 1,
        }),
      );
    });
    act(() => pointer("pointerup", 780, 530));
    expect(panel().style.width).toBe("600px");
    expect(panel().style.height).toBe("400px");
    expect(onSizeChange).toHaveBeenCalledWith({ width: 600, height: 400 });
  });
});
