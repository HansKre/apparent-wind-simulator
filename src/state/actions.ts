import { atom } from "jotai";
import {
  DEFAULT_SETTINGS,
  DEFAULT_WIND_STATE,
  WIND_LIMITS,
  ZOOM_LIMITS,
} from "../constants/windSimulator";
import { defaultZoom } from "../utils/defaultZoom";
import { DEFAULT_SIMULATION_CONFIG } from "../utils/simulationConfig";
import { getSimulationFrame } from "../utils/simulationTimeline";
import {
  computeWindEventState,
  WIND_EVENTS,
  WindEventKind,
  WindSnapshot,
} from "../utils/windEvent";
import { clamp } from "../utils/windCalculations";
import {
  autoHeadUpAtoms,
  autoHeadUpGustAtom,
  autoHeadUpLullAtom,
  coupledModeAtom,
  simulationConfigAtom,
} from "./settingsAtoms";
import {
  animationStepAtom,
  gustSpeedAtom,
  isPausedAtom,
  lastSimulationKindAtom,
  lullSpeedAtom,
  simulationRunAtom,
  speedMultiplierAtom,
  windEventSpeedAtoms,
} from "./simulationAtoms";
import {
  boatDirectionAtom,
  boatOffsetAtom,
  boatSpeedAtom,
  trueWindAngleAtom,
  trueWindSpeedAtom,
  zoomLevelAtom,
} from "./windAtoms";

let nextRunId = 1;

/**
 * Starts a gust or lull. Refused while any simulation is running.
 * The animation loop stops itself when its run is cancelled or replaced.
 */
export const startSimulationAtom = atom(
  null,
  (get, set, kind: WindEventKind) => {
    if (get(simulationRunAtom) !== null) return;

    const runId = nextRunId++;
    const config = get(simulationConfigAtom);
    const magnitude = get(windEventSpeedAtoms[kind]);
    const autoHeadUp = get(autoHeadUpAtoms[kind]);
    const { phaseLabels } = WIND_EVENTS[kind];
    const captured: WindSnapshot = {
      trueWindSpeed: get(trueWindSpeedAtom),
      trueWindAngle: get(trueWindAngleAtom),
      boatSpeed: get(boatSpeedAtom),
      boatDirection: get(boatDirectionAtom),
    };

    set(simulationRunAtom, { id: runId, kind });
    set(isPausedAtom, false);
    set(lastSimulationKindAtom, kind);

    let lastTimestamp: number | null = null;
    let elapsed = 0;
    let heading = captured.boatDirection;

    function isCurrentRun() {
      return get(simulationRunAtom)?.id === runId;
    }

    function finish() {
      set(trueWindSpeedAtom, captured.trueWindSpeed);
      set(trueWindAngleAtom, captured.trueWindAngle);
      set(boatSpeedAtom, captured.boatSpeed);
      set(boatDirectionAtom, captured.boatDirection);
      set(simulationRunAtom, null);
      set(animationStepAtom, null);
      set(isPausedAtom, false);
    }

    function tick(timestamp: number) {
      if (!isCurrentRun()) return;

      const delta = lastTimestamp === null ? 0 : timestamp - lastTimestamp;
      lastTimestamp = timestamp;
      if (!get(isPausedAtom)) {
        elapsed += delta * get(speedMultiplierAtom);
      }

      const frame = getSimulationFrame(elapsed, config);
      if (frame.done) {
        finish();
        return;
      }

      const next = computeWindEventState({
        kind,
        magnitude,
        captured,
        frame,
        elapsed,
        autoHeadUp,
        config,
        previousHeading: heading,
      });
      heading = next.boatDirection;

      set(trueWindSpeedAtom, next.trueWindSpeed);
      set(trueWindAngleAtom, next.trueWindAngle);
      set(boatSpeedAtom, next.boatSpeed);
      set(boatDirectionAtom, next.boatDirection);
      set(animationStepAtom, {
        phase: phaseLabels[frame.phaseKey],
        elapsed: Math.round(frame.phaseElapsed),
        duration: Math.round(frame.phaseDuration),
      });

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }
);

/** Stops a running simulation without restoring the captured values. */
export const cancelSimulationAtom = atom(null, (_get, set) => {
  set(simulationRunAtom, null);
  set(animationStepAtom, null);
  set(isPausedAtom, false);
});

export const togglePauseAtom = atom(null, (get, set) => {
  if (get(simulationRunAtom) === null) return;
  set(isPausedAtom, !get(isPausedAtom));
});

export const toggleSpeedAtom = atom(null, (get, set) => {
  set(speedMultiplierAtom, get(speedMultiplierAtom) === 1 ? 0.5 : 1);
});

export const changeTrueWindSpeedAtom = atom(
  null,
  (get, set, direction: 1 | -1) => {
    if (get(simulationRunAtom) !== null) return;
    const next = get(trueWindSpeedAtom) + direction * WIND_LIMITS.step;
    set(
      trueWindSpeedAtom,
      clamp(Number(next.toFixed(1)), WIND_LIMITS.minSpeed, WIND_LIMITS.maxSpeed)
    );
  }
);

export const changeZoomAtom = atom(null, (get, set, direction: 1 | -1) => {
  set(
    zoomLevelAtom,
    clamp(
      get(zoomLevelAtom) + direction * ZOOM_LIMITS.step,
      ZOOM_LIMITS.min,
      ZOOM_LIMITS.max
    )
  );
});

export const resetZoomAtom = atom(null, (_get, set) => {
  set(zoomLevelAtom, defaultZoom());
});

/** Cancels any simulation and restores every value to its default. */
export const resetAllAtom = atom(null, (_get, set) => {
  set(cancelSimulationAtom);
  set(trueWindSpeedAtom, DEFAULT_WIND_STATE.trueWindSpeed);
  set(trueWindAngleAtom, DEFAULT_WIND_STATE.trueWindAngle);
  set(boatSpeedAtom, DEFAULT_WIND_STATE.boatSpeed);
  set(boatDirectionAtom, DEFAULT_WIND_STATE.boatDirection);
  set(boatOffsetAtom, { x: 0, y: 0 });
  set(zoomLevelAtom, defaultZoom());
  set(gustSpeedAtom, DEFAULT_SETTINGS.gustSpeed);
  set(lullSpeedAtom, DEFAULT_SETTINGS.lullSpeed);
  set(autoHeadUpGustAtom, DEFAULT_SETTINGS.autoHeadUpGust);
  set(autoHeadUpLullAtom, DEFAULT_SETTINGS.autoHeadUpLull);
  set(coupledModeAtom, DEFAULT_SETTINGS.coupledMode);
  set(simulationConfigAtom, DEFAULT_SIMULATION_CONFIG);
  set(speedMultiplierAtom, 1);
});
