import { afterEach, describe, expect, it, vi } from "vitest";
import { ZOOM_LIMITS } from "../constants/windSimulator";
import { defaultZoom } from "./defaultZoom";

function mockMatchMedia(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches, media: query }));
}

describe("defaultZoom", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uses the regular default on wide screens", () => {
    mockMatchMedia(false);
    expect(defaultZoom()).toBe(ZOOM_LIMITS.default);
  });

  it("zooms out on narrow screens", () => {
    mockMatchMedia(true);
    expect(defaultZoom()).toBe(ZOOM_LIMITS.compactDefault);
  });
});
