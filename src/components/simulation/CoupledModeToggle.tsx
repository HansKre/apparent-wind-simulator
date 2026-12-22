import { useAtom } from "jotai";
import { coupledModeAtom } from "../../state/settingsAtoms";
import { LinkIcon } from "../icons/LinkIcon";
import { UnlinkIcon } from "../icons/UnlinkIcon";
import { GlassButton } from "../shared/GlassButton";

export function CoupledModeToggle() {
  const [enabled, setEnabled] = useAtom(coupledModeAtom);

  return (
    <GlassButton
      onClick={() => setEnabled(!enabled)}
      className={enabled ? "border border-emerald-500/30" : ""}
      testId="coupled-mode-toggle"
      aria-pressed={enabled}
      title={
        enabled
          ? "TWS-IWS coupling ON: dragging TWS adjusts IWS proportionally"
          : "TWS-IWS coupling OFF: TWS and IWS are independent"
      }
    >
      {enabled ? <LinkIcon /> : <UnlinkIcon />}
      <span className="text-sm">
        {enabled ? "TWS→IWS Coupled" : "TWS→IWS Independent"}
      </span>
    </GlassButton>
  );
}
