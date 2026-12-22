// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { WIND_LIMITS } from "../../constants/windSimulator";
import { trueWindSpeedAtom } from "../../state/windAtoms";
import { TwsControls } from "./TwsControls";

function renderWithStore(initialSpeed = 12) {
  const store = createStore();
  store.set(trueWindSpeedAtom, initialSpeed);
  render(
    <Provider store={store}>
      <TwsControls />
    </Provider>
  );
  return store;
}

describe("TwsControls", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  test("one press increments exactly once (no touch/mouse double fire)", () => {
    const store = renderWithStore();
    const button = screen.getByTestId("tws-increase-button");
    fireEvent.pointerDown(button, { button: 0, pointerType: "touch" });
    fireEvent.pointerUp(button, { pointerType: "touch" });
    fireEvent.click(button, { detail: 1 });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(store.get(trueWindSpeedAtom)).toBeCloseTo(12.1, 5);
  });

  test("holding repeats, and reaching the limit stops the repeat", () => {
    const store = renderWithStore(WIND_LIMITS.maxSpeed - 0.3);
    const button = screen.getByTestId("tws-increase-button");
    fireEvent.pointerDown(button, { button: 0 });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(store.get(trueWindSpeedAtom)).toBe(WIND_LIMITS.maxSpeed);
    expect(button.hasAttribute("disabled")).toBe(true);

    store.set(trueWindSpeedAtom, 20);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(store.get(trueWindSpeedAtom)).toBe(20);
  });

  test("keyboard activation works", () => {
    const store = renderWithStore();
    fireEvent.click(screen.getByTestId("tws-decrease-button"), { detail: 0 });
    expect(store.get(trueWindSpeedAtom)).toBeCloseTo(11.9, 5);
  });
});
