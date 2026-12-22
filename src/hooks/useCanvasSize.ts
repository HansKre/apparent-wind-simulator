import { RefObject, useEffect, useState } from "react";

export type CanvasSize = {
  width: number;
  height: number;
};

/**
 * Tracks the CSS size of a container element with a ResizeObserver.
 */
export function useCanvasSize(
  containerRef: RefObject<HTMLElement | null>
): CanvasSize {
  const [size, setSize] = useState<CanvasSize>({ width: 0, height: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const rect = container.getBoundingClientRect();
      setSize((prev) =>
        prev.width === rect.width && prev.height === rect.height
          ? prev
          : { width: rect.width, height: rect.height }
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef]);

  return size;
}
