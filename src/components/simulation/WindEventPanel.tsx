import { WIND_EVENTS, WindEventKind } from "../../utils/windEvent";
import { AutoHeadUpCheckbox } from "./AutoHeadUpCheckbox";
import { SimulateEventButton } from "./SimulateEventButton";
import { SpeedSlider } from "./SpeedSlider";
import { WIND_EVENT_STYLES } from "./windEventStyles";

type Props = {
  kind: WindEventKind;
  onStarted?: () => void;
};

export function WindEventPanel({ kind, onStarted }: Props) {
  const styles = WIND_EVENT_STYLES[kind];

  return (
    <section
      className="glass rounded-2xl p-6 shadow-xl"
      data-testid={`${kind}-simulation-panel`}
    >
      <h3
        className={`font-bold text-xl mb-4 flex items-center gap-2 ${styles.title}`}
      >
        <span className={`w-4 h-4 rounded-full ${styles.dot}`} />
        {WIND_EVENTS[kind].title} Simulation
      </h3>
      <div className="space-y-4" data-testid={`${kind}-simulation-panel-body`}>
        <SpeedSlider kind={kind} />
        <AutoHeadUpCheckbox kind={kind} />
        <SimulateEventButton kind={kind} onStarted={onStarted} />
      </div>
    </section>
  );
}
