import { COMPACT_MEDIA_QUERY, ZOOM_LIMITS } from "../constants/windSimulator";

/**
 * Default zoom, smaller on narrow screens so the default wind vectors fit.
 */
export function defaultZoom(): number {
  const isCompact =
    typeof globalThis.matchMedia === "function" &&
    globalThis.matchMedia(COMPACT_MEDIA_QUERY).matches;
  return isCompact ? ZOOM_LIMITS.compactDefault : ZOOM_LIMITS.default;
}
