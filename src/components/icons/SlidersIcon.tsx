import { SvgIcon } from "./SvgIcon";

type Props = {
  className?: string;
};

export function SlidersIcon({ className }: Props) {
  return (
    <SvgIcon className={className} testId="sliders-icon">
      <path d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
    </SvgIcon>
  );
}
