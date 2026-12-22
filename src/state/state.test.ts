// @vitest-environment jsdom
import { createStore } from "jotai";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  DEFAULT_SETTINGS,
  DEFAULT_WIND_STATE,
} from "../constants/windSimulator";
import {
  DEFAULT_SIMULATION_CONFIG,
  sanitizeSimulationConfig,
} from "../utils/simulationConfig";
import {
  changeTrueWindSpeedAtom,
  resetAllAtom,
  startSimulationAtom,
} from "./actions";
import {
  persistentAtom,
  STORAGE_PREFIX,
  validateBoolean,
} from "./persistentAtom";
import { coupledModeAtom, simulationConfigAtom } from "./settingsAtoms";
import {
  animationStepAtom,
  isSimulatingAtom,
  simulationRunAtom,
} from "./simulationAtoms";
import { trueWindSpeedAtom } from "./windAtoms";

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, String(value));
    },
  };
}

describe("persisted settings", () => {
  // Node's experimental global localStorage shadows jsdom's implementation
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("corrupt JSON falls back to the default", () => {
    localStorage.setItem(`${STORAGE_PREFIX}simulation-config`, "{not json");
    localStorage.setItem(`${STORAGE_PREFIX}coupled-mode`, "{");
    const store = createStore();
    expect(store.get(simulationConfigAtom)).toEqual(DEFAULT_SIMULATION_CONFIG);
    expect(store.get(coupledModeAtom)).toBe(DEFAULT_SETTINGS.coupledMode);
  });

  test("wrong shapes are sanitized", () => {
    localStorage.setItem(
      `${STORAGE_PREFIX}simulation-config`,
      JSON.stringify({ ...DEFAULT_SIMULATION_CONFIG, windDecayDuration: -5 })
    );
    localStorage.setItem(`${STORAGE_PREFIX}coupled-mode`, '"yes"');
    // Fresh atoms: storage is read once per atom on first access
    const configAtom = persistentAtom(
      "simulation-config",
      DEFAULT_SIMULATION_CONFIG,
      sanitizeSimulationConfig
    );
    const coupledAtom = persistentAtom(
      "coupled-mode",
      DEFAULT_SETTINGS.coupledMode,
      validateBoolean
    );
    const store = createStore();
    expect(store.get(configAtom).windDecayDuration).toBe(100);
    expect(store.get(coupledAtom)).toBe(DEFAULT_SETTINGS.coupledMode);
  });
});

describe("simulation actions", () => {
  let frames: FrameRequestCallback[] = [];

  beforeEach(() => {
    frames = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frames.push(cb);
      return frames.length;
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function runFrame(timestamp: number) {
    const pending = frames;
    frames = [];
    pending.forEach((cb) => cb(timestamp));
  }

  test("a second simulation is refused while one runs", () => {
    const store = createStore();
    store.set(startSimulationAtom, "gust");
    const firstRun = store.get(simulationRunAtom);
    store.set(startSimulationAtom, "lull");
    expect(store.get(simulationRunAtom)).toEqual(firstRun);
  });

  test("reset cancels a running simulation and restores defaults", () => {
    const store = createStore();
    store.set(trueWindSpeedAtom, 20);
    store.set(startSimulationAtom, "gust");
    runFrame(0);
    runFrame(1000);
    expect(store.get(isSimulatingAtom)).toBe(true);

    store.set(resetAllAtom);
    expect(store.get(isSimulatingAtom)).toBe(false);
    expect(store.get(animationStepAtom)).toBeNull();
    expect(store.get(trueWindSpeedAtom)).toBe(DEFAULT_WIND_STATE.trueWindSpeed);

    // The cancelled loop must not overwrite the reset values
    runFrame(100000);
    expect(store.get(trueWindSpeedAtom)).toBe(DEFAULT_WIND_STATE.trueWindSpeed);
    expect(frames).toHaveLength(0);
  });

  test("a finished simulation restores the captured values", () => {
    const store = createStore();
    store.set(startSimulationAtom, "gust");
    runFrame(0);
    runFrame(1000);
    expect(store.get(trueWindSpeedAtom)).toBeGreaterThan(
      DEFAULT_WIND_STATE.trueWindSpeed
    );
    runFrame(1e6);
    expect(store.get(isSimulatingAtom)).toBe(false);
    expect(store.get(trueWindSpeedAtom)).toBe(DEFAULT_WIND_STATE.trueWindSpeed);
  });

  test("TWS buttons are ignored during a simulation", () => {
    const store = createStore();
    store.set(startSimulationAtom, "lull");
    const before = store.get(trueWindSpeedAtom);
    store.set(changeTrueWindSpeedAtom, 1);
    expect(store.get(trueWindSpeedAtom)).toBe(before);
  });
});
