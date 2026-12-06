import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { IconButton } from "../../src/ui/icon-button";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;

function mount(node: React.ReactNode): HTMLButtonElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(node));
  return host.querySelector("button")!;
}

function fire(el: Element, type: string): void {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, button: 0 }));
}

beforeEach(() => {
  document.body.innerHTML = "";
});

afterEach(() => {
  act(() => root.unmount());
  vi.restoreAllMocks();
});

describe("IconButton", () => {
  it("repos : carré 24 px transparent, icône grise, rayon 4", () => {
    const b = mount(<IconButton aria-label="x">i</IconButton>);
    expect(b.type).toBe("button");
    expect(b.style.width).toBe("24px");
    expect(b.style.height).toBe("24px");
    expect(b.style.borderRadius).toBe("4px");
    expect(b.style.background).toBe("transparent");
    expect(b.style.color).toBe("rgb(161, 161, 170)");
  });

  it("survol : fond survol et icône blanche, handlers de l'appelant conservés", () => {
    const onEnter = vi.fn();
    const b = mount(
      <IconButton aria-label="x" onMouseEnter={onEnter}>
        i
      </IconButton>,
    );
    act(() => b.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })));
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(b.style.background).toBe("rgb(46, 46, 49)");
    expect(b.style.color).toBe("rgb(255, 255, 255)");
    act(() =>
      b.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, relatedTarget: document.body })),
    );
    expect(b.style.background).toBe("transparent");
  });

  it("actif : fond survol, ou fond plein avec `activeColor`", () => {
    const b = mount(
      <IconButton aria-label="x" active>
        i
      </IconButton>,
    );
    expect(b.style.background).toBe("rgb(46, 46, 49)");
    act(() =>
      root.render(
        <IconButton aria-label="x" active activeColor="#3b82f6">
          i
        </IconButton>,
      ),
    );
    expect(b.style.background).toBe("rgb(59, 130, 246)");
    expect(b.style.color).toBe("rgb(255, 255, 255)");
  });

  it("appui : rétréci à 0.9, relâché : taille normale ; onPointerDown transmis", () => {
    const onDown = vi.fn();
    const b = mount(
      <IconButton aria-label="x" onPointerDown={onDown}>
        i
      </IconButton>,
    );
    act(() => fire(b, "pointerdown"));
    expect(onDown).toHaveBeenCalledTimes(1);
    expect(b.style.transform).toBe("scale(0.9)");
    act(() => fire(b, "pointerup"));
    expect(b.style.transform).toBe("");
  });

  it("focus clavier : anneau de focus, retiré au blur", () => {
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (
      this: Element,
      sel: string,
    ) {
      return sel === ":focus-visible";
    });
    const b = mount(<IconButton aria-label="x">i</IconButton>);
    act(() => b.focus());
    expect(b.style.boxShadow).toContain("rgba(96,165,250,0.8)");
    act(() => b.blur());
    expect(b.style.boxShadow).toBe("none");
  });
});
