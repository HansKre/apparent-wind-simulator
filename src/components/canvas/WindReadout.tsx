import { useAtomValue } from "jotai";
import {
  apparentWindAtom,
  boatDirectionAtom,
  boatSpeedAtom,
  trueWindAngleAtom,
  trueWindSpeedAtom,
} from "../../state/windAtoms";
import {
  formatAngle,
  formatSpeed,
  signedAngleDiff,
} from "../../utils/windCalculations";

type Props = {
  id: string;
};

/**
 * Visually hidden text alternative for the values drawn on the canvas.
 */
export function WindReadout({ id }: Props) {
  const trueWindSpeed = useAtomValue(trueWindSpeedAtom);
  const trueWindAngle = useAtomValue(trueWindAngleAtom);
  const boatSpeed = useAtomValue(boatSpeedAtom);
  const boatDirection = useAtomValue(boatDirectionAtom);
  const apparent = useAtomValue(apparentWindAtom);
  const twa = Math.abs(signedAngleDiff(boatDirection, trueWindAngle));
  const awa = Math.abs(signedAngleDiff(boatDirection, apparent.angle));

  return (
    <p id={id} className="sr-only" data-testid="wind-readout">
      {`True wind ${formatSpeed(trueWindSpeed)} knots, ${formatAngle(twa)}° TWA. ` +
        `Boat speed ${formatSpeed(boatSpeed)} knots. ` +
        `Apparent wind ${formatSpeed(apparent.speed)} knots, ${formatAngle(awa)}° AWA.`}
    </p>
  );
}
