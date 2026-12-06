import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ContextMenu } from "../../src/ui/context-menu";

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  document.body.innerHTML = "";
  host = document.createElement("div");
  // Parent déplacé : `translate` en fait le repère des enfants `position: fixed`.
  host.style.translate = "200px 100px";
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("ContextMenu", () => {
  it("rendu dans `document.body`, hors d'un parent déplacé, à la position du clic", () => {
    const el = document.createElement("span");
    document.body.appendChild(el);
    act(() =>
      root.render(
        <ContextMenu
          at={{ el, x: 40, y: 50 }}
          onClose={vi.fn()}
          items={[{ label: "Copier", onClick: vi.fn() }]}
        />,
      ),
    );
    const menu = document.querySelector<HTMLElement>("[data-rp-contextmenu]");
    expect(menu).not.toBeNull();
    expect(menu!.parentElement).toBe(document.body);
    expect(host.contains(menu)).toBe(false);
    expect(menu!.style.left).toBe("40px");
    expect(menu!.style.top).toBe("50px");
  });
});
