import { InlineConfigToggle } from "../config/InlineConfigToggle";
import { Modal } from "../shared/Modal";
import { SimulationControls } from "../simulation/SimulationControls";

type Props = {
  onClose: () => void;
};

export function MobileSimulationModal({ onClose }: Props) {
  return (
    <Modal title="Simulations" onClose={onClose} testId="simulation-modal">
      <div className="p-4" data-testid="simulation-modal-body">
        <SimulationControls onStarted={onClose}>
          <InlineConfigToggle />
        </SimulationControls>
      </div>
    </Modal>
  );
}
