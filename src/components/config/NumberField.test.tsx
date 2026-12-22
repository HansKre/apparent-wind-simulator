// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { NumberField } from "./NumberField";

function renderField(onCommit = vi.fn()) {
  render(
    <NumberField
      label="Duration"
      value={2000}
      min={100}
      max={10000}
      step={100}
      onCommit={onCommit}
      testId="duration-input"
    />
  );
  return { onCommit, input: screen.getByLabelText("Duration") };
}

describe("NumberField", () => {
  afterEach(cleanup);

  test("an empty input never stores NaN and reverts on blur", () => {
    const { onCommit, input } = renderField();
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(onCommit).not.toHaveBeenCalled();
    expect(input).toHaveProperty("value", "2000");
  });

  test("out-of-range values are clamped on commit", () => {
    const { onCommit, input } = renderField();
    fireEvent.change(input, { target: { value: "-50" } });
    fireEvent.blur(input);
    expect(onCommit).toHaveBeenCalledWith(100);
  });

  test("Enter commits", () => {
    const { onCommit, input } = renderField();
    fireEvent.change(input, { target: { value: "3000" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onCommit).toHaveBeenCalledWith(3000);
  });
});
