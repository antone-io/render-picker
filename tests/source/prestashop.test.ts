import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { detectPrestaShop } from "../../src/core/source/prestashop";

type Globals = { prestashop?: unknown; renderPickerAdminDir?: unknown };

describe("detectPrestaShop", () => {
  beforeEach(() => {
    document.body.innerHTML = "<div class='page'>Accueil</div>";
  });

  afterEach(() => {
    delete (window as unknown as Globals).prestashop;
    delete (window as unknown as Globals).renderPickerAdminDir;
  });

  it("page ordinaire : non détectée", () => {
    expect(detectPrestaShop(window, document)).toBe(false);
  });

  it("objet global `prestashop` du thème : détectée", () => {
    (window as unknown as Globals).prestashop = { page: {} };
    expect(detectPrestaShop(window, document)).toBe(true);
  });

  it("variable `renderPickerAdminDir` du module : détectée", () => {
    (window as unknown as Globals).renderPickerAdminDir = "admin123";
    expect(detectPrestaShop(window, document)).toBe(true);
  });

  it("marqueurs du module dans le DOM : détectée", () => {
    document.body.innerHTML =
      "<!-- rp-module:ps_mainmenu:displayTop:3:modules/x.tpl:1 --><nav></nav>";
    expect(detectPrestaShop(window, document)).toBe(true);
    document.body.innerHTML =
      "<!-- rp@themes/classic/templates/index.tpl:4 --><main></main>";
    expect(detectPrestaShop(window, document)).toBe(true);
  });

  it("commentaire sans rapport : non détectée", () => {
    document.body.innerHTML = "<!-- build 42 --><main></main>";
    expect(detectPrestaShop(window, document)).toBe(false);
  });
});
