import { useSetAtom } from "jotai";
import { useEffect, useState } from "react";
import { DESKTOP_MEDIA_QUERY } from "../constants/windSimulator";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { cancelSimulationAtom } from "../state/actions";
import { CanvasStage } from "./canvas/CanvasStage";
import { SimulationButtons } from "./canvas/SimulationButtons";
import { DesktopSpeedControl } from "./canvas/DesktopSpeedControl";
import { TwsControls } from "./canvas/TwsControls";
import { ZoomControls } from "./canvas/ZoomControls";
import { DesktopSidebar } from "./layout/DesktopSidebar";
import { MobileSimulationModal } from "./layout/MobileSimulationModal";

export function WindSimulator() {
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const cancelSimulation = useSetAtom(cancelSimulationAtom);

  useEffect(() => cancelSimulation, [cancelSimulation]);

  return (
    <div
      className="w-full h-full flex flex-col lg:flex-row gap-4 p-4 overflow-hidden"
      data-testid="wind-simulator"
    >
      <CanvasStage>
        <ZoomControls />
        <TwsControls />
        {isDesktop ? (
          <DesktopSpeedControl />
        ) : (
          <SimulationButtons onOpenSettings={() => setIsModalOpen(true)} />
        )}
      </CanvasStage>
      {isDesktop && <DesktopSidebar />}
      {!isDesktop && isModalOpen && (
        <MobileSimulationModal onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
}
