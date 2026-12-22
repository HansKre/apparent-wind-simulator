import { useAtomValue, useSetAtom } from "jotai";
import { startSimulationAtom } from "../../state/actions";
import { isSimulatingAtom } from "../../state/simulationAtoms";
import { WIND_EVENTS, WindEventKind } from "../../utils/windEvent";
import { WIND_EVENT_STYLES } from "./windEventStyles";

type Props = {
  kind: WindEventKind;
  onStarted?: () => void;
};

export function SimulateEventButton({ kind, onStarted }: Props) {
  const isSimulating = useAtomValue(isSimulatingAtom);
  const start = useSetAtom(startSimulationAtom);

  function handleClick() {
    start(kind);
    onStarted?.();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isSimulating}
      className={`w-full py-3 px-4 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors shadow-lg hover:shadow-xl ${WIND_EVENT_STYLES[kind].button}`}
      data-testid={`simulate-${kind}-button`}
    >
      {isSimulating ? "Simulating..." : `Simulate ${WIND_EVENTS[kind].title}`}
    </button>
  );
}
