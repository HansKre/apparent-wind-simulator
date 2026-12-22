import { useState } from "react";
import { GlassButton } from "../shared/GlassButton";
import { ResetConfigButton } from "./ResetConfigButton";
import { SimulationConfigPanel } from "./SimulationConfigPanel";
import { TimingHint } from "./TimingHint";

export function InlineConfigToggle() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="flex flex-col gap-4" data-testid="inline-config">
      <GlassButton
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-sm"
        testId="toggle-config-button"
        aria-expanded={isExpanded}
      >
        {isExpanded ? "Hide" : "Show"} Simulation Timing Settings
      </GlassButton>
      {isExpanded && (
        <div data-testid="inline-config-body">
          <div
            className="flex justify-between items-start"
            data-testid="inline-config-header"
          >
            <TimingHint />
            <ResetConfigButton />
          </div>
          <SimulationConfigPanel />
        </div>
      )}
    </div>
  );
}
