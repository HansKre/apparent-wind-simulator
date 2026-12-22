import { DEFAULT_SETTINGS } from "../constants/windSimulator";
import {
  DEFAULT_SIMULATION_CONFIG,
  sanitizeSimulationConfig,
} from "../utils/simulationConfig";
import { WindEventKind } from "../utils/windEvent";
import { persistentAtom, validateBoolean } from "./persistentAtom";

export const coupledModeAtom = persistentAtom(
  "coupled-mode",
  DEFAULT_SETTINGS.coupledMode,
  validateBoolean
);

export const autoHeadUpGustAtom = persistentAtom(
  "auto-head-up-gust",
  DEFAULT_SETTINGS.autoHeadUpGust,
  validateBoolean
);

export const autoHeadUpLullAtom = persistentAtom(
  "auto-head-up-lull",
  DEFAULT_SETTINGS.autoHeadUpLull,
  validateBoolean
);

export const autoHeadUpAtoms = {
  gust: autoHeadUpGustAtom,
  lull: autoHeadUpLullAtom,
} as const satisfies Record<WindEventKind, typeof autoHeadUpGustAtom>;

export const simulationConfigAtom = persistentAtom(
  "simulation-config",
  DEFAULT_SIMULATION_CONFIG,
  sanitizeSimulationConfig
);
