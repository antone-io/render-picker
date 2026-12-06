import { afterEach, describe, expect, it, vi } from "vitest";

import { HIGHLIGHT_Z, OVERLAY_Z } from "../../src/core/inspector/constants/picker";
import { createSearchHighlight } from "../../src/core/search/highlight";

const RECT_SELECTOR = "[data-pathpicker-ignore] > [data-rp-search-ui]";

afterEach(() => {
  document.documentElement.innerHTML = "";
  window.localStorage.clear();
});

function makeEl(): HTMLElement {
  const el = document.createElement("div");
  document.body.appendChild(el);
  (el as unknown as { scrollIntoView?: unknown }).scrollIntoView = () => {};
  return el;
}

describe("createSearchHighlight", () => {
  it("attache une couche fixe ignorée par le picker", () => {
    const hl = createSearchHighlight();
    const layer = document.querySelector<HTMLElement>("[data-pathpicker-ignore]");
    expect(layer).not.toBeNull();
    expect(layer!.style.position).toBe("fixed");
    expect(layer!.style.zIndex).toBeTruthy();
    hl.destroy();
    expect(document.querySelector("[data-pathpicker-ignore]")).toBeNull();
  });

  it("update : un rect par résultat, style de survol (fond translucide)", () => {
    const hl = createSearchHighlight();
    hl.update([makeEl(), makeEl()]);

    const rects = Array.from(
      document.querySelectorAll<HTMLElement>(RECT_SELECTOR),
    );
    expect(rects).toHaveLength(2);
    expect(rects[0]!.style.background).toBe("rgba(59, 130, 246, 0.15)");
    expect(rects[0]!.style.display).toBe("block");
    hl.destroy();
  });

  it("setFilter : survol d'une ligne → SEULES ces occurrences visibles", () => {
    const hl = createSearchHighlight();
    hl.update([makeEl(), makeEl(), makeEl()]);
    const rects = () =>
      Array.from(document.querySelectorAll<HTMLElement>(RECT_SELECTOR));

    hl.setFilter([1]);
    const visible = rects().filter((r) => r.style.display === "block");
    expect(visible).toHaveLength(1);
    expect(visible[0]).toBe(rects()[1]);

    hl.setFilter(null);
    expect(rects().filter((r) => r.style.display === "block")).toHaveLength(3);

    hl.setFilter([0, 2]);
    expect(rects()[1]!.style.display).toBe("none");
    expect(rects()[0]!.style.display).toBe("block");
    expect(rects()[2]!.style.display).toBe("block");
    hl.destroy();
  });

  it("setActive : indices multiples nets (sélection de groupe)", () => {
    const hl = createSearchHighlight();
    hl.update([makeEl(), makeEl(), makeEl()]);
    hl.setActive([0, 2]);

    const rects = Array.from(
      document.querySelectorAll<HTMLElement>(RECT_SELECTOR),
    );
    expect(rects[0]!.style.background).toBe("rgba(59, 130, 246, 0.24)");
    expect(rects[1]!.style.background).toBe("rgba(59, 130, 246, 0.15)");
    expect(rects[2]!.style.background).toBe("rgba(59, 130, 246, 0.24)");
    hl.destroy();
  });

  it("update réinitialise le filtre (tous les rects reviennent)", () => {
    const hl = createSearchHighlight();
    hl.update([makeEl(), makeEl()]);
    hl.setFilter([0]);
    hl.update([makeEl(), makeEl()]);
    const rects = Array.from(document.querySelectorAll<HTMLElement>(RECT_SELECTOR));
    expect(rects.every((r) => r.style.display === "block")).toBe(true);
    hl.destroy();
  });

  it("update réutilise les rects (pas de duplication au refetch)", () => {
    const hl = createSearchHighlight();
    hl.update([makeEl(), makeEl(), makeEl()]);
    hl.update([makeEl(), makeEl()]);

    const rects = Array.from(
      document.querySelectorAll<HTMLElement>(RECT_SELECTOR),
    );
    expect(rects).toHaveLength(3);
    expect(rects[2]!.style.display).toBe("none");
    hl.destroy();
  });

  it("clear : plus aucun rect visible, la couche reste", () => {
    const hl = createSearchHighlight();
    hl.update([makeEl()]);
    hl.clear();

    expect(document.querySelector<HTMLElement>("[data-pathpicker-ignore]")).not.toBeNull();
    const rects = Array.from(
      document.querySelectorAll<HTMLElement>(RECT_SELECTOR),
    );
    expect(rects.every((r) => r.style.display === "none")).toBe(true);
    hl.destroy();
  });

  it("destroy : arrête la boucle rAF (plus de redraw)", async () => {
    const rafSpy = vi.spyOn(window, "requestAnimationFrame");
    const hl = createSearchHighlight();
    hl.update([makeEl()]);
    hl.destroy();
    const atDestroy = rafSpy.mock.calls.length;
    await new Promise((r) => setTimeout(r, 20));
    expect(rafSpy.mock.calls.length).toBe(atDestroy);
  });

  it("rects jamais interactifs : le pointeur les traverse, pas de tooltip propre", () => {
    const hl = createSearchHighlight();
    hl.update([makeEl(), makeEl()]);
    const layer = document.querySelector<HTMLElement>("[data-pathpicker-ignore]")!;
    const rects = Array.from(document.querySelectorAll<HTMLElement>(RECT_SELECTOR));
    expect(rects.every((r) => r.style.pointerEvents === "none")).toBe(true);
    // Que des rects dans la couche : la tooltip est celle du survol de l'inspecteur.
    expect(layer.children).toHaveLength(2);
    hl.destroy();
  });

  it("couche sous l'overlay de survol de l'inspecteur (HIGHLIGHT_Z < OVERLAY_Z)", () => {
    const hl = createSearchHighlight();
    const layer = document.querySelector<HTMLElement>("[data-pathpicker-ignore]")!;
    expect(Number(layer.style.zIndex)).toBe(HIGHLIGHT_Z);
    expect(HIGHLIGHT_Z).toBeLessThan(OVERLAY_Z);
    hl.destroy();
  });

  it("covers : vrai sur un rect visible seulement (filtre et clear compris)", () => {
    const hl = createSearchHighlight();
    const a = makeEl();
    const b = makeEl();
    a.getBoundingClientRect = () =>
      ({ top: 0, left: 0, right: 100, bottom: 50, width: 100, height: 50 }) as DOMRect;
    b.getBoundingClientRect = () =>
      ({ top: 200, left: 0, right: 100, bottom: 250, width: 100, height: 50 }) as DOMRect;
    hl.update([a, b]);
    expect(hl.covers(10, 10)).toBe(true);
    expect(hl.covers(10, 210)).toBe(true);
    expect(hl.covers(10, 120)).toBe(false);
    hl.setFilter([0]);
    expect(hl.covers(10, 210)).toBe(false);
    hl.clear();
    expect(hl.covers(10, 10)).toBe(false);
    hl.destroy();
  });
});
