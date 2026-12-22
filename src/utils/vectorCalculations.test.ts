import { describe, expect, test } from "vitest";
import { CANVAS_CONFIG } from "../constants/windSimulator";
import {
  calculateBowAngles,
  calculateVectorEndpoints,
  VectorInput,
} from "./vectorCalculations";
import { apparentWindVector, formatAngle } from "./windCalculations";

const SCALE = CANVAS_CONFIG.pxPerKnot;

function input(overrides: Partial<VectorInput> = {}): VectorInput {
  return {
    boatX: 400,
    boatY: 300,
    trueWindSpeed: 10,
    trueWindAngle: 90,
    boatSpeed: 6,
    boatDirection: 0,
    zoomLevel: 1,
    ...overrides,
  };
}

describe("Vector Endpoints & Triangle Layout", () => {
  test("bow is offset from the boat center in the heading direction", () => {
    const e = calculateVectorEndpoints(input());
    expect(e.bow.x).toBeCloseTo(400, 5);
    expect(e.bow.y).toBeCloseTo(300 - CANVAS_CONFIG.bowOffset, 5);
  });

  test("bow offset scales with zoom", () => {
    const e = calculateVectorEndpoints(input({ zoomLevel: 2 }));
    expect(e.bow.y).toBeCloseTo(300 - 2 * CANVAS_CONFIG.bowOffset, 5);
  });

  test("TWS tail lies in the wind direction from the bow", () => {
    const e = calculateVectorEndpoints(input());
    expect(e.trueWindTail.x).toBeCloseTo(e.bow.x + 10 * SCALE, 5);
    expect(e.trueWindTail.y).toBeCloseTo(e.bow.y, 5);
  });

  test("dashed IWS is the solid IWS translated to the TWS tail", () => {
    const e = calculateVectorEndpoints(input({ boatSpeed: 8 }));
    const solid = {
      x: e.inducedStart.x - e.bow.x,
      y: e.inducedStart.y - e.bow.y,
    };
    const dashed = {
      x: e.dashedInducedStart.x - e.trueWindTail.x,
      y: e.dashedInducedStart.y - e.trueWindTail.y,
    };
    expect(dashed.x).toBeCloseTo(solid.x, 5);
    expect(dashed.y).toBeCloseTo(solid.y, 5);
  });

  test("90° TWS is on the right side of the boat", () => {
    const e = calculateVectorEndpoints(input());
    expect(e.trueWindTail.x).toBeGreaterThan(e.bow.x);
  });
});

describe("Bow angles", () => {
  test("wind from the west with the boat heading north is a beam reach", () => {
    const angles = calculateBowAngles(
      calculateVectorEndpoints(input({ trueWindAngle: 270 }))
    );
    expect(angles.twa).toBeCloseTo(90, 1);
  });

  test("no-sail zone below 45°", () => {
    const inside = calculateBowAngles(
      calculateVectorEndpoints(input({ trueWindSpeed: 12, trueWindAngle: 30 }))
    );
    expect(inside.twa).toBeCloseTo(30, 1);
    expect(inside.isInNoSailZone).toBe(true);

    const outside = calculateBowAngles(
      calculateVectorEndpoints(input({ trueWindSpeed: 12, trueWindAngle: 60 }))
    );
    expect(outside.twa).toBeCloseTo(60, 1);
    expect(outside.isInNoSailZone).toBe(false);
  });

  test("AWA at the bow matches the apparent wind vector", () => {
    const angles = calculateBowAngles(
      calculateVectorEndpoints(input({ trueWindSpeed: 12 }))
    );
    const apparent = apparentWindVector(12, 90, 6, 0);
    expect(angles.awa).toBeCloseTo(apparent.angle, 1);
    expect(angles.awa).toBeCloseTo(63.43, 1);
    expect(
      `${formatAngle(angles.twa)}° TWA | ${formatAngle(angles.awa)}° AWA`
    ).toBe("90° TWA | 63° AWA");
  });
});

describe("Apparent wind regression", () => {
  test("IWS 6 kt and TWS 8.7 kt at 133.6° gives 6.3 kt AWS at 90°", () => {
    const result = apparentWindVector(8.7, 133.6, 6, 0);
    expect(result.speed).toBeCloseTo(6.3, 1);
    expect(result.angle).toBeCloseTo(90, 1);
  });

  test("initial state: 12 kt at 90° and 6 kt boat speed", () => {
    const result = apparentWindVector(12, 90, 6, 0);
    expect(result.speed).toBeCloseTo(Math.sqrt(12 ** 2 + 6 ** 2), 2);
    expect(result.angle).toBeCloseTo(63.43, 1);
  });
});
