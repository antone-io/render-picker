import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RenderPickerButton } from "../../src/react";
import { SearchPopover } from "../../src/ui/search/popover";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML =
    '<div class="card a"></div><div class="card a"></div><div class="card b"></div>' +
    '<section data-component="Hero"><span class="badge">x</span></section>';
});

afterEach(() => {
  act(() => root.unmount());
  vi.restoreAllMocks();
});

function mount(onClose = vi.fn()) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(<SearchPopover onClose={onClose} />));
  const box = document.querySelector<HTMLElement>("[data-rp-search-popover]")!;
  const input = box.querySelector<HTMLInputElement>("input[role='searchbox']")!;
  return { box, input, onClose };
}

/** Saisie dans l'input contrôlé (setter natif + événement `input`). */
function type(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

const counter = () =>
  document.querySelector("[data-rp-search-counter]")?.textContent ?? null;
const rows = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[role='option']"));
const arrow = (label: string) =>
  document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

describe("SearchPopover", () => {
  it("un seul bloc : poignée, loupe, champ, flèches dans la ligne ; liste cachée à vide", () => {
    const { box, input } = mount();
    expect(box.hasAttribute("data-pathpicker-ignore")).toBe(true);
    expect(box.style.width).toBe("360px");
    expect(input.placeholder).toBe("Rechercher un élément");
    expect(box.querySelector("[data-rp-move-handle]")).not.toBeNull();
    // Flèches dans le bloc, pas de boîte séparée en `absolute`.
    expect(box.contains(arrow("Occurrence précédente"))).toBe(true);
    expect(box.contains(arrow("Occurrence suivante"))).toBe(true);
    expect(box.querySelector("[style*='absolute']")).toBeNull();
    // Requête vide : pas de compteur, pas de liste, pas de ligne d'aide, flèches inertes.
    expect(counter()).toBeNull();
    expect(box.querySelector("[role='listbox']")).toBeNull();
    expect(box.textContent).not.toContain("Rechercher par tag");
    expect(arrow("Occurrence suivante").disabled).toBe(true);
  });

  it("requête : compteur 1/N dans la ligne, une ligne par groupe avec son nombre", () => {
    const { box, input } = mount();
    type(input, ".card");
    expect(counter()).toBe("1/2");
    const list = box.querySelector("[role='listbox']")!;
    expect(list).not.toBeNull();
    expect(rows().map((r) => r.textContent)).toEqual([
      "div.card.a2",
      "div.card.b1",
    ]);
    expect(rows()[0]!.getAttribute("aria-selected")).toBe("true");
    expect(arrow("Occurrence suivante").disabled).toBe(false);
  });

  it("flèches ‹ › cyclent dans le groupe actif", () => {
    const { input } = mount();
    type(input, ".card");
    act(() => arrow("Occurrence suivante").click());
    expect(counter()).toBe("2/2");
    act(() => arrow("Occurrence suivante").click());
    expect(counter()).toBe("1/2");
  });

  it("↑/↓ passent d'une suggestion à l'autre, en boucle", () => {
    const { input } = mount();
    type(input, ".card");
    const selected = () =>
      rows().findIndex((r) => r.getAttribute("aria-selected") === "true");
    const key = (k: string) =>
      act(() => {
        input.dispatchEvent(
          new KeyboardEvent("keydown", { key: k, bubbles: true }),
        );
      });
    const n = rows().length;
    expect(n).toBeGreaterThan(1);
    expect(selected()).toBe(0);
    key("ArrowDown");
    expect(selected()).toBe(1);
    expect(counter()).toMatch(/^1\//);
    key("ArrowUp");
    key("ArrowUp");
    expect(selected()).toBe(n - 1);
  });

  it("seules les occurrences de la suggestion active sont surlignées (clavier compris)", () => {
    const { input } = mount();
    type(input, ".card");
    const visibleRects = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>("[data-rp-search-ui]"),
      ).filter((el) => el.style.display === "block").length;
    const counts = rows().map((r) => Number(r.lastElementChild?.textContent));
    expect(visibleRects()).toBe(counts[0]);
    act(() => {
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
      );
    });
    expect(visibleRects()).toBe(counts[1]);
  });

  it("Entrée localise l'occurrence courante, puis avance ; Maj+Entrée recule", () => {
    const scroll = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      value: scroll,
      configurable: true,
      writable: true,
    });
    const { input } = mount();
    type(input, ".card");
    const enter = (shiftKey = false) =>
      act(() => {
        input.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Enter",
            shiftKey,
            bubbles: true,
          }),
        );
      });
    enter();
    expect(counter()).toBe("1/2");
    enter();
    expect(counter()).toBe("2/2");
    enter(true);
    expect(counter()).toBe("1/2");
    // Les lignes de la liste défilent aussi (ligne active visible) : on ne compte que la page.
    const onPage = scroll.mock.contexts.filter((el) =>
      (el as HTMLElement).classList.contains("card"),
    );
    expect(onPage).toHaveLength(3);
    delete (HTMLElement.prototype as { scrollIntoView?: unknown })
      .scrollIntoView;
  });

  it("aucun résultat : compteur 0 atténué, pas de liste ni de texte « Aucun résultat »", () => {
    const { box, input } = mount();
    type(input, ".zzz");
    expect(counter()).toBe("0");
    expect(box.querySelector("[role='listbox']")).toBeNull();
    expect(box.textContent).not.toContain("Aucun résultat");
    expect(arrow("Occurrence précédente").disabled).toBe(true);
  });

  it("recherche par composant : trouve l'élément, sans afficher le nom du composant", () => {
    const { box, input } = mount();
    type(input, "Hero");
    expect(counter()).toBe("1/1");
    expect(rows().map((r) => r.textContent)).toEqual(["section1"]);
    expect(box.textContent).not.toContain("Hero");
  });

  it("clic sur une ligne : défile jusqu'à l'élément, sans changer la requête ; re-clic = suivant", () => {
    const scroll = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      value: scroll,
      configurable: true,
      writable: true,
    });
    const { input } = mount();
    type(input, ".card");
    const scrolledTo = () =>
      scroll.mock.contexts.filter((el) =>
        (el as HTMLElement).classList.contains("card"),
      );

    act(() => rows()[1]!.click());
    expect(input.value).toBe(".card");
    expect(rows()[1]!.getAttribute("aria-selected")).toBe("true");
    expect(counter()).toBe("1/1");
    expect((scrolledTo().at(-1) as HTMLElement).classList.contains("b")).toBe(
      true,
    );

    act(() => rows()[0]!.click());
    expect(counter()).toBe("1/2");
    act(() => rows()[0]!.click());
    expect(counter()).toBe("2/2");
    expect(scrolledTo()).toHaveLength(3);
    delete (HTMLElement.prototype as { scrollIntoView?: unknown })
      .scrollIntoView;
  });

  it("Ctrl+Z revient à la requête précédente", () => {
    const { input } = mount();
    type(input, ".card");
    type(input, ".card.b");
    act(() => {
      input.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "z",
          ctrlKey: true,
          bubbles: true,
        }),
      );
    });
    expect(input.value).toBe(".card");
  });

  it("clic dans le bloc ne ferme pas ; clic droit ou avec modificateur dehors ferme", () => {
    const { onClose } = mount();
    act(() => {
      arrow("Occurrence suivante").dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true }),
      );
    });
    expect(onClose).not.toHaveBeenCalled();
    act(() => {
      document.body.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, button: 2 }),
      );
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => {
      document.body.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, ctrlKey: true }),
      );
    });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("SearchPopover : menu ⋯ d'une ligne", () => {
  let writeText: ReturnType<typeof vi.fn>;
  let scroll: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    scroll = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      value: scroll,
      configurable: true,
      writable: true,
    });
    document.querySelectorAll(".card")[0]!.textContent = "Alpha";
    document.querySelectorAll(".card")[1]!.textContent = "Beta";
    document.querySelectorAll(".card")[2]!.textContent = "Gamma";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete (HTMLElement.prototype as { scrollIntoView?: unknown })
      .scrollIntoView;
  });

  const dots = () =>
    Array.from(
      document.querySelectorAll<HTMLButtonElement>('button[aria-label="Actions"]'),
    );
  const menuEl = () => document.querySelector<HTMLElement>("[data-rp-contextmenu]:not(button)");
  const item = (label: string) =>
    Array.from(menuEl()?.querySelectorAll("button") ?? []).find(
      (b) => b.textContent === label,
    );
  const scrolledOnPage = () =>
    scroll.mock.contexts.filter((el) =>
      (el as HTMLElement).classList.contains("card"),
    );

  it("un bouton ⋯ par ligne, visible sur la ligne active seulement (place gardée)", () => {
    const { input } = mount();
    type(input, ".card");
    expect(dots()).toHaveLength(rows().length);
    expect(dots()[0]!.style.opacity).toBe("1");
    expect(dots()[1]!.style.opacity).toBe("0");
    act(() => {
      rows()[1]!.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    });
    expect(dots()[1]!.style.opacity).toBe("1");
  });

  it("clic sur ⋯ : ouvre le menu sans défiler, sans changer la requête ni fermer", () => {
    const { input, onClose } = mount();
    type(input, ".card");
    act(() => {
      dots()[1]!.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
      dots()[1]!.click();
    });
    expect(menuEl()).not.toBeNull();
    expect(menuEl()!.hasAttribute("data-rp-search-ui")).toBe(true);
    expect(input.value).toBe(".card");
    expect(rows()[1]!.getAttribute("aria-selected")).toBe("true");
    expect(scrolledOnPage()).toHaveLength(0);
    // Clic dans le menu : la recherche reste ouverte.
    act(() => {
      item("Copier le XPath")!.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true }),
      );
    });
    expect(onClose).not.toHaveBeenCalled();
    // Re-clic sur le même ⋯ : referme.
    act(() => {
      dots()[1]!.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
      dots()[1]!.click();
    });
    expect(menuEl()).toBeNull();
  });

  it("clic droit sur une ligne : ouvre le même menu, au curseur", () => {
    const { input } = mount();
    type(input, ".card");
    act(() => {
      rows()[0]!.dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 50 }),
      );
    });
    expect(menuEl()).not.toBeNull();
    expect(menuEl()!.style.left).toBe("40px");
    expect(item("Copier le contexte")).toBeDefined();
  });

  it("copies : texte, sélecteur, contexte de l'occurrence courante ; menu fermé, toast", () => {
    const onCopied = vi.fn();
    const host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(<SearchPopover onClose={vi.fn()} pathname="/demo" onCopied={onCopied} />));
    const input = document.querySelector<HTMLInputElement>("input[role='searchbox']")!;
    type(input, ".card");
    // 2e occurrence de div.card.a devient courante.
    act(() => arrow("Occurrence suivante").click());
    const open = () => act(() => dots()[0]!.click());

    open();
    act(() => item("Copier le texte")!.click());
    expect(writeText).toHaveBeenLastCalledWith("Beta");
    expect(onCopied).toHaveBeenLastCalledWith("Texte copié ✓");
    expect(menuEl()).toBeNull();
    expect(document.querySelector("[data-rp-search-popover]")).not.toBeNull();

    open();
    act(() => item("Copier le sélecteur")!.click());
    expect(writeText).toHaveBeenLastCalledWith("div.card.a");

    open();
    act(() => item("Copier le contexte")!.click());
    const ctx = writeText.mock.lastCall![0] as string;
    expect(ctx).toContain("[renderPicker]");
    expect(ctx).toContain("/demo");
    expect(ctx).toContain("/html/body/div[2]");
    expect(ctx).toContain("Beta");

    open();
    act(() => item("Copier le contexte de tous (2)")!.click());
    const all = writeText.mock.lastCall![0] as string;
    expect(all).toContain("Alpha");
    expect(all).toContain("Beta");
    expect(onCopied).toHaveBeenLastCalledWith("Copié ✓ · 2");
  });

  it("« de tous (N) » absent pour un groupe de 1 ; pas d'« Ouvrir dans l'éditeur » sans resolver", () => {
    const { input } = mount();
    type(input, ".card");
    act(() => dots()[1]!.click());
    expect(
      Array.from(menuEl()!.querySelectorAll("button")).some((b) =>
        b.textContent?.startsWith("Copier le contexte de tous"),
      ),
    ).toBe(false);
    expect(item("Ouvrir dans l'éditeur")).toBeUndefined();
  });
});

