import { useAtomValue, useSetAtom } from "jotai";
import { useCallback } from "react";
import { WIND_LIMITS } from "../../constants/windSimulator";
import { useRepeatAction } from "../../hooks/useRepeatAction";
import { changeTrueWindSpeedAtom } from "../../state/actions";
import { isSimulatingAtom } from "../../state/simulationAtoms";
import { trueWindSpeedAtom } from "../../state/windAtoms";
import { formatSpeed } from "../../utils/windCalculations";
import { GlassButton } from "../shared/GlassButton";
import { TwsDisplay } from "./TwsDisplay";

export function TwsControls() {
  const trueWindSpeed = useAtomValue(trueWindSpeedAtom);
  const isSimulating = useAtomValue(isSimulatingAtom);
  const changeSpeed = useSetAtom(changeTrueWindSpeedAtom);

  const increase = useCallback(() => changeSpeed(1), [changeSpeed]);
  const decrease = useCallback(() => changeSpeed(-1), [changeSpeed]);
  const canIncrease = !isSimulating && trueWindSpeed < WIND_LIMITS.maxSpeed;
  const canDecrease = !isSimulating && trueWindSpeed > WIND_LIMITS.minSpeed;
  const increaseHandlers = useRepeatAction(increase, {
    disabled: !canIncrease,
  });
  const decreaseHandlers = useRepeatAction(decrease, {
    disabled: !canDecrease,
  });
  const step = formatSpeed(WIND_LIMITS.step);

  return (
    <div
      className="absolute bottom-4 right-4 flex flex-col gap-2"
      data-testid="tws-controls"
    >
      <GlassButton
        variant="squareDark"
        className="text-xl"
        disabled={!canIncrease}
        title={`Increase TWS by ${step} kts`}
        aria-label={`Increase true wind speed by ${step} knots`}
        testId="tws-increase-button"
        {...increaseHandlers}
      >
        +
      </GlassButton>
      <TwsDisplay trueWindSpeed={trueWindSpeed} />
      <GlassButton
        variant="squareDark"
        className="text-xl"
        disabled={!canDecrease}
        title={`Decrease TWS by ${step} kts`}
        aria-label={`Decrease true wind speed by ${step} knots`}
        testId="tws-decrease-button"
        {...decreaseHandlers}
      >
        −
      </GlassButton>
    </div>
  );
}
