import { NO_GO_ANGLE } from "../constants/windSimulator";
import { easeOutCubic } from "./easing";
import {
  apparentWindVector,
  normalizeAngle,
  signedAngleDiff,
} from "./windCalculations";

export type HeadingSolverInput = {
  trueWindSpeed: number;
  trueWindAngle: number;
  boatSpeed: number;
  initialHeading: number;
  targetAngle?: number;
  maxIterations?: number;
  tolerance?: number;
};

const SOLVER_GAIN = 0.4;
const DEFAULT_MAX_ITERATIONS = 50;
const DEFAULT_TOLERANCE = 0.5;

/** Angle between apparent wind and heading, in (-180, 180] */
export function apparentAngleToHeading(
  trueWindSpeed: number,
  trueWindAngle: number,
  boatSpeed: number,
  heading: number
): number {
  const apparent = apparentWindVector(
    trueWindSpeed,
    trueWindAngle,
    boatSpeed,
    heading
  );
  return signedAngleDiff(heading, apparent.angle);
}

/**
 * Iteratively finds the heading at which the apparent wind is `targetAngle`
 * off the bow (default 45°).
 */
export function solveHeadingForAwa({
  trueWindSpeed,
  trueWindAngle,
  boatSpeed,
  initialHeading,
  targetAngle = NO_GO_ANGLE,
  maxIterations = DEFAULT_MAX_ITERATIONS,
  tolerance = DEFAULT_TOLERANCE,
}: HeadingSolverInput): number {
  let heading = initialHeading;
  for (let i = 0; i < maxIterations; i++) {
    const error =
      apparentAngleToHeading(trueWindSpeed, trueWindAngle, boatSpeed, heading) -
      targetAngle;
    if (Math.abs(error) < tolerance) break;
    heading = normalizeAngle(heading + error * SOLVER_GAIN);
  }
  return heading;
}

const MIN_SMOOTHING = 0.15;
const SMOOTHING_RANGE = 0.15;
const ROTATION_EASE_SPEEDUP = 1.5;

/**
 * Moves `current` towards `target` along the shortest path, faster at the
 * start of the rotation and gentler near its end.
 */
export function stepHeadingTowards(
  current: number,
  target: number,
  rotationProgress: number
): number {
  const eased = easeOutCubic(
    Math.min(1, rotationProgress * ROTATION_EASE_SPEEDUP)
  );
  const factor = MIN_SMOOTHING + eased * SMOOTHING_RANGE;
  return normalizeAngle(current + signedAngleDiff(current, target) * factor);
}
