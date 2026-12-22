import {
  BOAT_LIMITS,
  BOAT_SPEED_RESPONSE,
  WIND_LIMITS,
} from "../constants/windSimulator";
import { solveHeadingForAwa, stepHeadingTowards } from "./headingSolver";
import { SimulationConfig } from "./simulationConfig";
import { PhaseKey, SimulationFrame } from "./simulationTimeline";
import { clamp } from "./windCalculations";

export type WindEventKind = "gust" | "lull";

export const WIND_EVENT_KINDS: ReadonlyArray<WindEventKind> = ["gust", "lull"];

export type WindEventDefinition = {
  title: string;
  /** +1 adds wind (gust), -1 removes wind (lull) */
  sign: 1 | -1;
  phaseLabels: Record<PhaseKey, string>;
};

export const WIND_EVENTS: Record<WindEventKind, WindEventDefinition> = {
  gust: {
    title: "Gust",
    sign: 1,
    phaseLabels: {
      windBuildUp: "Wind Build-Up",
      windPeak: "Wind Peak (Delay)",
      boatBuildUp: "Boat Speed Build-Up",
      windDecay: "Wind Decay",
      boatDecay: "Boat Speed Decay",
    },
  },
  lull: {
    title: "Lull",
    sign: -1,
    phaseLabels: {
      windBuildUp: "Wind Drop",
      windPeak: "Wind Low (Delay)",
      boatBuildUp: "Boat Speed Drop",
      windDecay: "Wind Recovery",
      boatDecay: "Boat Speed Recovery",
    },
  },
};

export type WindSnapshot = {
  trueWindSpeed: number;
  trueWindAngle: number;
  boatSpeed: number;
  boatDirection: number;
};

export type WindEventFrameInput = {
  kind: WindEventKind;
  magnitude: number;
  captured: WindSnapshot;
  frame: SimulationFrame;
  elapsed: number;
  autoHeadUp: boolean;
  config: SimulationConfig;
  previousHeading: number;
};

export function computeWindEventState({
  kind,
  magnitude,
  captured,
  frame,
  elapsed,
  autoHeadUp,
  config,
  previousHeading,
}: WindEventFrameInput): WindSnapshot {
  const { sign } = WIND_EVENTS[kind];
  const trueWindSpeed = clamp(
    captured.trueWindSpeed + sign * magnitude * frame.windMultiplier,
    WIND_LIMITS.minSpeed,
    WIND_LIMITS.maxSpeed
  );
  const boatSpeed = clamp(
    captured.boatSpeed +
      sign * magnitude * BOAT_SPEED_RESPONSE * frame.boatMultiplier,
    WIND_LIMITS.minSpeed,
    BOAT_LIMITS.maxSpeed
  );

  return {
    trueWindSpeed,
    trueWindAngle: captured.trueWindAngle,
    boatSpeed,
    boatDirection: computeHeading({
      autoHeadUp,
      config,
      elapsed,
      totalDuration: frame.totalDuration,
      captured,
      previousHeading,
      trueWindSpeed,
      boatSpeed,
    }),
  };
}

type HeadingInput = {
  autoHeadUp: boolean;
  config: SimulationConfig;
  elapsed: number;
  totalDuration: number;
  captured: WindSnapshot;
  previousHeading: number;
  trueWindSpeed: number;
  boatSpeed: number;
};

function computeHeading({
  autoHeadUp,
  config,
  elapsed,
  totalDuration,
  captured,
  previousHeading,
  trueWindSpeed,
  boatSpeed,
}: HeadingInput): number {
  if (!autoHeadUp || elapsed < config.autoRotationDelay) {
    return captured.boatDirection;
  }

  const untilEnd = config.autoRotationDuration === 0;
  const rotationDuration = untilEnd
    ? totalDuration - config.autoRotationDelay
    : config.autoRotationDuration;
  const rotationProgress =
    rotationDuration > 0
      ? Math.min(1, (elapsed - config.autoRotationDelay) / rotationDuration)
      : 1;

  if (rotationProgress >= 1 && !untilEnd) return previousHeading;

  const target = solveHeadingForAwa({
    trueWindSpeed,
    trueWindAngle: captured.trueWindAngle,
    boatSpeed,
    initialHeading: previousHeading,
  });
  return stepHeadingTowards(previousHeading, target, rotationProgress);
}
