import {
  ANGLE_ARC,
  ARROW_LABEL,
  ARROW_STYLE,
  ARROWHEAD_SPREAD,
  BOAT_SVG,
  FALLBACK_BOAT,
  NO_GO_STYLE,
  STATUS,
} from "../constants/canvasStyle";
import {
  CANVAS_CONFIG,
  COLORS,
  FONT_FAMILY,
  NO_GO_ANGLE,
} from "../constants/windSimulator";
import {
  clamp,
  degToRad,
  normalizeAngle,
  polarToCartesian,
  signedAngleDiff,
  Vector2D,
} from "./windCalculations";

export type BoundingBox = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

export type LabelPosition = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ArrowSegment = {
  name?: string;
  start: Vector2D;
  end: Vector2D;
};

export type Obstacles = {
  arrows: ArrowSegment[];
  labels: LabelPosition[];
  boatBox?: BoundingBox;
  /** Visible canvas area labels must stay inside */
  bounds?: BoundingBox;
};

const QUARTER_TURN = Math.PI / 2;

export function drawBoat(
  ctx: CanvasRenderingContext2D,
  position: Vector2D,
  angle: number,
  zoomLevel: number,
  boatImage: HTMLImageElement | null
) {
  ctx.save();
  ctx.translate(position.x, position.y);
  ctx.rotate(degToRad(angle));

  if (boatImage) {
    const targetHeight = CANVAS_CONFIG.boatImageHeight * zoomLevel;
    const targetWidth =
      targetHeight * (BOAT_SVG.leftBoatWidth / BOAT_SVG.height);
    ctx.drawImage(
      boatImage,
      0,
      0,
      BOAT_SVG.leftBoatWidth,
      BOAT_SVG.height,
      -targetWidth / 2,
      -targetHeight / 2,
      targetWidth,
      targetHeight
    );
  } else {
    drawFallbackBoat(ctx, zoomLevel);
  }

  ctx.restore();
}

function drawFallbackBoat(ctx: CanvasRenderingContext2D, zoomLevel: number) {
  const w = FALLBACK_BOAT.halfWidth * zoomLevel;
  const l = FALLBACK_BOAT.halfLength * zoomLevel;
  ctx.fillStyle = COLORS.boatFallback;
  ctx.beginPath();
  ctx.moveTo(0, -l);
  ctx.lineTo(-w, l);
  ctx.lineTo(w, l);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = COLORS.boatFallback;
  ctx.lineWidth = FALLBACK_BOAT.mastWidth * zoomLevel;
  ctx.beginPath();
  ctx.moveTo(0, -l);
  ctx.lineTo(0, -FALLBACK_BOAT.mastLength * zoomLevel);
  ctx.stroke();
}

export type GoNoGoZoneOptions = {
  origin: Vector2D;
  boatDirection: number;
  canvasSize: { width: number; height: number };
  isActive: boolean;
};

