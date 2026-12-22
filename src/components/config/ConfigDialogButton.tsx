import { useState } from "react";
import { SlidersIcon } from "../icons/SlidersIcon";
import { GlassButton } from "../shared/GlassButton";
import { SimulationConfigDialog } from "./SimulationConfigDialog";

export function ConfigDialogButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <GlassButton
        onClick={() => setIsOpen(true)}
        testId="open-config-dialog-button"
        aria-haspopup="dialog"
      >
        <SlidersIcon />
        Configure Simulation Timing
      </GlassButton>
      {isOpen && <SimulationConfigDialog onClose={() => setIsOpen(false)} />}
    </>
  );
}
