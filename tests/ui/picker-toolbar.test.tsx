import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PickerToolbar } from "../../src/ui/picker-toolbar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;

beforeEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

afterEach(() => {
  act(() => root.unmount());
});

function mount(active: boolean, onToggle = vi.fn()): HTMLElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() =>
    root.render(
      <PickerToolbar active={active} accent="#3b82f6" onToggle={onToggle} label="Picker" />,
    ),
  );
  return document.querySelector<HTMLElement>("[data-rp-toolbar]")!;
}

describe("PickerToolbar", () => {
  it("cadre : fixe en haut à droite, hauteur 36, fond élevé, bordure secondaire, rayon 8", () => {
    const bar = mount(false);
    expect(bar.hasAttribute("data-pathpicker-ignore")).toBe(true);
    expect(bar.style.position).toBe("fixed");
    expect(bar.style.top).toBe("8px");
    expect(bar.style.right).toBe("8px");
    expect(bar.style.height).toBe("36px");
    expect(bar.style.padding).toBe("4px");
    expect(bar.style.gap).toBe("4px");
    expect(bar.style.borderRadius).toBe("8px");
    expect(bar.style.border).toBe("1px solid rgb(58, 58, 61)");
    expect(bar.style.background).toBe("rgb(39, 39, 41)");
  });

  it("poignée, séparateur puis bouton du picker ; clic = onToggle", () => {
    const onToggle = vi.fn();
    const bar = mount(false, onToggle);
    const [handle, divider, picker] = Array.from(bar.children) as HTMLElement[];
    expect(handle?.getAttribute("aria-label")).toBe("Déplacer");
    expect(handle?.style.touchAction).toBe("none");
    expect(handle?.style.cursor).toBe("grab");
    expect(divider?.style.width).toBe("1px");
    expect(divider?.style.height).toBe("16px");
    expect(picker?.getAttribute("aria-label")).toBe("Picker");
    expect(picker?.getAttribute("aria-pressed")).toBe("false");
    act(() => picker?.click());
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("armé : bouton au fond de l'accent", () => {
    const bar = mount(true);
    const picker = bar.querySelector<HTMLElement>("[data-rp-picker]")!;
    expect(picker.getAttribute("aria-pressed")).toBe("true");
    expect(picker.style.background).toBe("rgb(59, 130, 246)");
  });
});
