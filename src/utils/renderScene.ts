import { CANVAS_CONFIG, COLORS } from "../constants/windSimulator";
import {
  ArrowSegment,
  BoundingBox,
  drawAngleBetweenArrows,
  drawArrow,
  drawBoat,
  drawGoNoGoZone,
  drawSimulationStatus,
  Obstacles,
  SimulationStatus,
} from "./canvasDrawing";
import {
  calculateBowAngles,
  calculateVectorEndpoints,
  VectorEndpoints,
} from "./vectorCalculations";
import { formatAngle, getPointOfSail, Vector2D } from "./windCalculations";

export type DragTarget = "trueWind" | "inducedWind" | "boat";

export type SceneState = {
  width: number;
  height: number;
  boat: Vector2D;
  zoomLevel: number;
  trueWindSpeed: number;
  trueWindAngle: number;
  boatSpeed: number;
  boatDirection: number;
  apparentWindSpeed: number;
  dragTarget: DragTarget | null;
  boatImage: HTMLImageElement | null;
  status: SimulationStatus | null;
};

const AWS_LABEL = { positionRatio: 0.3, maxDistance: 22 } as const;

function buildArrowSegments(e: VectorEndpoints): ArrowSegment[] {
  return [
    { name: "solid-iws", start: e.inducedStart, end: e.bow },
    { name: "solid-tws", start: e.trueWindTail, end: e.bow },
    { name: "dashed-iws", start: e.dashedInducedStart, end: e.trueWindTail },
    { name: "dashed-aws", start: e.dashedInducedStart, end: e.bow },
  ];
}

function buildBoatBox(boat: Vector2D, zoomLevel: number): BoundingBox {
  const halfWidth = CANVAS_CONFIG.boatHalfWidth * zoomLevel;
  const halfLength = CANVAS_CONFIG.boatHalfLength * zoomLevel;
  return {
    minX: boat.x - halfWidth,
    maxX: boat.x + halfWidth,
    minY: boat.y - halfLength,
    maxY: boat.y + halfLength,
  };
}

export function renderScene(ctx: CanvasRenderingContext2D, scene: SceneState) {
  ctx.clearRect(0, 0, scene.width, scene.height);

  const endpoints = calculateVectorEndpoints({
    boatX: scene.boat.x,
    boatY: scene.boat.y,
    trueWindSpeed: scene.trueWindSpeed,
    trueWindAngle: scene.trueWindAngle,
    boatSpeed: scene.boatSpeed,
    boatDirection: scene.boatDirection,
    zoomLevel: scene.zoomLevel,
  });
  const angles = calculateBowAngles(endpoints);

  drawBoat(
    ctx,
    scene.boat,
    scene.boatDirection,
    scene.zoomLevel,
    scene.boatImage
  );
  drawGoNoGoZone(ctx, {
    origin: endpoints.bow,
    boatDirection: scene.boatDirection,
    canvasSize: { width: scene.width, height: scene.height },
    isActive: angles.isInNoSailZone,
  });

  const obstacles: Obstacles = {
    arrows: buildArrowSegments(endpoints),
    labels: [],
    boatBox: buildBoatBox(scene.boat, scene.zoomLevel),
    bounds: {
      minX: 0,
      maxX: scene.width,
      minY: CANVAS_CONFIG.overlayInset,
      maxY: scene.height - CANVAS_CONFIG.overlayInset,
    },
  };
  const addLabel = (label: ReturnType<typeof drawArrow>) => {
    if (label) obstacles.labels.push(label);
  };

  addLabel(
    drawArrow(ctx, {
      start: endpoints.inducedStart,
      end: endpoints.bow,
      color: COLORS.inducedWind,
      highlighted: scene.dragTarget === "inducedWind",
      showDragHandle: true,
      label: {
        speed: scene.boatSpeed,
        abbreviation: "IWS",
        awayFrom: endpoints.trueWindTail,
      },
      obstacles,
    })
  );
  addLabel(
    drawArrow(ctx, {
      start: endpoints.trueWindTail,
      end: endpoints.bow,
      color: COLORS.trueWind,
      highlighted: scene.dragTarget === "trueWind",
      showDragHandle: true,
      label: {
        speed: scene.trueWindSpeed,
        abbreviation: "TWS",
        awayFrom: endpoints.inducedStart,
      },
      obstacles,
    })
  );
  drawArrow(ctx, {
    start: endpoints.dashedInducedStart,
    end: endpoints.trueWindTail,
    color: COLORS.inducedWind,
    dashed: true,
    obstacles,
  });
  addLabel(
    drawArrow(ctx, {
      start: endpoints.dashedInducedStart,
      end: endpoints.bow,
      color: COLORS.apparentWind,
      dashed: true,
      label: {
        speed: scene.apparentWindSpeed,
        abbreviation: "AWS",
        awayFrom: endpoints.trueWindTail,
        ...AWS_LABEL,
      },
      obstacles,
    })
  );

  drawAngleBetweenArrows(ctx, {
    origin: endpoints.bow,
    fromAngle: angles.iwsAngle,
    toAngle: angles.awsAngle,
    radius: CANVAS_CONFIG.angleBetweenAWSArrowsRadius,
    color: COLORS.apparentWind,
    obstacles,
  });
  addLabel(
    drawAngleBetweenArrows(ctx, {
      origin: endpoints.bow,
      fromAngle: angles.iwsAngle,
      toAngle: angles.twsAngle,
      radius: CANVAS_CONFIG.angleBetweenArrowsRadius,
      color: COLORS.trueWind,
      label: {
        segments: [
          { text: `${formatAngle(angles.twa)}° TWA`, color: COLORS.trueWind },
          { text: " | ", color: COLORS.labelSeparator },
          {
            text: `${formatAngle(angles.awa)}° AWA`,
            color: COLORS.apparentWind,
          },
        ],
        subtitle: getPointOfSail(angles.twa).label,
      },
      obstacles,
    })
  );

  if (scene.status) {
    drawSimulationStatus(ctx, scene.width, scene.status);
  }
}
