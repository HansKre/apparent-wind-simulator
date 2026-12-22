import { useSetAtom } from "jotai";
import { simulationConfigAtom } from "../../state/settingsAtoms";
import { DEFAULT_SIMULATION_CONFIG } from "../../utils/simulationConfig";

export function ResetConfigButton() {
  const setConfig = useSetAtom(simulationConfigAtom);

  return (
    <button
      type="button"
      onClick={() => setConfig(DEFAULT_SIMULATION_CONFIG)}
      className="px-3 py-1.5 text-sm text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
      data-testid="reset-config-button"
    >
      Reset to Defaults
    </button>
  );
}
