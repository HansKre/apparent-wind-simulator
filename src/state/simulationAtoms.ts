import { atom } from "jotai";
import { DEFAULT_SETTINGS } from "../constants/windSimulator";
import { WindEventKind } from "../utils/windEvent";

export type SimulationRun = {
  id: number;
  kind: WindEventKind;
};

export type AnimationStep = {
  phase: string;
  elapsed: number;
  duration: number;
};

export type SpeedMultiplier = 1 | 0.5;

export const simulationRunAtom = atom<SimulationRun | null>(null);

export const activeSimulationAtom = atom<WindEventKind | null>(
  (get) => get(simulationRunAtom)?.kind ?? null
);

export const isSimulatingAtom = atom((get) => get(simulationRunAtom) !== null);

export const isPausedAtom = atom(false);

export const speedMultiplierAtom = atom<SpeedMultiplier>(1);

export const animationStepAtom = atom<AnimationStep | null>(null);

export const gustSpeedAtom = atom<number>(DEFAULT_SETTINGS.gustSpeed);
export const lullSpeedAtom = atom<number>(DEFAULT_SETTINGS.lullSpeed);

export const windEventSpeedAtoms = {
  gust: gustSpeedAtom,
  lull: lullSpeedAtom,
} as const satisfies Record<WindEventKind, typeof gustSpeedAtom>;

export const lastSimulationKindAtom = atom<WindEventKind | null>(null);
