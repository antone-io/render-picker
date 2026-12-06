import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_SETTINGS } from "../../src/core/settings";
import { SettingsMenu } from "../../src/ui/settings-menu/settings-menu";

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = "";
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const hasModuleRow = () =>
  (host.textContent ?? "").includes("Rectangles modules PrestaShop");

describe("SettingsMenu : réglage PrestaShop", () => {
  it("sans `onChangeShowModuleOverlay` (page non PrestaShop) : ligne masquée", () => {
    act(() =>
      root.render(
        <SettingsMenu
          commands={DEFAULT_SETTINGS.commands}
          onChangeCommands={vi.fn()}
          onClose={vi.fn()}
        />,
      ),
    );
    expect(hasModuleRow()).toBe(false);
  });

  it("avec `onChangeShowModuleOverlay` (page PrestaShop) : ligne affichée", () => {
    act(() =>
      root.render(
        <SettingsMenu
          commands={DEFAULT_SETTINGS.commands}
          onChangeCommands={vi.fn()}
          onClose={vi.fn()}
          showModuleOverlay={false}
          onChangeShowModuleOverlay={vi.fn()}
        />,
      ),
    );
    expect(hasModuleRow()).toBe(true);
  });
});
