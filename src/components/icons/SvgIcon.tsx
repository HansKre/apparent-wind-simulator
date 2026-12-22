import { ReactNode } from "react";

type Props = {
  className?: string;
  testId: string;
  children: ReactNode;
};

export function SvgIcon({ className = "h-5 w-5", testId, children }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-testid={testId}
    >
      {children}
    </svg>
  );
}