export function drawGoNoGoZone(
  ctx: CanvasRenderingContext2D,
  { origin, boatDirection, canvasSize, isActive }: GoNoGoZoneOptions
) {
  ctx.save();

  const radius = Math.hypot(canvasSize.width, canvasSize.height);
  const left = polarToCartesian(
    radius,
    normalizeAngle(boatDirection - NO_GO_ANGLE)
  );
  const right = polarToCartesian(
    radius,
    normalizeAngle(boatDirection + NO_GO_ANGLE)
  );

  ctx.fillStyle = isActive ? COLORS.noSailZoneActive : COLORS.noSailZone;
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(origin.x + left.x, origin.y + left.y);
  ctx.lineTo(origin.x + right.x, origin.y + right.y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isActive
    ? COLORS.noSailZoneBorderActive
    : COLORS.noSailZoneBorder;
  ctx.lineWidth = isActive
    ? NO_GO_STYLE.activeLineWidth
    : NO_GO_STYLE.lineWidth;
  ctx.setLineDash(NO_GO_STYLE.dash);
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(origin.x + left.x, origin.y + left.y);
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(origin.x + right.x, origin.y + right.y);
  ctx.stroke();

  ctx.restore();
}

/**
 * Exact line-segment to axis-aligned bounding box intersection (Liang-Barsky)
 */
export function segmentIntersectsBox(
  segment: ArrowSegment,
  box: BoundingBox
): boolean {
  const { start, end } = segment;
  let t0 = 0;
  let t1 = 1;
  const dx = end.x - start.x;
  const dy = end.y - start.y;

  const p = [-dx, dx, -dy, dy];
  const q = [
    start.x - box.minX,
    box.maxX - start.x,
    start.y - box.minY,
    box.maxY - start.y,
  ];

  for (let i = 0; i < p.length; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return true;
}

function boxesOverlap(a: BoundingBox, b: BoundingBox): boolean {
  return (
    a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY
  );
}

function labelBox(label: LabelPosition, padding: number): BoundingBox {
  return {
    minX: label.x - label.width / 2 - padding,
    maxX: label.x + label.width / 2 + padding,
    minY: label.y - label.height / 2 - padding,
    maxY: label.y + label.height / 2 + padding,
  };
}

function clampAxis(value: number, min: number, max: number, length: number) {
  if (length > max - min) return (min + max) / 2;
  return clamp(value, min + length / 2, max - length / 2);
}

/**
 * Moves a centered box of `size` so it lies inside `bounds`, or centers it
 * where it is too large to fit.
 */
export function clampIntoBounds(
  point: Vector2D,
  size: { width: number; height: number },
  bounds: BoundingBox
): Vector2D {
  return {
    x: clampAxis(point.x, bounds.minX, bounds.maxX, size.width),
    y: clampAxis(point.y, bounds.minY, bounds.maxY, size.height),
  };
}

function isInside(inner: BoundingBox, outer: BoundingBox): boolean {
  return (
    inner.minX >= outer.minX &&
    inner.maxX <= outer.maxX &&
    inner.minY >= outer.minY &&
    inner.maxY <= outer.maxY
  );
}

/**
 * Checks if a candidate label is free from collisions with arrows, labels and
 * the boat, and lies inside the canvas bounds
 */
export function isPositionCollisionFree(
  candidate: LabelPosition,
  padding: number,
  obstacles: Partial<Obstacles>
): boolean {
  const box = labelBox(candidate, padding);

  if (obstacles.arrows?.some((a) => segmentIntersectsBox(a, box))) {
    return false;
  }
  if (obstacles.labels?.some((l) => boxesOverlap(box, labelBox(l, padding)))) {
    return false;
  }
  if (obstacles.boatBox && boxesOverlap(box, obstacles.boatBox)) {
    return false;
  }
  if (obstacles.bounds && !isInside(box, obstacles.bounds)) {
    return false;
  }
  return true;
}

/**
 * Text angle running from the arrow tip (`end`) towards `start`, flipped so text
 * is never upside-down.
 */
export function uprightTextAngle(start: Vector2D, end: Vector2D): number {
  const angle = Math.atan2(start.y - end.y, start.x - end.x);
  if (angle > QUARTER_TURN) return angle - Math.PI;
  if (angle < -QUARTER_TURN) return angle + Math.PI;
  return angle;
}

/** Axis-aligned size of a rotated rectangle */
export function rotatedBoxSize(width: number, height: number, angle: number) {
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  return {
    width: width * cos + height * sin,
    height: width * sin + height * cos,
  };
}

export type ArrowLabel = {
  speed: number;
  abbreviation: string;
  /** Prefer the side of the arrow facing away from this point */
  awayFrom?: Vector2D;
  /** Where along the arrow (0 = start, 1 = end) the label is anchored */
  positionRatio?: number;
  maxDistance?: number;
};

export type ArrowOptions = {
  start: Vector2D;
  end: Vector2D;
  color: string;
  highlighted?: boolean;
  showDragHandle?: boolean;
  dashed?: boolean;
  label?: ArrowLabel;
  obstacles: Obstacles;
};

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  options: ArrowOptions
): LabelPosition | null {
  drawArrowLine(ctx, options);
  return options.label ? drawArrowLabel(ctx, options, options.label) : null;
}

function drawArrowLine(
  ctx: CanvasRenderingContext2D,
  { start, end, color, highlighted, showDragHandle, dashed }: ArrowOptions
) {
  ctx.save();

  if (highlighted) {
    ctx.shadowColor = color;
    ctx.shadowBlur = ARROW_STYLE.glowBlur;
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = highlighted
    ? ARROW_STYLE.highlightedLineWidth
    : ARROW_STYLE.lineWidth;
  ctx.setLineDash(dashed ? ARROW_STYLE.dash : []);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  ctx.setLineDash([]);

  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const length = CANVAS_CONFIG.arrowLength;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(end.x, end.y);
  ctx.lineTo(
    end.x - length * Math.cos(angle - ARROWHEAD_SPREAD),
    end.y - length * Math.sin(angle - ARROWHEAD_SPREAD)
  );
  ctx.lineTo(
    end.x - length * Math.cos(angle + ARROWHEAD_SPREAD),
    end.y - length * Math.sin(angle + ARROWHEAD_SPREAD)
  );
  ctx.closePath();
  ctx.fill();

  if (showDragHandle) {
    ctx.fillStyle = highlighted ? COLORS.labelText : color;
    ctx.strokeStyle = COLORS.labelText;
    ctx.lineWidth = ARROW_STYLE.handleBorderWidth;
    ctx.beginPath();
    ctx.arc(
      start.x,
      start.y,
      highlighted
        ? ARROW_STYLE.highlightedHandleRadius
        : ARROW_STYLE.handleRadius,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawArrowLabel(
  ctx: CanvasRenderingContext2D,
  { start, end, obstacles }: ArrowOptions,
  label: ArrowLabel
): LabelPosition {
  ctx.save();
  ctx.fillStyle = COLORS.labelText;
  ctx.font = `${ARROW_LABEL.fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = COLORS.textShadow;
  ctx.shadowBlur = ARROW_LABEL.shadowBlur;

  const ratio = label.positionRatio ?? 0.5;
  const anchor = {
    x: start.x + (end.x - start.x) * ratio,
    y: start.y + (end.y - start.y) * ratio,
  };
  const text = `${label.speed.toFixed(1)} kt (${label.abbreviation})`;
  const textAngle = uprightTextAngle(start, end);
  const size = rotatedBoxSize(
    ctx.measureText(text).width + ARROW_LABEL.paddingX,
    ARROW_LABEL.height,
    textAngle
  );

  const arrowAngle = Math.atan2(end.y - start.y, end.x - start.x);
  const normals = orderNormals(anchor, arrowAngle, label.awayFrom);
  const maxDistance = label.maxDistance ?? ARROW_LABEL.defaultMaxDistance;
  const distances: number[] = ARROW_LABEL.distances.filter(
    (d) => d <= maxDistance
  );
  if (distances.length === 0) distances.push(maxDistance);

  const position =
    findArrowLabelPosition(anchor, normals, distances, size, obstacles) ??
    offsetPoint(
      anchor,
      Math.min(ARROW_LABEL.fallbackDistance, maxDistance),
      normals[0]
    );

  ctx.translate(position.x, position.y);
  ctx.rotate(textAngle);
  ctx.fillText(text, 0, 0);
  ctx.restore();

  return { ...position, ...size };
}

function offsetPoint(origin: Vector2D, dist: number, angle: number): Vector2D {
  return {
    x: origin.x + dist * Math.cos(angle),
    y: origin.y + dist * Math.sin(angle),
  };
}

function orderNormals(
  anchor: Vector2D,
  arrowAngle: number,
  awayFrom?: Vector2D
): [number, number] {
  const primary = arrowAngle + QUARTER_TURN;
  const secondary = arrowAngle - QUARTER_TURN;
  if (!awayFrom) return [primary, secondary];
  const p = offsetPoint(anchor, 1, primary);
  const s = offsetPoint(anchor, 1, secondary);
  const dPrimary = Math.hypot(p.x - awayFrom.x, p.y - awayFrom.y);
  const dSecondary = Math.hypot(s.x - awayFrom.x, s.y - awayFrom.y);
  return dSecondary > dPrimary ? [secondary, primary] : [primary, secondary];
}

function findArrowLabelPosition(
  anchor: Vector2D,
  normals: [number, number],
  distances: number[],
  size: { width: number; height: number },
  obstacles: Obstacles
): Vector2D | null {
  for (const dist of distances) {
    for (const offset of ARROW_LABEL.angleOffsets) {
      for (const normal of normals) {
        const candidate = offsetPoint(anchor, dist, normal + offset);
        if (
          isPositionCollisionFree(
            { ...candidate, ...size },
            ARROW_LABEL.collisionPadding,
            obstacles
          )
        ) {
          return candidate;
        }
      }
    }
  }
  return null;
}

export type LabelSegment = {
  text: string;
  color: string;
};

export type AngleLabel = {
  segments: LabelSegment[];
  subtitle?: string;
};

export type AngleArcOptions = {
  origin: Vector2D;
  fromAngle: number;
  toAngle: number;
  radius: number;
  color: string;
  label?: AngleLabel;
  obstacles: Obstacles;
};

export function drawAngleBetweenArrows(
  ctx: CanvasRenderingContext2D,
  options: AngleArcOptions
): LabelPosition | null {
  const { origin, fromAngle, toAngle, radius, color } = options;
  const diff = signedAngleDiff(fromAngle, toAngle);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = ANGLE_ARC.lineWidth;
  ctx.setLineDash(ANGLE_ARC.dash);
  ctx.beginPath();
  ctx.arc(
    origin.x,
    origin.y,
    radius,
    degToRad(fromAngle),
    degToRad(toAngle),
    diff < 0
  );
  ctx.stroke();
  ctx.restore();

  if (!options.label) return null;
  const bisector = degToRad(fromAngle + diff / 2);
  return drawAngleLabel(ctx, options, options.label, bisector);
}

function measureAngleLabel(ctx: CanvasRenderingContext2D, label: AngleLabel) {
  const text = label.segments.map((s) => s.text).join("");
  ctx.font = `bold ${ANGLE_ARC.titleFontSize}px ${FONT_FAMILY}`;
  const titleWidth = ctx.measureText(text).width;
  if (!label.subtitle) {
    return {
      titleWidth,
      width: titleWidth + ANGLE_ARC.paddingX,
      height: ANGLE_ARC.height,
    };
  }
  ctx.font = `${ANGLE_ARC.subtitleFontSize}px ${FONT_FAMILY}`;
  const subtitleWidth = ctx.measureText(label.subtitle).width;
  return {
    titleWidth,
    width: Math.max(
      titleWidth + ANGLE_ARC.paddingX,
      subtitleWidth + ANGLE_ARC.subtitlePaddingX
    ),
    height: ANGLE_ARC.heightWithSubtitle,
  };
}

function findAngleLabelPosition(
  { origin, radius, obstacles }: AngleArcOptions,
  bisector: number,
  size: { width: number; height: number }
): Vector2D {
  const candidates = ANGLE_ARC.gaps
    .flatMap((gap) =>
      ANGLE_ARC.angleOffsets.map((offset) => ({
        gap,
        point: offsetPoint(origin, radius + gap, bisector + offset),
      }))
    )
    .sort(
      (a, b) =>
        Math.abs(a.gap - ANGLE_ARC.preferredGap) -
        Math.abs(b.gap - ANGLE_ARC.preferredGap)
    );

  const free = candidates.find((c) =>
    isPositionCollisionFree(
      { ...c.point, ...size },
      ANGLE_ARC.collisionPadding,
      obstacles
    )
  );
  if (free) return free.point;
  const fallback = offsetPoint(
    origin,
    radius + ANGLE_ARC.fallbackGap,
    bisector
  );
  return obstacles.bounds
    ? clampIntoBounds(fallback, size, obstacles.bounds)
    : fallback;
}

function drawAngleLabel(
  ctx: CanvasRenderingContext2D,
  options: AngleArcOptions,
  label: AngleLabel,
  bisector: number
): LabelPosition {
  const size = measureAngleLabel(ctx, label);
  const position = findAngleLabelPosition(options, bisector, size);

  ctx.save();
  ctx.shadowColor = COLORS.textShadow;
  ctx.shadowBlur = ANGLE_ARC.shadowBlur;
  ctx.font = `bold ${ANGLE_ARC.titleFontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = "left";

  const titleY = label.subtitle
    ? position.y - ANGLE_ARC.titleOffsetWithSubtitle
    : position.y;
  let cursorX = position.x - size.titleWidth / 2;
  for (const segment of label.segments) {
    ctx.fillStyle = segment.color;
    ctx.fillText(segment.text, cursorX, titleY);
    cursorX += ctx.measureText(segment.text).width;
  }

  if (label.subtitle) {
    ctx.font = `${ANGLE_ARC.subtitleFontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.subtitleText;
    ctx.fillText(
      label.subtitle,
      position.x,
      position.y + ANGLE_ARC.subtitleOffset
    );
  }
  ctx.restore();

  return { ...position, width: size.width, height: size.height };
}

export type SimulationStatus = {
  phase: string;
  elapsed: number;
  duration: number;
  isPaused: boolean;
};

export function drawSimulationStatus(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  status: SimulationStatus
) {
  const x = canvasWidth - STATUS.padding;
  const y = STATUS.padding;

  ctx.save();
  ctx.font = `bold ${STATUS.fontSize}px monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillStyle = COLORS.statusText;
  ctx.shadowColor = COLORS.textShadow;
  ctx.shadowBlur = STATUS.shadowBlur;
  ctx.fillText(status.phase, x, y);
  ctx.fillText(
    `${status.elapsed}/${status.duration}ms`,
    x,
    y + STATUS.lineHeight
  );
  if (status.isPaused) {
    ctx.fillStyle = COLORS.statusPaused;
    ctx.fillText("⏸ PAUSED", x, y + 2 * STATUS.lineHeight);
  }
  ctx.restore();
}
