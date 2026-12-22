import { ReactNode } from "react";
import { CloseIcon } from "../icons/CloseIcon";

type Props = {
  title: string;
  titleId: string;
  onClose: () => void;
  testId: string;
  children?: ReactNode;
};

export function ModalHeader({
  title,
  titleId,
  onClose,
  testId,
  children,
}: Props) {
  return (
    <div
      className="flex items-center justify-between p-4 border-b border-white/10"
      data-testid={testId}
    >
      <h2 id={titleId} className="text-xl font-semibold text-white">
        {title}
      </h2>
      <div
        className="flex items-center gap-2"
        data-testid={`${testId}-actions`}
      >
        {children}
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
          data-testid={`${testId}-close-button`}
          aria-label="Close dialog"
        >
          <CloseIcon className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
