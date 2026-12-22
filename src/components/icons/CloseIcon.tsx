import { SvgIcon } from "./SvgIcon";

type Props = {
  className?: string;
};

export function CloseIcon({ className }: Props) {
  return (
    <SvgIcon className={className} testId="close-icon">
      <path d="M6 18L18 6M6 6l12 12" />
    </SvgIcon>
  );
}
