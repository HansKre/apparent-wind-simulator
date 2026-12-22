import { useAtomValue, useSetAtom } from "jotai";
import { toggleSpeedAtom } from "../../state/actions";
import { speedMultiplierAtom } from "../../state/simulationAtoms";
import { GlassButton } from "../shared/GlassButton";

type Props = {
  testId: string;
};

export function SpeedToggleButton({ testId }: Props) {
  const speedMultiplier = useAtomValue(speedMultiplierAtom);
  const toggleSpeed = useSetAtom(toggleSpeedAtom);
  const isSlow = speedMultiplier !== 1;

  return (
    <GlassButton
      variant="squareDark"
      className={`text-xs ${isSlow ? "bg-amber-600/40" : ""}`}
      onClick={toggleSpeed}
      title="Toggle animation speed (0.5x / 1x)"
      aria-pressed={isSlow}
      testId={testId}
    >
      {`${speedMultiplier}x`}
    </GlassButton>
  );
}
