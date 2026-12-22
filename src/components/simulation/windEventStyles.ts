import { COLORS } from "../../constants/windSimulator";
import { WindEventKind } from "../../utils/windEvent";

export type WindEventStyle = {
  accentColor: string;
  title: string;
  dot: string;
  checkbox: string;
  button: string;
};

export const WIND_EVENT_STYLES: Record<WindEventKind, WindEventStyle> = {
  gust: {
    accentColor: COLORS.gust,
    title: "text-amber-400",
    dot: "bg-amber-500",
    checkbox: "text-amber-500 border-amber-500/30 focus:ring-amber-500",
    button: "bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/50",
  },
  lull: {
    accentColor: COLORS.lull,
    title: "text-cyan-400",
    dot: "bg-cyan-500",
    checkbox: "text-cyan-500 border-cyan-500/30 focus:ring-cyan-500",
    button: "bg-cyan-500 hover:bg-cyan-600 disabled:bg-cyan-500/50",
  },
};
