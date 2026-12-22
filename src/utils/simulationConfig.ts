export type SimulationConfig = {
  /** Time for wind to reach peak change (ms) */
  windBuildUpDuration: number;
  /** Time for wind to return to normal (ms) */
  windDecayDuration: number;
  /** Delay before boat speed starts changing (ms) */
  boatSpeedDelay: number;
  /** Time for boat speed to reach peak change (ms) */
  boatSpeedBuildUpDuration: number;
  /** Time for boat speed to return to normal (ms) */
  boatSpeedDecayDuration: number;
  /** Delay before rotation starts (ms) */
  autoRotationDelay: number;
  /** Duration of rotation (ms, 0 = until end) */
  autoRotationDuration: number;
};

export const DEFAULT_SIMULATION_CONFIG: SimulationConfig = {
  windBuildUpDuration: 2000,
  windDecayDuration: 6000,
  boatSpeedDelay: 500,
  boatSpeedBuildUpDuration: 4000,
  boatSpeedDecayDuration: 8000,
  autoRotationDelay: 0,
  autoRotationDuration: 0,
};

export type ConfigField = {
  key: keyof SimulationConfig;
  label: string;
  min: number;
  max: number;
  step: number;
};

const STEP_MS = 100;

export const CONFIG_FIELDS: ReadonlyArray<ConfigField> = [
  {
    key: "windBuildUpDuration",
    label: "Wind Build-Up Duration (ms)",
    min: 100,
    max: 10000,
    step: STEP_MS,
  },
  {
    key: "windDecayDuration",
    label: "Wind Decay Duration (ms)",
    min: 100,
    max: 10000,
    step: STEP_MS,
  },
  {
    key: "boatSpeedDelay",
    label: "Boat Speed Delay (ms)",
    min: 0,
    max: 5000,
    step: STEP_MS,
  },
  {
    key: "boatSpeedBuildUpDuration",
    label: "Boat Speed Build-Up Duration (ms)",
    min: 100,
    max: 10000,
    step: STEP_MS,
  },
  {
    key: "boatSpeedDecayDuration",
    label: "Boat Speed Decay Duration (ms)",
    min: 100,
    max: 10000,
    step: STEP_MS,
  },
  {
    key: "autoRotationDelay",
    label: "Auto-Rotation Delay (ms)",
    min: 0,
    max: 5000,
    step: STEP_MS,
  },
  {
    key: "autoRotationDuration",
    label: "Auto-Rotation Duration (ms, 0 = until end)",
    min: 0,
    max: 10000,
    step: STEP_MS,
  },
];

/**
 * Clamp a raw value into the field's range. Non-finite values fall back.
 */
export function sanitizeConfigValue(
  field: ConfigField,
  value: unknown,
  fallback: number
): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.round(Math.min(field.max, Math.max(field.min, value)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Turn any (possibly corrupt) value into a valid SimulationConfig.
 * Phase ordering is enforced by the timeline, so only ranges are checked here.
 */
export function sanitizeSimulationConfig(value: unknown): SimulationConfig {
  const source = isRecord(value) ? value : {};
  const result = { ...DEFAULT_SIMULATION_CONFIG };
  for (const field of CONFIG_FIELDS) {
    result[field.key] = sanitizeConfigValue(
      field,
      source[field.key],
      DEFAULT_SIMULATION_CONFIG[field.key]
    );
  }
  return result;
}
