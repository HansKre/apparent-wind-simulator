import { CANVAS_CONFIG, NO_GO_ANGLE } from "../constants/windSimulator";
import {
  polarToCartesian,
  radToDeg,
  signedAngleDiff,
  Vector2D,
} from "./windCalculations";

export type VectorInput = {
  boatX: number;
  boatY: number;
  trueWindSpeed: number;
  trueWindAngle: number;
  boatSpeed: number;
  boatDirection: number;
  zoomLevel: number;
};

/**
 * Wind triangle geometry in canvas pixels. All arrows point towards their head.
 * - IWS: inducedStart → bow
 * - TWS: trueWindTail → bow
 * - dashed IWS: dashedInducedStart → trueWindTail
 * - AWS: dashedInducedStart → bow
 */
export type VectorEndpoints = {
  bow: Vector2D;
  inducedStart: Vector2D;
  trueWindTail: Vector2D;
  dashedInducedStart: Vector2D;
};

export function pixelsPerKnot(zoomLevel: number): number {
  return CANVAS_CONFIG.pxPerKnot * zoomLevel;
}

export function calculateBow(
  boatX: number,
  boatY: number,
  boatDirection: number,
  zoomLevel: number
): Vector2D {
  const offset = polarToCartesian(
    CANVAS_CONFIG.bowOffset * zoomLevel,
    boatDirection
  );
  return { x: boatX + offset.x, y: boatY + offset.y };
}

export function calculateVectorEndpoints(input: VectorInput): VectorEndpoints {
  const scale = pixelsPerKnot(input.zoomLevel);
  const bow = calculateBow(
    input.boatX,
    input.boatY,
    input.boatDirection,
    input.zoomLevel
  );
  const induced = polarToCartesian(
    input.boatSpeed * scale,
    input.boatDirection
  );
  const trueWind = polarToCartesian(
    input.trueWindSpeed * scale,
    input.trueWindAngle
  );
  const trueWindTail = { x: bow.x + trueWind.x, y: bow.y + trueWind.y };

  return {
    bow,
    inducedStart: { x: bow.x + induced.x, y: bow.y + induced.y },
    trueWindTail,
    dashedInducedStart: {
      x: trueWindTail.x + induced.x,
      y: trueWindTail.y + induced.y,
    },
  };
}

/**
 * Screen angle (degrees, canvas atan2 convention) of the ray from `from` to `to`
 */
export function screenAngle(from: Vector2D, to: Vector2D): number {
  return radToDeg(Math.atan2(to.y - from.y, to.x - from.x));
}

export type BowAngles = {
  iwsAngle: number;
  twsAngle: number;
  awsAngle: number;
  /** Absolute angle between IWS and TWS (0..180) */
  twa: number;
  /** Absolute angle between IWS and AWS (0..180) */
  awa: number;
  isInNoSailZone: boolean;
};

export function calculateBowAngles(endpoints: VectorEndpoints): BowAngles {
  const iwsAngle = screenAngle(endpoints.bow, endpoints.inducedStart);
  const twsAngle = screenAngle(endpoints.bow, endpoints.trueWindTail);
  const awsAngle = screenAngle(endpoints.bow, endpoints.dashedInducedStart);
  const twa = Math.abs(signedAngleDiff(iwsAngle, twsAngle));
  return {
    iwsAngle,
    twsAngle,
    awsAngle,
    twa,
    awa: Math.abs(signedAngleDiff(iwsAngle, awsAngle)),
    isInNoSailZone: twa < NO_GO_ANGLE,
  };
}
