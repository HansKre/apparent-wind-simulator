import { useAtom, useAtomValue } from "jotai";
import { NO_GO_ANGLE } from "../../constants/windSimulator";
import { autoHeadUpAtoms } from "../../state/settingsAtoms";
import { isSimulatingAtom } from "../../state/simulationAtoms";
import { WIND_EVENTS, WindEventKind } from "../../utils/windEvent";
import { WIND_EVENT_STYLES } from "./windEventStyles";

type Props = {
  kind: WindEventKind;
};

export function AutoHeadUpCheckbox({ kind }: Props) {
  const [checked, setChecked] = useAtom(autoHeadUpAtoms[kind]);
  const disabled = useAtomValue(isSimulatingAtom);

  return (
    <label
      className="flex items-center gap-3 cursor-pointer"
      data-testid={`${kind}-auto-head-up-label`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        disabled={disabled}
        className={`w-5 h-5 bg-white/10 border-2 rounded-sm focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${WIND_EVENT_STYLES[kind].checkbox}`}
        data-testid={`${kind}-auto-head-up-checkbox`}
      />
      <span className="text-white font-medium select-none">
        {`Auto head-up/bear-away in ${WIND_EVENTS[kind].title.toLowerCase()} (${NO_GO_ANGLE}°)`}
      </span>
    </label>
  );
}
