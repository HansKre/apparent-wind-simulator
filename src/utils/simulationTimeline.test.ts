import { describe, expect, test } from "vitest";
import {
  DEFAULT_SIMULATION_CONFIG,
  SimulationConfig,
} from "./simulationConfig";
import { buildTimeline, getSimulationFrame } from "./simulationTimeline";

const CONFIGS: Record<string, SimulationConfig> = {
  default: DEFAULT_SIMULATION_CONFIG,
  longWindBuildUp: {
    ...DEFAULT_SIMULATION_CONFIG,
    windBuildUpDuration: 9000,
    boatSpeedDelay: 0,
    boatSpeedBuildUpDuration: 1000,
  },
  lateBoat: { ...DEFAULT_SIMULATION_CONFIG, boatSpeedDelay: 5000 },
  shortBoatDecay: {
    ...DEFAULT_SIMULATION_CONFIG,
    windDecayDuration: 10000,
    boatSpeedDecayDuration: 100,
  },
};

describe("buildTimeline", () => {
  test.each(Object.entries(CONFIGS))(
    "%s: phases are contiguous and monotonic",
    (_name, config) => {
      const { phases, totalDuration } = buildTimeline(config);
      let cursor = 0;
      for (const phase of phases) {
        expect(phase.start).toBe(cursor);
        expect(phase.end).toBeGreaterThanOrEqual(phase.start);
        cursor = phase.end;
      }
      expect(cursor).toBe(totalDuration);
    }
  );

  test("wind decay never starts before the wind peaked", () => {
    const t = buildTimeline(CONFIGS.longWindBuildUp);
    expect(t.windDecayStart).toBeGreaterThanOrEqual(t.windPeakAt);
  });
});

describe("getSimulationFrame", () => {
  test.each(Object.entries(CONFIGS))(
    "%s: wind multiplier is continuous (no jumps)",
    (_name, config) => {
      const { totalDuration } = buildTimeline(config);
      const step = 10;
      let previous = getSimulationFrame(0, config).windMultiplier;
      for (let t = step; t < totalDuration; t += step) {
        const current = getSimulationFrame(t, config).windMultiplier;
        expect(Math.abs(current - previous)).toBeLessThan(0.1);
        previous = current;
      }
    }
  );

  test("done exactly at total duration", () => {
    const { totalDuration } = buildTimeline(DEFAULT_SIMULATION_CONFIG);
    expect(
      getSimulationFrame(totalDuration - 1, DEFAULT_SIMULATION_CONFIG).done
    ).toBe(false);
    expect(
      getSimulationFrame(totalDuration, DEFAULT_SIMULATION_CONFIG).done
    ).toBe(true);
  });

  test("never returns NaN, even for NaN elapsed", () => {
    for (const elapsed of [NaN, -100, 0, 1e9]) {
      const frame = getSimulationFrame(elapsed, DEFAULT_SIMULATION_CONFIG);
      expect(Number.isNaN(frame.windMultiplier)).toBe(false);
      expect(Number.isNaN(frame.boatMultiplier)).toBe(false);
      expect(Number.isNaN(frame.phaseElapsed)).toBe(false);
    }
  });

  test("reports the delay phase when the boat starts after the wind peak", () => {
    const frame = getSimulationFrame(3000, CONFIGS.lateBoat);
    expect(frame.phaseKey).toBe("windPeak");
    expect(frame.windMultiplier).toBe(1);
    expect(frame.boatMultiplier).toBe(0);
  });

  test("phase order for the default config", () => {
    const keys = [0, 2500, 5000, 11000].map(
      (t) => getSimulationFrame(t, DEFAULT_SIMULATION_CONFIG).phaseKey
    );
    expect(keys).toEqual([
      "windBuildUp",
      "boatBuildUp",
      "windDecay",
      "boatDecay",
    ]);
  });
});
