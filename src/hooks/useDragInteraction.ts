import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { PointerEvent, useRef, useState } from "react";
import {
  BOAT_LIMITS,
  CANVAS_CONFIG,
  WIND_LIMITS,
  ZOOM_LIMITS,
} from "../constants/windSimulator";
import { togglePauseAtom } from "../state/actions";
import { coupledModeAtom } from "../state/settingsAtoms";
import { isSimulatingAtom } from "../state/simulationAtoms";
import {
  boatDirectionAtom,
  boatOffsetAtom,
  boatSpeedAtom,
  trueWindAngleAtom,
  trueWindSpeedAtom,
  zoomLevelAtom,
} from "../state/windAtoms";
import { DragTarget } from "../utils/renderScene";
import {
  calculateBow,
  calculateVectorEndpoints,
  pixelsPerKnot,
} from "../utils/vectorCalculations";
import {
  cartesianToPolar,
  clamp,
  distance,
  normalizeAngle,
  Vector2D,
} from "../utils/windCalculations";

type DragSession = {
  target: DragTarget;
  start: Vector2D;
  startOffset: Vector2D;
  coupledRatio: number;
  hasReachedZero: boolean;
  moved: boolean;
};

type PinchSession = {
  initialDistance: number;
  initialZoom: number;
  lastMidpoint: Vector2D;
};

export type CanvasCursor = "grab" | "grabbing" | "move";

type Props = {
  center: Vector2D;
};

