import { atom } from "jotai";
import { DEFAULT_WIND_STATE } from "../constants/windSimulator";
import { defaultZoom } from "../utils/defaultZoom";
import { apparentWindVector, Vector2D } from "../utils/windCalculations";

export const trueWindSpeedAtom = atom<number>(DEFAULT_WIND_STATE.trueWindSpeed);
export const trueWindAngleAtom = atom<number>(DEFAULT_WIND_STATE.trueWindAngle);
export const boatSpeedAtom = atom<number>(DEFAULT_WIND_STATE.boatSpeed);
export const boatDirectionAtom = atom<number>(DEFAULT_WIND_STATE.boatDirection);

/** Boat position relative to the canvas center, in pixels */
export const boatOffsetAtom = atom<Vector2D>({ x: 0, y: 0 });

export const zoomLevelAtom = atom<number>(defaultZoom());

export const apparentWindAtom = atom((get) =>
  apparentWindVector(
    get(trueWindSpeedAtom),
    get(trueWindAngleAtom),
    get(boatSpeedAtom),
    get(boatDirectionAtom)
  )
);
