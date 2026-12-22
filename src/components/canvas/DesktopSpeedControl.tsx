import { SpeedToggleButton } from "./SpeedToggleButton";

export function DesktopSpeedControl() {
  return (
    <div
      className="absolute bottom-4 right-[8.5rem]"
      data-testid="speed-controls-desktop"
    >
      <SpeedToggleButton testId="speed-toggle-button" />
    </div>
  );
}
