import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { elementMenuItems } from "../../src/ui/element-menu-items";

const labels = (items: { label: string }[]) => items.map((i) => i.label);

describe("elementMenuItems", () => {
  let el: HTMLElement;
  let other: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = `<p class="a b">Bonjour</p><p class="c">Autre</p>`;
    [el, other] = Array.from(document.querySelectorAll<HTMLElement>("p")) as [
      HTMLElement,
      HTMLElement,
    ];
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("liste les actions communes au paquet npm et à l'extension", () => {
    const items = elementMenuItems(el, [], vi.fn(), vi.fn());
    expect(labels(items)).toEqual([
      "Copier en HTML",
      "Copier le rendu",
      "Copier les classes",
      "Copier le texte",
      "Copier le XPath",
      "Supprimer l'élément",
    ]);
    expect(items.every((i) => i.icon)).toBe(true);
  });

  it("copie les classes puis ferme le menu", () => {
    const copy = vi.fn();
    const done = vi.fn();
    const items = elementMenuItems(el, [], copy, done);
    items.find((i) => i.label === "Copier les classes")!.onClick();
    expect(copy).toHaveBeenCalledWith("a b", "Classes copiées ✓");
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("sélection qui contient l'élément : copie toute la sélection", () => {
    const copy = vi.fn();
    const items = elementMenuItems(el, [el, other], copy, vi.fn());
    items.find((i) => i.label === "Copier les classes")!.onClick();
    expect(copy).toHaveBeenCalledWith("a b\n\nc", "Classes copiées ✓ · 2");
  });

  it("sélection sans l'élément : copie l'élément seul", () => {
    const copy = vi.fn();
    const items = elementMenuItems(el, [other], copy, vi.fn());
    items.find((i) => i.label === "Copier le texte")!.onClick();
    expect(copy).toHaveBeenCalledWith("Bonjour", "Texte copié ✓");
  });

  it("supprimer : masque l'élément ; désactivé sur `body`", () => {
    const items = elementMenuItems(el, [], vi.fn(), vi.fn());
    items.find((i) => i.label === "Supprimer l'élément")!.onClick();
    expect(el.style.getPropertyValue("display")).toBe("none");
    expect(el.style.getPropertyPriority("display")).toBe("important");
    const onBody = elementMenuItems(document.body, [], vi.fn(), vi.fn());
    expect(
      onBody.find((i) => i.label === "Supprimer l'élément")!.disabled,
    ).toBe(true);
  });
});