function midpoint(a: Vector2D, b: Vector2D): Vector2D {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function useDragInteraction({ center }: Props) {
  const [trueWindSpeed, setTrueWindSpeed] = useAtom(trueWindSpeedAtom);
  const [trueWindAngle, setTrueWindAngle] = useAtom(trueWindAngleAtom);
  const [boatSpeed, setBoatSpeed] = useAtom(boatSpeedAtom);
  const [boatDirection, setBoatDirection] = useAtom(boatDirectionAtom);
  const [boatOffset, setBoatOffset] = useAtom(boatOffsetAtom);
  const [zoomLevel, setZoomLevel] = useAtom(zoomLevelAtom);
  const coupledMode = useAtomValue(coupledModeAtom);
  const isSimulating = useAtomValue(isSimulatingAtom);
  const togglePause = useSetAtom(togglePauseAtom);

  const pointersRef = useRef(new Map<number, Vector2D>());
  const dragRef = useRef<DragSession | null>(null);
  const pinchRef = useRef<PinchSession | null>(null);
  const [dragTarget, setDragTarget] = useState<DragTarget | null>(null);
  const [isOverHandle, setIsOverHandle] = useState(false);

  const boat = { x: center.x + boatOffset.x, y: center.y + boatOffset.y };
  const scale = pixelsPerKnot(zoomLevel);

  function toCanvas(e: PointerEvent<HTMLCanvasElement>): Vector2D {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function hitHandle(point: Vector2D): DragTarget | null {
    if (isSimulating) return null;
    const endpoints = calculateVectorEndpoints({
      boatX: boat.x,
      boatY: boat.y,
      trueWindSpeed,
      trueWindAngle,
      boatSpeed,
      boatDirection,
      zoomLevel,
    });
    const near = (p: Vector2D) =>
      distance(point.x, point.y, p.x, p.y) < CANVAS_CONFIG.hitRadius;
    if (near(endpoints.trueWindTail)) return "trueWind";
    if (near(endpoints.inducedStart)) return "inducedWind";
    return null;
  }

  function endDrag() {
    dragRef.current = null;
    setDragTarget(null);
  }

  function startPinch() {
    const [a, b] = [...pointersRef.current.values()];
    const initialDistance = distance(a.x, a.y, b.x, b.y);
    endDrag();
    pinchRef.current =
      initialDistance > 0
        ? {
            initialDistance,
            initialZoom: zoomLevel,
            lastMidpoint: midpoint(a, b),
          }
        : null;
  }

  function updatePinch(pinch: PinchSession) {
    const [a, b] = [...pointersRef.current.values()];
    const mid = midpoint(a, b);
    const ratio = distance(a.x, a.y, b.x, b.y) / pinch.initialDistance;
    setZoomLevel(
      clamp(pinch.initialZoom * ratio, ZOOM_LIMITS.min, ZOOM_LIMITS.max)
    );
    const dx = mid.x - pinch.lastMidpoint.x;
    const dy = mid.y - pinch.lastMidpoint.y;
    setBoatOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    pinch.lastMidpoint = mid;
  }

  function dragTrueWind(point: Vector2D, session: DragSession) {
    const bow = calculateBow(boat.x, boat.y, boatDirection, zoomLevel);
    const polar = cartesianToPolar(point.x - bow.x, point.y - bow.y);
    const speed = clamp(
      polar.speed / scale,
      WIND_LIMITS.minSpeed,
      WIND_LIMITS.maxSpeed
    );
    setTrueWindSpeed(speed);
    setTrueWindAngle(polar.angle);
    if (coupledMode) {
      setBoatSpeed(
        clamp(
          speed * session.coupledRatio,
          BOAT_LIMITS.minSpeed,
          BOAT_LIMITS.maxSpeed
        )
      );
    }
  }

  function dragInducedWind(point: Vector2D, session: DragSession) {
    const bow = calculateBow(boat.x, boat.y, boatDirection, zoomLevel);
    const polar = cartesianToPolar(point.x - bow.x, point.y - bow.y);
    let speed = clamp(
      polar.speed / scale,
      BOAT_LIMITS.minSpeed,
      BOAT_LIMITS.maxSpeed
    );

    // Once speed hits zero during a drag it stays there (no bounce through the boat)
    if (session.hasReachedZero || speed < BOAT_LIMITS.zeroThreshold) {
      session.hasReachedZero = true;
      speed = 0;
    }
    setBoatSpeed(speed);

    // Below this speed only the length changes, so the boat does not flip
    if (speed >= BOAT_LIMITS.minSpeedForHeadingChange) {
      setBoatDirection(normalizeAngle(polar.angle));
    }
  }

  function dragBoat(point: Vector2D, session: DragSession) {
    setBoatOffset({
      x: session.startOffset.x + point.x - session.start.x,
      y: session.startOffset.y + point.y - session.start.y,
    });
  }

  function onPointerDown(e: PointerEvent<HTMLCanvasElement>) {
    const point = toCanvas(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, point);

    if (pointersRef.current.size === 2) {
      startPinch();
      return;
    }
    if (pointersRef.current.size > 2) return;

    const target = hitHandle(point) ?? "boat";
    dragRef.current = {
      target,
      start: point,
      startOffset: boatOffset,
      coupledRatio: trueWindSpeed > 0 ? boatSpeed / trueWindSpeed : 0,
      hasReachedZero: false,
      moved: false,
    };
    setDragTarget(target);
  }

  function onPointerMove(e: PointerEvent<HTMLCanvasElement>) {
    const point = toCanvas(e);
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, point);
    }

    const pinch = pinchRef.current;
    if (pinch && pointersRef.current.size === 2) {
      updatePinch(pinch);
      return;
    }

    const session = dragRef.current;
    if (!session) {
      setIsOverHandle(hitHandle(point) !== null);
      return;
    }

    const moved = distance(point.x, point.y, session.start.x, session.start.y);
    if (!session.moved && moved < CANVAS_CONFIG.dragThreshold) return;
    session.moved = true;

    if (session.target === "trueWind") dragTrueWind(point, session);
    else if (session.target === "inducedWind") dragInducedWind(point, session);
    else dragBoat(point, session);
  }

  function onPointerUp(e: PointerEvent<HTMLCanvasElement>) {
    const point = toCanvas(e);
    const session = dragRef.current;
    pointersRef.current.delete(e.pointerId);

    if (pinchRef.current) {
      if (pointersRef.current.size < 2) pinchRef.current = null;
      if (pointersRef.current.size === 0) endDrag();
      return;
    }

    const isClick =
      session !== null &&
      distance(point.x, point.y, session.start.x, session.start.y) <
        CANVAS_CONFIG.clickTolerance;
    endDrag();
    if (isClick && isSimulating) togglePause();
  }

  function onPointerCancel(e: PointerEvent<HTMLCanvasElement>) {
    pointersRef.current.delete(e.pointerId);
    pinchRef.current = null;
    endDrag();
  }

  function onPointerLeave() {
    setIsOverHandle(false);
  }

  const cursor: CanvasCursor = dragTarget
    ? "grabbing"
    : isOverHandle
      ? "grab"
      : "move";

  return {
    dragTarget,
    cursor,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onPointerLeave,
    },
  };
}
