import { formatSpeed } from "../../utils/windCalculations";

type Props = {
  trueWindSpeed: number;
};

export function TwsDisplay({ trueWindSpeed }: Props) {
  const speed = formatSpeed(trueWindSpeed);

  return (
    <div
      className="w-12 h-12 glass-dark rounded-lg flex flex-col items-center justify-center text-white font-bold text-[10px] leading-tight text-center"
      title={`TWS: ${speed} kts`}
      data-testid="tws-display"
    >
      <span data-testid="tws-display-label">TWS</span>
      <span data-testid="tws-display-value">{speed}</span>
    </div>
  );
}
