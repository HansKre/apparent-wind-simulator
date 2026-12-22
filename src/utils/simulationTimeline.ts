import { easeInCubic, easeInExpo, easeOutCubic, easeOutExpo } from "./easing";
import { SimulationConfig } from "./simulationConfig";

export type PhaseKey =
  "windBuildUp" | "windPeak" | "boatBuildUp" | "windDecay" | "boatDecay";

export type SimulationFrame = {
  phaseKey: PhaseKey;
  phaseElapsed: number;
  phaseDuration: number;
  /** 0..1 share of the wind event applied to the true wind */
  windMultiplier: number;
  /** 0..1 share of the boat speed response applied */
  boatMultiplier: number;
  totalDuration: number;
  done: boolean;
};

/** Boat speed decay starts after this share of the wind decay. */
const BOAT_DECAY_START_RATIO = 0.2;

type Phase = { key: PhaseKey; start: number; end: number };

type Timeline = {
  windPeakAt: number;
  boatStart: number;
  boatPeakAt: number;
  windDecayStart: number;
  windDecayEnd: number;
  boatDecayStart: number;
  boatDecayEnd: number;
  phases: Phase[];
  totalDuration: number;
};

function progress(elapsed: number, start: number, end: number): number {
  const duration = end - start;
  if (duration <= 0) return 1;
  return Math.min(1, Math.max(0, (elapsed - start) / duration));
}

/**
 * Builds monotonic phase boundaries. Wind decay never starts before the wind
 * peaked, so the wind speed never jumps.
 */
export function buildTimeline(config: SimulationConfig): Timeline {
  const windPeakAt = config.windBuildUpDuration;
  const boatStart = config.boatSpeedDelay;
  const boatPeakAt = boatStart + config.boatSpeedBuildUpDuration;
  const windDecayStart = Math.max(windPeakAt, boatPeakAt);
  const windDecayEnd = windDecayStart + config.windDecayDuration;
  const boatDecayStart =
    windDecayStart + config.windDecayDuration * BOAT_DECAY_START_RATIO;
  const boatDecayEnd = boatDecayStart + config.boatSpeedDecayDuration;

  const nominal: Phase[] = [
    { key: "windBuildUp", start: 0, end: windPeakAt },
    { key: "windPeak", start: windPeakAt, end: boatStart },
    { key: "boatBuildUp", start: boatStart, end: boatPeakAt },
    { key: "windDecay", start: windDecayStart, end: windDecayEnd },
    { key: "boatDecay", start: boatDecayStart, end: boatDecayEnd },
  ];

  const phases: Phase[] = [];
  let cursor = 0;
  for (const phase of nominal) {
    const start = Math.max(phase.start, cursor);
    const end = Math.max(phase.end, start);
    phases.push({ key: phase.key, start, end });
    cursor = end;
  }

  return {
    windPeakAt,
    boatStart,
    boatPeakAt,
    windDecayStart,
    windDecayEnd,
    boatDecayStart,
    boatDecayEnd,
    phases,
    totalDuration: Math.max(cursor, windDecayEnd, boatDecayEnd),
  };
}

function windMultiplierAt(t: Timeline, elapsed: number): number {
  if (elapsed < t.windPeakAt) {
    return easeOutExpo(progress(elapsed, 0, t.windPeakAt));
  }
  if (elapsed < t.windDecayStart) return 1;
  if (elapsed < t.windDecayEnd) {
    return 1 - easeInExpo(progress(elapsed, t.windDecayStart, t.windDecayEnd));
  }
  return 0;
}

function boatMultiplierAt(t: Timeline, elapsed: number): number {
  if (elapsed < t.boatStart) return 0;
  if (elapsed < t.boatPeakAt) {
    return easeOutCubic(progress(elapsed, t.boatStart, t.boatPeakAt));
  }
  if (elapsed < t.boatDecayStart) return 1;
  if (elapsed < t.boatDecayEnd) {
    return 1 - easeInCubic(progress(elapsed, t.boatDecayStart, t.boatDecayEnd));
  }
  return 0;
}

function findPhase(phases: Phase[], elapsed: number): Phase {
  const nonEmpty = phases.filter((p) => p.end > p.start);
  const found = nonEmpty.find((p) => elapsed < p.end);
  return found ?? nonEmpty[nonEmpty.length - 1] ?? phases[0];
}

export function getSimulationFrame(
  elapsed: number,
  config: SimulationConfig
): SimulationFrame {
  const timeline = buildTimeline(config);
  const safeElapsed = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const phase = findPhase(timeline.phases, safeElapsed);
  const done = safeElapsed >= timeline.totalDuration;

  return {
    phaseKey: phase.key,
    phaseElapsed: Math.min(
      Math.max(0, safeElapsed - phase.start),
      phase.end - phase.start
    ),
    phaseDuration: phase.end - phase.start,
    windMultiplier: done ? 0 : windMultiplierAt(timeline, safeElapsed),
    boatMultiplier: done ? 0 : boatMultiplierAt(timeline, safeElapsed),
    totalDuration: timeline.totalDuration,
    done,
  };
}
