import { Modal } from "../shared/Modal";
import { ResetConfigButton } from "./ResetConfigButton";
import { SimulationConfigPanel } from "./SimulationConfigPanel";
import { TimingHint } from "./TimingHint";

type Props = {
  onClose: () => void;
};

export function SimulationConfigDialog({ onClose }: Props) {
  return (
    <Modal
      title="Simulation Timing"
      onClose={onClose}
      testId="config-dialog"
      widthClassName="max-w-xl"
      headerActions={<ResetConfigButton />}
    >
      <div className="p-6" data-testid="config-dialog-body">
        <TimingHint />
        <SimulationConfigPanel />
      </div>
    </Modal>
  );
}
