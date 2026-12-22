import { SimulationControls } from "../simulation/SimulationControls";
import { ConfigDialogButton } from "../config/ConfigDialogButton";

export function DesktopSidebar() {
  return (
    <aside className="w-80 shrink-0" data-testid="desktop-sidebar">
      <SimulationControls>
        <ConfigDialogButton />
      </SimulationControls>
    </aside>
  );
}
