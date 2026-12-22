import { useAtomValue, useSetAtom } from "jotai";
import { startSimulationAtom } from "../../state/actions";
import {
  isSimulatingAtom,
  lastSimulationKindAtom,
} from "../../state/simulationAtoms";
import { SettingsIcon } from "../icons/SettingsIcon";
import { SpeedToggleButton } from "./SpeedToggleButton";

type Props = {
  onOpenSettings: () => void;
};

/**
 * Mobile overlay: re-runs the last simulation, or opens the settings the first time.
 */
export function SimulationButtons({ onOpenSettings }: Props) {
  const isSimulating = useAtomValue(isSimulatingAtom);
  const lastKind = useAtomValue(lastSimulationKindAtom);
  const start = useSetAtom(startSimulationAtom);

  function handleSimulate() {
    if (lastKind) start(lastKind);
    else onOpenSettings();
  }

  return (
    <div
      className="absolute bottom-4 left-4 flex gap-2"
      data-testid="simulation-buttons"
    >
      <button
        type="button"
        onClick={handleSimulate}
        disabled={isSimulating}
        className="glass-dark px-4 py-2 rounded-lg text-white font-medium hover:bg-white/20 transition-all shadow-lg"
        data-testid="simulate-button"
      >
        {isSimulating ? "Simulating..." : "Simulate"}
      </button>
      <button
        type="button"
        onClick={onOpenSettings}
        className="glass-dark p-2 rounded-lg text-white hover:bg-white/20 transition-all shadow-lg"
        data-testid="settings-button"
        aria-label="Simulation settings"
        aria-haspopup="dialog"
      >
        <SettingsIcon className="h-6 w-6" />
      </button>
      <SpeedToggleButton testId="speed-toggle-button-mobile" />
    </div>
  );
}
