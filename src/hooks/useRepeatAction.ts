import {
  MouseEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useRef,
} from "react";

type Options = {
  disabled?: boolean;
  interval?: number;
  delay?: number;
};

const DEFAULT_INTERVAL = 100;
const DEFAULT_DELAY = 400;

/**
 * Press-and-hold repeat for a button. Pointer events cover mouse and touch
 * (one trigger per press); keyboard activation comes through `onClick`.
 */
export function useRepeatAction(
  action: () => void,
  {
    disabled = false,
    interval = DEFAULT_INTERVAL,
    delay = DEFAULT_DELAY,
  }: Options = {}
) {
  const actionRef = useRef(action);
  const delayRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    actionRef.current = action;
  }, [action]);

  const stop = useCallback(() => {
    if (delayRef.current !== null) {
      window.clearTimeout(delayRef.current);
      delayRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    stop();
    actionRef.current();
    delayRef.current = window.setTimeout(() => {
      intervalRef.current = window.setInterval(
        () => actionRef.current(),
        interval
      );
    }, delay);
  }, [stop, interval, delay]);

  useEffect(() => {
    if (disabled) stop();
  }, [disabled, stop]);

  useEffect(() => stop, [stop]);

  return {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (disabled || e.button !== 0) return;
      e.preventDefault();
      start();
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick(e: MouseEvent<HTMLButtonElement>) {
      // detail === 0: activated by keyboard, not by a pointer press
      if (!disabled && e.detail === 0) actionRef.current();
    },
  };
}
