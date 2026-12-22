import { describe, expect, test } from "vitest";
import {
  apparentAngleToHeading,
  solveHeadingForAwa,
  stepHeadingTowards,
} from "./headingSolver";

describe("solveHeadingForAwa", () => {
  test.each([
    { trueWindSpeed: 12, trueWindAngle: 90, boatSpeed: 6, initialHeading: 0 },
    { trueWindSpeed: 22, trueWindAngle: 90, boatSpeed: 10, initialHeading: 0 },
    { trueWindSpeed: 7, trueWindAngle: 90, boatSpeed: 4, initialHeading: 20 },
    {
      trueWindSpeed: 15,
      trueWindAngle: 200,
      boatSpeed: 5,
      initialHeading: 120,
    },
  ])("converges to 45° AWA (%o)", (input) => {
    const heading = solveHeadingForAwa(input);
    const awa = apparentAngleToHeading(
      input.trueWindSpeed,
      input.trueWindAngle,
      input.boatSpeed,
      heading
    );
    expect(Math.abs(awa - 45)).toBeLessThan(0.5);
  });
});

describe("stepHeadingTowards", () => {
  test("moves along the shortest path across 0°", () => {
    const next = stepHeadingTowards(350, 10, 0);
    expect(next).toBeGreaterThan(350);
  });

  test("never overshoots", () => {
    const next = stepHeadingTowards(0, 40, 1);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(40);
  });
});
