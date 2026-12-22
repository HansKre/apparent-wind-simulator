/**
 * Wind calculation utilities based on sailing physics
 *
 * Formulas:
 * - Apparent Wind Speed (AWS) = √((W cos α + V)² + (W sin α)²)
 * - Apparent Wind Angle (AWA) = atan2(W sin α, W cos α + V)
 *
 * Where:
 * - W: True Wind Speed (TWS) in knots
 * - V: Boat Speed (SOG) in knots
 * - α: The angle between the boat's course and the true wind, in radians (TWA)
 */

const FULL_CIRCLE = 360;
const HALF_CIRCLE = 180;

export type Vector2D = {
  x: number;
  y: number;
};

export type Polar = {
  speed: number;
  angle: number;
};

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / HALF_CIRCLE;
}

export function radToDeg(radians: number): number {
  return (radians * HALF_CIRCLE) / Math.PI;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Normalize angle to 0-360 range
 */
export function normalizeAngle(angle: number): number {
  let normalized = angle % FULL_CIRCLE;
  if (normalized < 0) normalized += FULL_CIRCLE;
  return normalized;
}

/**
 * Signed shortest difference `to - from` in degrees, in the range (-180, 180]
 */
export function signedAngleDiff(from: number, to: number): number {
  const diff = normalizeAngle(to - from);
  return diff > HALF_CIRCLE ? diff - FULL_CIRCLE : diff;
}

/**
 * Convert polar coordinates (speed, angle) to Cartesian (x, y)
 * Angle is in degrees, measured clockwise from north (0°)
 */
export function polarToCartesian(speed: number, angleDeg: number): Vector2D {
  const angleRad = degToRad(angleDeg);
  return {
    x: speed * Math.sin(angleRad),
    y: -speed * Math.cos(angleRad), // Negative because canvas Y is inverted
  };
}

/**
 * Convert Cartesian coordinates to polar (speed, angle)
 * Returns angle in degrees, measured clockwise from north (0°)
 */
export function cartesianToPolar(x: number, y: number): Polar {
  const speed = Math.hypot(x, y);
  const angle = normalizeAngle(radToDeg(Math.atan2(x, -y)));
  return { speed, angle };
}

/**
 * Apparent wind = true wind vector + induced wind vector
 */
export function apparentWindVector(
  trueWindSpeed: number,
  trueWindAngle: number,
  boatSpeed: number,
  boatDirection: number
): Polar {
  const trueWind = polarToCartesian(trueWindSpeed, trueWindAngle);
  const inducedWind = polarToCartesian(boatSpeed, boatDirection);
  return cartesianToPolar(
    trueWind.x + inducedWind.x,
    trueWind.y + inducedWind.y
  );
}

export function distance(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function formatSpeed(speed: number): string {
  return speed.toFixed(1);
}

export function formatAngle(angle: number): string {
  return normalizeAngle(Math.round(angle)).toString();
}

export type PointOfSail = {
  label: string;
};

const POINTS_OF_SAIL: ReadonlyArray<{ maxAngle: number; label: string }> = [
  { maxAngle: 45, label: "Headwind / Im Wind" },
  { maxAngle: 75, label: "Close-hauled / Am Wind" },
  { maxAngle: 105, label: "Beam reach / Halber Wind" },
  { maxAngle: 155, label: "Broad reach / Raumer Wind" },
  { maxAngle: Infinity, label: "Running / Vor dem Wind" },
];

/**
 * Get nautical point of sail (Segelkurs) based on relative wind angle
 */
export function getPointOfSail(relativeAngleDeg: number): PointOfSail {
  const angle = Math.abs(signedAngleDiff(0, relativeAngleDeg));
  const match = POINTS_OF_SAIL.find((p) => angle < p.maxAngle);
  return { label: match ? match.label : POINTS_OF_SAIL[0].label };
}
