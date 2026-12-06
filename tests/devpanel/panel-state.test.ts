import { beforeEach, describe, expect, it } from "vitest";

import {
  loadPanelState,
  savePanelState,
} from "../../src/core/devpanel/panel-state";

describe("panel-state", () => {
  beforeEach(() => localStorage.clear());

  it("taille par défaut 640 × 480 sans état enregistré", () => {
    const s = loadPanelState();
    expect(s.width).toBe(640);
    expect(s.height).toBe(480);
  });

  it("la taille enregistrée remplace la taille par défaut", () => {
    savePanelState({ width: 500, height: 300 });
    expect(loadPanelState()).toMatchObject({ width: 500, height: 300 });
  });

  it("JSON cassé : retour aux valeurs par défaut", () => {
    localStorage.setItem("render-picker:devpanel", "{oops");
    expect(loadPanelState()).toMatchObject({ width: 640, height: 480 });
  });
});
