import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { initSearchPageClick } from "../../src/core/search/page-click";

let stop: () => void = () => {};

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML =
    '<a href="#x" class="link"><b class="kid">lien</b></a>' +
    '<div data-pathpicker-ignore=""><button id="ui">ui</button></div>' +
    '<div data-rp-search-ui=""><span id="rect"></span></div>';
});

afterEach(() => {
  stop();
  stop = () => {};
  delete (document as { elementFromPoint?: unknown }).elementFromPoint;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const down = (el: Element, init: MouseEventInit = {}) => {
  const e = new MouseEvent("pointerdown", { bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e;
};

const menu = (el: Element) => {
  const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 4, clientY: 6 });
  el.dispatchEvent(e);
  return e;
};

describe("initSearchPageClick", () => {
  it("clic gauche sur la page : callback + geste avalé (pas d'action native ni de clic-hors)", () => {
    const onElement = vi.fn();
    const outside = vi.fn();
    document.addEventListener("pointerdown", outside, true);
    stop = initSearchPageClick({ onElement });
    const link = document.querySelector(".link")!;
    const e = down(link);
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(click);
    expect(onElement).toHaveBeenCalledWith(link);
    expect(e.defaultPrevented).toBe(true);
    expect(click.defaultPrevented).toBe(true);
    expect(outside).not.toHaveBeenCalled();
    // Le clic suivant n'est plus avalé que s'il suit un nouveau pointerdown.
    const later = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(later);
    expect(later.defaultPrevented).toBe(false);
    document.removeEventListener("pointerdown", outside, true);
  });

  it("vise l'élément du hit-test (le plus profond sous le pointeur), pas la cible de l'event", () => {
    const onElement = vi.fn();
    const kid = document.querySelector(".kid")!;
    document.elementFromPoint = () => kid;
    stop = initSearchPageClick({ onElement });
    down(document.querySelector(".link")!);
    expect(onElement).toHaveBeenCalledWith(kid);
  });

  it("hit-test sur l'UI render-picker : rien", () => {
    const onElement = vi.fn();
    document.elementFromPoint = () => document.getElementById("ui");
    stop = initSearchPageClick({ onElement });
    expect(down(document.querySelector(".link")!).defaultPrevented).toBe(false);
    expect(onElement).not.toHaveBeenCalled();
  });

  it("hors surbrillance : clic droit, modificateur, UI render-picker = rien (le clic-hors ferme)", () => {
    const onElement = vi.fn();
    const onContextMenu = vi.fn();
    stop = initSearchPageClick({ onElement, onContextMenu, covers: () => false });
    const link = document.querySelector(".link")!;
    expect(down(link, { button: 2 }).defaultPrevented).toBe(false);
    expect(menu(link).defaultPrevented).toBe(false);
    expect(down(link, { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(down(link, { altKey: true }).defaultPrevented).toBe(false);
    expect(down(document.getElementById("ui")!).defaultPrevented).toBe(false);
    expect(down(document.getElementById("rect")!).defaultPrevented).toBe(false);
    expect(onElement).not.toHaveBeenCalled();
    expect(onContextMenu).not.toHaveBeenCalled();
  });

  it("sur une surbrillance : clic droit = menu de l'élément visé, clic-hors bloqué", () => {
    const onContextMenu = vi.fn();
    const outside = vi.fn();
    document.addEventListener("pointerdown", outside, true);
    const kid = document.querySelector(".kid")!;
    document.elementFromPoint = () => kid;
    stop = initSearchPageClick({ onElement: vi.fn(), onContextMenu, covers: () => true });
    const link = document.querySelector(".link")!;
    down(link, { button: 2 });
    expect(outside).not.toHaveBeenCalled();
    expect(menu(link).defaultPrevented).toBe(true);
    expect(onContextMenu).toHaveBeenCalledWith(kid, { x: 4, y: 6 });
    document.removeEventListener("pointerdown", outside, true);
  });

  it("sur une surbrillance : Ctrl/Alt+clic → éditeur (usage / source), sinon remplit", () => {
    const onElement = vi.fn();
    const onEditor = vi.fn(() => true);
    const kid = document.querySelector(".kid")!;
    document.elementFromPoint = () => kid;
    stop = initSearchPageClick({ onElement, onEditor, covers: () => true });
    const link = document.querySelector(".link")!;
    expect(down(link, { ctrlKey: true }).defaultPrevented).toBe(true);
    down(link, { altKey: true });
    expect(onEditor.mock.calls).toEqual([
      [kid, "usage"],
      [kid, "source"],
    ]);
    expect(onElement).not.toHaveBeenCalled();
    // Pas de resolver éditeur : le geste remplit la requête.
    onEditor.mockReturnValue(false);
    down(link, { altKey: true });
    expect(onElement).toHaveBeenCalledWith(kid);
  });

  it("avalage borné dans le temps (SWALLOW_MS)", () => {
    vi.useFakeTimers();
    stop = initSearchPageClick({ onElement: () => {} });
    const link = document.querySelector(".link")!;
    down(link);
    vi.advanceTimersByTime(1000);
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(false);
  });

  it("dispose : listeners retirés (clic et clic droit)", () => {
    const onElement = vi.fn();
    const onContextMenu = vi.fn();
    stop = initSearchPageClick({ onElement, onContextMenu, covers: () => true });
    stop();
    stop = () => {};
    const link = document.querySelector(".link")!;
    expect(down(link).defaultPrevented).toBe(false);
    expect(menu(link).defaultPrevented).toBe(false);
    expect(onElement).not.toHaveBeenCalled();
    expect(onContextMenu).not.toHaveBeenCalled();
  });
});
