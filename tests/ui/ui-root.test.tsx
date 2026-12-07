import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { RenderPickerButton } from "../../src/react";
import { isElementNode, pageToUi } from "../../src/ui/ui-root";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
  window.localStorage.clear();
  Reflect.deleteProperty(window, "frameElement");
});

describe("ui-root", () => {
  it("isElementNode : élément d'un autre document reconnu, texte et null refusés", () => {
    const other = document.implementation.createHTMLDocument("autre");
    expect(isElementNode(other.createElement("div"))).toBe(true);
    expect(isElementNode(document.createTextNode("x"))).toBe(false);
    expect(isElementNode(null)).toBe(false);
  });

  it("pageToUi : même fenêtre inchangé ; autre fenêtre décalé de la position de l'iframe (bordure comprise)", () => {
    expect(pageToUi(10, 20, window)).toEqual({ x: 10, y: 20 });
    Object.defineProperty(window, "frameElement", {
      configurable: true,
      value: { getBoundingClientRect: () => ({ left: 100, top: 300 }), clientLeft: 1, clientTop: 1 },
    });
    const parentWin = {} as Window;
    expect(pageToUi(10, 20, parentWin)).toEqual({ x: 111, y: 321 });
  });

  it("uiRoot : la barre du bas armée est montée dans uiRoot, la barre d'outils reste à sa place", () => {
    const container = document.createElement("div");
    const ui = document.createElement("div");
    document.body.append(container, ui);
    const root = createRoot(container);
    act(() => root.render(<RenderPickerButton pathname="/" useRoute={false} uiRoot={ui} />));
    act(() => container.querySelector<HTMLButtonElement>("[data-rp-picker]")?.click());

    expect(container.querySelector("[data-rp-toolbar]")).not.toBeNull();
    expect(ui.querySelector("[data-rp-settings]")).not.toBeNull();
    expect(container.querySelector("[data-rp-settings]")).toBeNull();

    act(() => root.unmount());
  });
});
