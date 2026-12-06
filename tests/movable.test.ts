import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  clampOffset,
  clearOffset,
  exceedsThreshold,
  isOverHome,
  isZeroOffset,
  loadOffset,
  parseOffset,
  positionKey,
  prefersReducedMotion,
  saveOffset,
} from "../src/core/movable";

const viewport = { width: 1000, height: 800 };
const home = { x: 900, y: 6, width: 40, height: 20 };

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("clampOffset", () => {
  it("laisse passer un décalage qui garde la surface dans la fenêtre", () => {
    expect(clampOffset({ x: -300, y: 200 }, home, viewport, 4)).toEqual({ x: -300, y: 200 });
  });

  it("borne à droite et en bas (marge comprise)", () => {
    // droite : 1000 - 4 - 40 = 956 → offset 56 ; bas : 800 - 4 - 20 = 776 → offset 770
    expect(clampOffset({ x: 500, y: 5000 }, home, viewport, 4)).toEqual({ x: 56, y: 770 });
  });

  it("borne à gauche et en haut (marge comprise)", () => {
    expect(clampOffset({ x: -5000, y: -5000 }, home, viewport, 4)).toEqual({ x: -896, y: -2 });
  });

  it("surface plus grande que la fenêtre : collée au bord de départ", () => {
    const big = { x: 0, y: 0, width: 2000, height: 1000 };
    expect(clampOffset({ x: 300, y: 300 }, big, viewport, 4)).toEqual({ x: 4, y: 4 });
  });
});

describe("isOverHome", () => {
  it("vrai quand la surface couvre l'encart", () => {
    expect(isOverHome({ ...home, x: home.x + 5, y: home.y + 3 }, home, 0, 0.6)).toBe(true);
  });

  it("tolérance autour de l'encart", () => {
    const rect = { ...home, x: home.x + 20, y: home.y + 10 };
    // sans tolérance : 20 × 10 sur 40 × 20 = 25 %
    expect(isOverHome(rect, home, 0, 0.6)).toBe(false);
    // avec 12 px : 32 × 20 = 80 %
    expect(isOverHome(rect, home, 12, 0.6)).toBe(true);
  });

  it("ratio indépendant de la taille : un grand panneau décalé de moitié n'est pas au-dessus", () => {
    const panel = { x: 80, y: 80, width: 420, height: 320 };
    expect(isOverHome({ ...panel, x: 280, y: 180 }, panel, 12, 0.6)).toBe(false);
    expect(isOverHome({ ...panel, x: 140, y: 120 }, panel, 12, 0.6)).toBe(true);
  });

  it("faux loin de l'encart ou sans surface", () => {
    expect(isOverHome({ ...home, x: 100, y: 400 }, home, 12, 0.6)).toBe(false);
    expect(isOverHome({ x: 900, y: 6, width: 0, height: 0 }, home, 12, 0.6)).toBe(false);
  });
});

describe("exceedsThreshold", () => {
  it("sous le seuil : pas de glisser", () => {
    expect(exceedsThreshold({ x: 10, y: 10 }, { x: 12, y: 12 }, 4)).toBe(false);
  });

  it("au seuil ou au-delà : glisser", () => {
    expect(exceedsThreshold({ x: 10, y: 10 }, { x: 14, y: 10 }, 4)).toBe(true);
    expect(exceedsThreshold({ x: 10, y: 10 }, { x: 10, y: 30 }, 4)).toBe(true);
  });
});

describe("parseOffset", () => {
  it("lit un décalage valide", () => {
    expect(parseOffset('{"x":-12,"y":40}')).toEqual({ x: -12, y: 40 });
  });

  it.each([
    ["absent", null],
    ["vide", ""],
    ["JSON cassé", "{x:1"],
    ["pas un objet", "42"],
    ["null", "null"],
    ["champ manquant", '{"x":1}'],
    ["mauvais type", '{"x":"1","y":2}'],
    ["non fini", '{"x":1e999,"y":2}'],
  ])("rejette : %s", (_label, raw) => {
    expect(parseOffset(raw)).toBeNull();
  });
});

describe("loadOffset / saveOffset / clearOffset", () => {
  it("aller-retour par localStorage, une clé par surface", () => {
    saveOffset("bar", { x: 10, y: -20 });
    expect(localStorage.getItem(positionKey("bar"))).toBe('{"x":10,"y":-20}');
    expect(positionKey("bar")).toBe("renderPicker.pos.bar");
    expect(loadOffset("bar")).toEqual({ x: 10, y: -20 });
    expect(loadOffset("autre")).toBeNull();
  });

  it("décalage nul ou clear : la clé est effacée", () => {
    saveOffset("bar", { x: 10, y: 10 });
    saveOffset("bar", { x: 0, y: 0 });
    expect(localStorage.getItem(positionKey("bar"))).toBeNull();
    saveOffset("bar", { x: 10, y: 10 });
    clearOffset("bar");
    expect(loadOffset("bar")).toBeNull();
  });

  it("localStorage qui throw : aucune exception, pas de position", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("denied");
    });
    expect(() => saveOffset("bar", { x: 1, y: 1 })).not.toThrow();
    expect(() => clearOffset("bar")).not.toThrow();
    expect(loadOffset("bar")).toBeNull();
  });
});

describe("isZeroOffset / prefersReducedMotion", () => {
  it("décalage nul", () => {
    expect(isZeroOffset({ x: 0, y: 0 })).toBe(true);
    expect(isZeroOffset({ x: 0, y: 1 })).toBe(false);
  });

  it("suit prefers-reduced-motion, faux sans matchMedia", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") }));
    expect(prefersReducedMotion()).toBe(true);
    vi.stubGlobal("matchMedia", undefined);
    expect(prefersReducedMotion()).toBe(false);
  });
});
