import { SvgIcon } from "./SvgIcon";

type Props = {
  className?: string;
};

export function UnlinkIcon({ className }: Props) {
  return (
    <SvgIcon className={className} testId="unlink-icon">
      <path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" />
      <path d="M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
      <path d="M4 4l16 16" />
    </SvgIcon>
  );
}
