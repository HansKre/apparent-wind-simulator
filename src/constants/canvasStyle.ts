/** Drawing styles for canvas primitives (sizes in CSS pixels). */

export const ARROWHEAD_SPREAD = Math.PI / 6;

export const FALLBACK_BOAT = {
  halfWidth: 8,
  halfLength: 20,
  mastLength: 30,
  mastWidth: 2,
} as const;

export const ARROW_STYLE = {
  lineWidth: 3,
  highlightedLineWidth: 5,
  glowBlur: 20,
  dash: [8, 6],
  handleRadius: 8,
  highlightedHandleRadius: 12,
  handleBorderWidth: 2,
} as const;

export const ARROW_LABEL = {
  fontSize: 14,
  paddingX: 20,
  height: 24,
  shadowBlur: 4,
  collisionPadding: 4,
  defaultMaxDistance: 140,
  fallbackDistance: 16,
  distances: [14, 18, 24, 34, 48, 68, 95, 140],
  angleOffsets: [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75],
} as const;

export const ANGLE_ARC = {
  lineWidth: 3,
  dash: [4, 4],
  titleFontSize: 16,
  subtitleFontSize: 12,
  paddingX: 30,
  subtitlePaddingX: 20,
  height: 36,
  heightWithSubtitle: 52,
  titleOffsetWithSubtitle: 8,
  subtitleOffset: 12,
  collisionPadding: 6,
  preferredGap: 20,
  fallbackGap: 50,
  shadowBlur: 8,
  gaps: [14, 28, 48, 70, 95, 125, 160],
  angleOffsets: [
    0,
    0.2,
    -0.2,
    0.4,
    -0.4,
    0.8,
    -0.8,
    Math.PI / 2,
    -Math.PI / 2,
    Math.PI,
  ],
} as const;

export const STATUS = {
  padding: 20,
  lineHeight: 20,
  fontSize: 14,
  shadowBlur: 4,
} as const;

/** Source region of the left boat in boat.svg */
export const BOAT_SVG = { height: 744.09444, leftBoatWidth: 220 } as const;

export const NO_GO_STYLE = {
  dash: [8, 4],
  lineWidth: 2,
  activeLineWidth: 2.5,
} as const;
