const EXPO_FACTOR = 10;
const CUBIC_POWER = 3;

export function easeOutExpo(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -EXPO_FACTOR * x);
}

export function easeInExpo(x: number): number {
  return x <= 0 ? 0 : Math.pow(2, EXPO_FACTOR * x - EXPO_FACTOR);
}

export function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, CUBIC_POWER);
}

export function easeInCubic(x: number): number {
  return Math.pow(x, CUBIC_POWER);
}
