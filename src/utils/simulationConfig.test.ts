import { describe, expect, test } from "vitest";
import {
  DEFAULT_SIMULATION_CONFIG,
  sanitizeSimulationConfig,
} from "./simulationConfig";

describe("sanitizeSimulationConfig", () => {
  test("keeps a valid config", () => {
    expect(sanitizeSimulationConfig(DEFAULT_SIMULATION_CONFIG)).toEqual(
      DEFAULT_SIMULATION_CONFIG
    );
  });

  test("falls back to defaults for non-objects", () => {
    for (const value of [null, undefined, 42, "x", [1, 2]]) {
      expect(sanitizeSimulationConfig(value)).toEqual(
        DEFAULT_SIMULATION_CONFIG
      );
    }
  });

  test("replaces NaN, wrong types and missing keys with defaults", () => {
    const result = sanitizeSimulationConfig({
      windBuildUpDuration: NaN,
      windDecayDuration: "1000",
      boatSpeedDelay: null,
    });
    expect(result).toEqual(DEFAULT_SIMULATION_CONFIG);
  });

  test("clamps negative and too-large values", () => {
    const result = sanitizeSimulationConfig({
      ...DEFAULT_SIMULATION_CONFIG,
      windBuildUpDuration: -500,
      boatSpeedDelay: 999999,
      autoRotationDuration: -1,
    });
    expect(result.windBuildUpDuration).toBe(100);
    expect(result.boatSpeedDelay).toBe(5000);
    expect(result.autoRotationDuration).toBe(0);
  });
});
