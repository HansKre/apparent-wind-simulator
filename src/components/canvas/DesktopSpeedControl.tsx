import { SpeedToggleButton } from "./SpeedToggleButton";

export function DesktopSpeedControl() {
  return (
    <div
      className="absolute bottom-4 right-34"
      data-testid="speed-controls-desktop"
    >
      <SpeedToggleButton testId="speed-toggle-button" />
    </div>
  );
}
