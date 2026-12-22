import { useSetAtom } from "jotai";
import { resetAllAtom } from "../../state/actions";
import { ResetIcon } from "../icons/ResetIcon";
import { GlassButton } from "../shared/GlassButton";

export function ResetAllButton() {
  const resetAll = useSetAtom(resetAllAtom);

  return (
    <GlassButton onClick={resetAll} testId="reset-all-button">
      <ResetIcon />
      Reset to Defaults
    </GlassButton>
  );
}
