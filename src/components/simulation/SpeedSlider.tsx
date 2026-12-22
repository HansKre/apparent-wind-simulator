import { useAtom, useAtomValue } from "jotai";
import { useId } from "react";
import { COLORS, WIND_EVENT_SPEED_LIMITS } from "../../constants/windSimulator";
import {
  isSimulatingAtom,
  windEventSpeedAtoms,
} from "../../state/simulationAtoms";
import { WIND_EVENTS, WindEventKind } from "../../utils/windEvent";
import { formatSpeed } from "../../utils/windCalculations";
import { WIND_EVENT_STYLES } from "./windEventStyles";

type Props = {
  kind: WindEventKind;
};

const PERCENT = 100;

export function SpeedSlider({ kind }: Props) {
  const inputId = useId();
  const [value, setValue] = useAtom(windEventSpeedAtoms[kind]);
  const disabled = useAtomValue(isSimulatingAtom);
  const { title, sign } = WIND_EVENTS[kind];
  const accent = WIND_EVENT_STYLES[kind].accentColor;
  const { min, max, step } = WIND_EVENT_SPEED_LIMITS;
  const progress = ((value - min) / (max - min)) * PERCENT;

  return (
    <div data-testid={`${kind}-speed-slider`}>
      <div
        className="flex justify-between items-center mb-2"
        data-testid={`${kind}-speed-slider-header`}
      >
        <label htmlFor={inputId} className="text-white/80">
          {title} Speed:
        </label>
        <span className="text-white font-bold text-lg">
          {sign < 0 ? "-" : ""}
          {formatSpeed(value)} <span className="text-sm">knots</span>
        </span>
      </div>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: disabled
            ? COLORS.sliderTrack
            : `linear-gradient(to right, ${accent} 0%, ${accent} ${progress}%, ${COLORS.sliderTrack} ${progress}%, ${COLORS.sliderTrack} 100%)`,
        }}
        data-testid={`${kind}-speed-input`}
      />
    </div>
  );
}
