import { RefObject, useEffect } from "react";
import { renderScene, SceneState } from "../utils/renderScene";

/**
 * Sizes the canvas backing store for the device pixel ratio and redraws the
 * scene whenever it changes.
 */
export function useCanvasRenderer(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  scene: SceneState
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || scene.width === 0 || scene.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const backingWidth = Math.round(scene.width * dpr);
    const backingHeight = Math.round(scene.height * dpr);
    if (canvas.width !== backingWidth) canvas.width = backingWidth;
    if (canvas.height !== backingHeight) canvas.height = backingHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderScene(ctx, scene);
  }, [canvasRef, scene]);
}
