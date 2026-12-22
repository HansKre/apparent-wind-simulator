import { ReactNode } from "react";
import { WIND_EVENT_KINDS } from "../../utils/windEvent";
import { CoupledModeToggle } from "./CoupledModeToggle";
import { ResetAllButton } from "./ResetAllButton";
import { WindEventPanel } from "./WindEventPanel";

type Props = {
  onStarted?: () => void;
  /** Rendered between the coupling toggle and the reset button */
  children?: ReactNode;
};

export function SimulationControls({ onStarted, children }: Props) {
  return (
    <div className="flex flex-col gap-4" data-testid="simulation-controls">
      {WIND_EVENT_KINDS.map((kind) => (
        <WindEventPanel key={kind} kind={kind} onStarted={onStarted} />
      ))}
      <CoupledModeToggle />
      {children}
      <ResetAllButton />
    </div>
  );
}
