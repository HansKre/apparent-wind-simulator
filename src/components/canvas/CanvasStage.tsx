import { useAtomValue } from "jotai";
import { ReactNode, useId, useMemo, useRef } from "react";
import { useBoatImage } from "../../hooks/useBoatImage";
import { useCanvasRenderer } from "../../hooks/useCanvasRenderer";
import { useCanvasSize } from "../../hooks/useCanvasSize";
import { useDragInteraction } from "../../hooks/useDragInteraction";
import { animationStepAtom, isPausedAtom } from "../../state/simulationAtoms";
import {
  apparentWindAtom,
  boatDirectionAtom,
  boatOffsetAtom,
  boatSpeedAtom,
  trueWindAngleAtom,
  trueWindSpeedAtom,
  zoomLevelAtom,
} from "../../state/windAtoms";
import { SceneState } from "../../utils/renderScene";
import { WindReadout } from "./WindReadout";

const CURSOR_CLASSES = {
  grab: "cursor-grab",
  grabbing: "cursor-grabbing",
  move: "cursor-move",
} as const;

type Props = {
  /** Controls drawn on top of the canvas */
  children?: ReactNode;
};

export function CanvasStage({ children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutId = useId();
  const size = useCanvasSize(containerRef);
  const boatImage = useBoatImage();

  const trueWindSpeed = useAtomValue(trueWindSpeedAtom);
  const trueWindAngle = useAtomValue(trueWindAngleAtom);
  const boatSpeed = useAtomValue(boatSpeedAtom);
  const boatDirection = useAtomValue(boatDirectionAtom);
  const boatOffset = useAtomValue(boatOffsetAtom);
  const zoomLevel = useAtomValue(zoomLevelAtom);
  const apparent = useAtomValue(apparentWindAtom);
  const animationStep = useAtomValue(animationStepAtom);
  const isPaused = useAtomValue(isPausedAtom);

  const center = useMemo(
    () => ({ x: size.width / 2, y: size.height / 2 }),
    [size.width, size.height]
  );
  const { dragTarget, cursor, handlers } = useDragInteraction({ center });

  const scene = useMemo<SceneState>(
    () => ({
      width: size.width,
      height: size.height,
      boat: { x: center.x + boatOffset.x, y: center.y + boatOffset.y },
      zoomLevel,
      trueWindSpeed,
      trueWindAngle,
      boatSpeed,
      boatDirection,
      apparentWindSpeed: apparent.speed,
      dragTarget,
      boatImage,
      status: animationStep ? { ...animationStep, isPaused } : null,
    }),
    [
      size,
      center,
      boatOffset,
      zoomLevel,
      trueWindSpeed,
      trueWindAngle,
      boatSpeed,
      boatDirection,
      apparent.speed,
      dragTarget,
      boatImage,
      animationStep,
      isPaused,
    ]
  );
  useCanvasRenderer(canvasRef, scene);

  return (
    <div
      ref={containerRef}
      className="flex-1 glass-dark rounded-2xl shadow-2xl overflow-hidden relative min-h-[200px] lg:min-h-[450px]"
      data-testid="canvas-stage"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Wind triangle: true, induced and apparent wind vectors around the boat"
        aria-describedby={readoutId}
        className={`absolute inset-0 ${CURSOR_CLASSES[cursor]}`}
        style={{
          width: size.width,
          height: size.height,
          touchAction: "none",
        }}
        data-testid="wind-canvas"
        {...handlers}
      />
      <WindReadout id={readoutId} />
      {children}
    </div>
  );
}
