import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { initWheelScroll, WHEEL_LINE_PX, wheelPixels } from "../src/core/wheel";

describe("wheelPixels", () => {
  it("convertit px, lignes et pages", () => {
    expect(wheelPixels(40, 0, 200)).toBe(40);
    expect(wheelPixels(3, 1, 200)).toBe(3 * WHEEL_LINE_PX);
    expect(wheelPixels(-1, 2, 200)).toBe(-200);
  });
});

describe("initWheelScroll", () => {
  let list: HTMLDivElement;
  const onPage = vi.fn();

  /** Liste scrollable (jsdom ne fait pas de layout : tailles stubées). */
  function sizes(scrollHeight: number, clientHeight: number) {
    Object.defineProperty(list, "scrollHeight", {
      value: scrollHeight,
      configurable: true,
    });
    Object.defineProperty(list, "clientHeight", {
      value: clientHeight,
      configurable: true,
    });
  }
  const wheel = (deltaY: number) => {
    const e = new WheelEvent("wheel", {
      deltaY,
      bubbles: true,
      cancelable: true,
    });
    list.dispatchEvent(e);
    return e;
  };

  beforeEach(() => {
    document.body.innerHTML = "";
    list = document.createElement("div");
    document.body.appendChild(list);
    onPage.mockReset();
    window.addEventListener("wheel", onPage);
  });

  afterEach(() => {
    window.removeEventListener("wheel", onPage);
  });

  it("fait défiler la liste et ne laisse pas la page recevoir la molette", () => {
    sizes(500, 200);
    const stop = initWheelScroll(list);
    const e = wheel(60);
    expect(list.scrollTop).toBe(60);
    expect(e.defaultPrevented).toBe(true);
    expect(onPage).not.toHaveBeenCalled();
    stop();
  });

  it("liste sans débordement : rien n'est empêché, mais la molette ne remonte pas", () => {
    sizes(100, 200);
    const stop = initWheelScroll(list);
    const e = wheel(60);
    expect(e.defaultPrevented).toBe(false);
    expect(onPage).not.toHaveBeenCalled();
    stop();
  });

  it("dispose retire le listener", () => {
    sizes(500, 200);
    initWheelScroll(list)();
    wheel(60);
    expect(list.scrollTop).toBe(0);
    expect(onPage).toHaveBeenCalledTimes(1);
  });
});
