import { useAtomValue, useSetAtom } from "jotai";
import { ZOOM_LIMITS } from "../../constants/windSimulator";
import { changeZoomAtom, resetZoomAtom } from "../../state/actions";
import { zoomLevelAtom } from "../../state/windAtoms";
import { GlassButton } from "../shared/GlassButton";

const PERCENT = 100;

export function ZoomControls() {
  const zoomLevel = useAtomValue(zoomLevelAtom);
  const changeZoom = useSetAtom(changeZoomAtom);
  const resetZoom = useSetAtom(resetZoomAtom);
  const percent = `${Math.round(zoomLevel * PERCENT)}%`;

  return (
    <div
      className="absolute bottom-4 right-[4.5rem] flex flex-col gap-2"
      data-testid="zoom-controls"
    >
      <GlassButton
        variant="square"
        className="text-xl"
        onClick={() => changeZoom(1)}
        disabled={zoomLevel >= ZOOM_LIMITS.max}
        title="Zoom In"
        aria-label="Zoom in"
        testId="zoom-in-button"
      >
        +
      </GlassButton>
      <GlassButton
        variant="square"
        className="text-xs"
        onClick={resetZoom}
        title={`Reset Zoom (${percent})`}
        aria-label={`Reset zoom, currently ${percent}`}
        testId="zoom-reset-button"
      >
        {percent}
      </GlassButton>
      <GlassButton
        variant="square"
        className="text-xl"
        onClick={() => changeZoom(-1)}
        disabled={zoomLevel <= ZOOM_LIMITS.min}
        title="Zoom Out"
        aria-label="Zoom out"
        testId="zoom-out-button"
      >
        −
      </GlassButton>
    </div>
  );
}