describe("SearchPopover : clic sur la page", () => {
  it("clic sur un élément : ses classes deviennent la requête, la recherche reste ouverte", () => {
    const { input, onClose } = mount();
    type(input, "section");
    const b = document.querySelector<HTMLElement>(".card.b")!;
    act(() => {
      b.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, cancelable: true }));
    });
    expect(input.value).toBe(".card.b");
    expect(onClose).not.toHaveBeenCalled();
    expect(counter()).toBe("1/1");
    expect(document.activeElement).toBe(input);
    // Ctrl+Z revient à la requête d'avant.
    act(() => {
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true }),
      );
    });
    expect(input.value).toBe("section");
  });

  it("élément sans classe : son tag", () => {
    const { input } = mount();
    act(() => {
      document
        .querySelector("section")!
        .dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, cancelable: true }));
    });
    expect(input.value).toBe("section");
  });

  it("lien : l'action native est empêchée", () => {
    const a = document.createElement("a");
    a.href = "#ailleurs";
    a.className = "link";
    document.body.appendChild(a);
    const { input } = mount();
    const down = new MouseEvent("pointerdown", { bubbles: true, cancelable: true });
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      a.dispatchEvent(down);
      a.dispatchEvent(click);
    });
    expect(down.defaultPrevented).toBe(true);
    expect(click.defaultPrevented).toBe(true);
    expect(window.location.hash).not.toBe("#ailleurs");
    expect(input.value).toBe(".link");
  });

});

