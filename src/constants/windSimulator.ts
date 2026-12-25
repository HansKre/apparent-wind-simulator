export const COLORS = {
  trueWind: "#3b82f6",
  inducedWind: "#10b981",
  apparentWind: "#ef4444",
  noSailZone: "rgba(239, 68, 68, 0.15)",
  noSailZoneActive: "rgba(239, 68, 68, 0.4)",
  noSailZoneBorder: "rgba(239, 68, 68, 0.5)",
  noSailZoneBorderActive: "rgba(239, 68, 68, 0.85)",
  labelText: "#ffffff",
  labelSeparator: "rgba(255, 255, 255, 0.8)",
  subtitleText: "rgba(255, 255, 255, 0.9)",
  statusText: "rgba(255, 255, 255, 0.95)",
  statusPaused: "rgba(255, 193, 7, 0.95)",
  textShadow: "rgba(0, 0, 0, 0.7)",
  boatFallback: "#000000",
  gust: "#fbbf24",
  lull: "#06b6d4",
  sliderTrack: "rgba(255, 255, 255, 0.2)",
} as const;

export const FONT_FAMILY = "system-ui, sans-serif";

export const CANVAS_CONFIG = {
  pxPerKnot: 15,
  bowOffset: 40,
  hitRadius: 20,
  arrowLength: 15,
  angleBetweenArrowsRadius: 48,
  angleBetweenAWSArrowsRadius: 26,
  boatHalfWidth: 25,
  boatHalfLength: 45,
  boatImageHeight: 80,
  clickTolerance: 5,
  dragThreshold: 2,
  /** Height of the button rows drawn over the canvas top and bottom */
  overlayInset: 72,
} as const;

export const WIND_LIMITS = {
  minSpeed: 0.1,
  maxSpeed: 30,
  step: 0.1,
} as const;

export const BOAT_LIMITS = {
  minSpeed: 0,
  maxSpeed: 30,
  zeroThreshold: 0.1,
  minSpeedForHeadingChange: 3,
} as const;

export const ZOOM_LIMITS = {
  min: 0.5,
  max: 3,
  step: 0.25,
  default: 1,
  compactDefault: 0.75,
} as const;

export const NO_GO_ANGLE = 45;

export const DEFAULT_WIND_STATE = {
  trueWindSpeed: 12,
  trueWindAngle: 90,
  boatSpeed: 6,
  boatDirection: 0,
} as const;

export const DEFAULT_SETTINGS = {
  coupledMode: false,
  autoHeadUpGust: true,
  autoHeadUpLull: true,
  gustSpeed: 10,
  lullSpeed: 5,
} as const;

export const WIND_EVENT_SPEED_LIMITS = {
  min: 5,
  max: 25,
  step: 0.5,
} as const;

/** Boat speed change relative to the wind event magnitude. */
export const BOAT_SPEED_RESPONSE = 0.4;

export const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

/** Screens too narrow for the default wind vectors at 100% zoom. */
export const COMPACT_MEDIA_QUERY = "(max-width: 479px)";
