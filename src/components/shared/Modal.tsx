import { ReactNode, useEffect, useId, useRef } from "react";
import { ModalHeader } from "./ModalHeader";

type Props = {
  title: string;
  onClose: () => void;
  testId: string;
  headerActions?: ReactNode;
  widthClassName?: string;
  children: ReactNode;
};

/**
 * Accessible modal dialog: closes on Escape and overlay click, moves focus into
 * the dialog and restores it on close. Render it only while open.
 */
export function Modal({
  title,
  onClose,
  testId,
  headerActions,
  widthClassName = "max-w-md",
  children,
}: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dialogRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCloseRef.current();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
      data-testid={`${testId}-overlay`}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`glass-dark rounded-2xl shadow-2xl w-full max-h-[80dvh] overflow-y-auto focus:outline-hidden ${widthClassName}`}
        onClick={(e) => e.stopPropagation()}
        data-testid={testId}
      >
        <ModalHeader
          title={title}
          titleId={titleId}
          onClose={onClose}
          testId={`${testId}-header`}
        >
          {headerActions}
        </ModalHeader>
        {children}
      </div>
    </div>
  );
}