describe("SearchPopover : clic à travers les surbrillances", () => {
  /** Boîte englobante figée (jsdom ne fait pas de layout). */
  const box = (el: Element, left: number, top: number, width: number, height: number) => {
    const r = { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top };
    el.getBoundingClientRect = () => ({ ...r, toJSON: () => r }) as DOMRect;
    el.getClientRects = () => [el.getBoundingClientRect()] as unknown as DOMRectList;
  };
  /**
   * Hit-test natif simulé : l'élément le plus haut qui contient le point et accepte le
   * pointeur (`pointer-events` autre que `none`), comme `elementFromPoint`. Ordre : UI
   * render-picker (rects de surbrillance compris) au-dessus de la page, enfant avant parent.
   */
  const stubHitTest = (page: Element[]) => {
    const within = (el: Element, x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    const rectAt = (el: HTMLElement) => {
      const left = parseFloat(el.style.left);
      const top = parseFloat(el.style.top);
      box(el, left, top, parseFloat(el.style.width), parseFloat(el.style.height));
    };
    document.elementFromPoint = (x: number, y: number) => {
      const rects = Array.from(document.querySelectorAll<HTMLElement>("[data-rp-search-ui]"))
        .filter((r) => r.style.display === "block" && r.style.pointerEvents !== "none");
      rects.forEach(rectAt);
      return [...rects, ...page].find((el) => within(el, x, y)) ?? null;
    };
  };
  /** Geste complet sur ce que le hit-test vise au point (x, y). */
  const press = (x: number, y: number, init: MouseEventInit = {}) => {
    const target = document.elementFromPoint(x, y)!;
    const opts = { bubbles: true, cancelable: true, clientX: x, clientY: y, ...init };
    act(() => {
      target.dispatchEvent(new MouseEvent("pointerdown", opts));
      target.dispatchEvent(new MouseEvent("mousedown", opts));
      target.dispatchEvent(new MouseEvent("pointerup", opts));
      target.dispatchEvent(new MouseEvent("mouseup", opts));
      target.dispatchEvent(new MouseEvent(init.button === 2 ? "contextmenu" : "click", opts));
    });
  };

  let parent: HTMLElement;
  let child: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '<div class="box p"><span class="kid">x</span></div>';
    parent = document.querySelector<HTMLElement>(".box")!;
    child = document.querySelector<HTMLElement>(".kid")!;
    box(parent, 0, 0, 200, 100);
    box(child, 10, 10, 50, 20);
    stubHitTest([child, parent]);
  });

  afterEach(() => {
    delete (document as { elementFromPoint?: unknown }).elementFromPoint;
  });

  it("clic sur un enfant après un clic sur son parent : classes de l'enfant", () => {
    const { input } = mount();
    press(150, 80);
    expect(input.value).toBe(".box.p");
    // Le rect du parent recouvre maintenant l'enfant : le clic doit quand même viser l'enfant.
    press(20, 15);
    expect(input.value).toBe(".kid");
    // Retour sur le parent hors de l'enfant.
    press(150, 80);
    expect(input.value).toBe(".box.p");
  });

  it("clic droit sur une surbrillance : menu de l'élément le plus profond", () => {
    const onContextMenuElement = vi.fn();
    const host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() =>
      root.render(<SearchPopover onClose={vi.fn()} onContextMenuElement={onContextMenuElement} />),
    );
    const input = document.querySelector<HTMLInputElement>("input[role='searchbox']")!;
    type(input, ".box");
    press(20, 15, { button: 2 });
    expect(onContextMenuElement).toHaveBeenCalledTimes(1);
    expect(onContextMenuElement.mock.calls[0]![0]).toBe(child);
  });

  it("fermeture : clics et clic droit rendus à la page, couche de surbrillance retirée", () => {
    const { input } = mount();
    type(input, ".box");
    act(() => root.unmount());
    root = createRoot(document.createElement("div"));
    expect(document.querySelector("[data-rp-search-ui]")).toBeNull();
    const down = new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 20, clientY: 15 });
    const menu = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 20, clientY: 15 });
    child.dispatchEvent(down);
    child.dispatchEvent(menu);
    expect(down.defaultPrevented).toBe(false);
    expect(menu.defaultPrevented).toBe(false);
  });

  it("l'UI render-picker n'est jamais visée", () => {
    const { box: popover, input } = mount();
    type(input, ".box");
    act(() => {
      popover.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 20, clientY: 15 }),
      );
    });
    expect(input.value).toBe(".box");
  });
});

describe("Échap avec le menu ⋯ ouvert", () => {
  it("1er Échap ferme le menu, 2e Échap ferme la recherche", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(<RenderPickerButton pathname="/" useRoute={false} />));
    const ctrlF = (timeStamp: number) => {
      const e = new KeyboardEvent("keydown", { key: "f", ctrlKey: true, bubbles: true });
      Object.defineProperty(e, "timeStamp", { value: timeStamp, configurable: true });
      window.dispatchEvent(e);
    };
    act(() => ctrlF(0));
    act(() => ctrlF(100));
    const input = document.querySelector<HTMLInputElement>("input[role='searchbox']")!;
    type(input, ".card");
    act(() =>
      document.querySelector<HTMLButtonElement>('button[aria-label="Actions"]')!.click(),
    );
    const menu = () => document.querySelector("[data-rp-contextmenu]:not(button)");
    const popover = () => document.querySelector("[data-rp-search-popover]");
    const esc = () =>
      act(() => {
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      });
    expect(menu()).not.toBeNull();
    esc();
    expect(menu()).toBeNull();
    expect(popover()).not.toBeNull();
    esc();
    expect(popover()).toBeNull();
  });
});
