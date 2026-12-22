import { atom } from "jotai";
import { DEFAULT_WIND_STATE, ZOOM_LIMITS } from "../constants/windSimulator";
import { apparentWindVector, Vector2D } from "../utils/windCalculations";

export const trueWindSpeedAtom = atom<number>(DEFAULT_WIND_STATE.trueWindSpeed);
export const trueWindAngleAtom = atom<number>(DEFAULT_WIND_STATE.trueWindAngle);
export const boatSpeedAtom = atom<number>(DEFAULT_WIND_STATE.boatSpeed);
export const boatDirectionAtom = atom<number>(DEFAULT_WIND_STATE.boatDirection);

/** Boat position relative to the canvas center, in pixels */
export const boatOffsetAtom = atom<Vector2D>({ x: 0, y: 0 });

export const zoomLevelAtom = atom<number>(ZOOM_LIMITS.default);

export const apparentWindAtom = atom((get) =>
  apparentWindVector(
    get(trueWindSpeedAtom),
    get(trueWindAngleAtom),
    get(boatSpeedAtom),
    get(boatDirectionAtom)
  )
);
