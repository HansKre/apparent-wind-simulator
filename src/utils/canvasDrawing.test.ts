import { describe, expect, test } from "vitest";
import {
  isPositionCollisionFree,
  rotatedBoxSize,
  segmentIntersectsBox,
  uprightTextAngle,
} from "./canvasDrawing";

const BOX = { minX: 80, minY: 80, maxX: 120, maxY: 120 };

describe("Collision Avoidance Engine", () => {
  test("segmentIntersectsBox detects lines crossing the box", () => {
    const through = { start: { x: 50, y: 100 }, end: { x: 150, y: 100 } };
    const above = { start: { x: 50, y: 60 }, end: { x: 150, y: 60 } };
    const left = { start: { x: 40, y: 50 }, end: { x: 40, y: 150 } };
    expect(segmentIntersectsBox(through, BOX)).toBe(true);
    expect(segmentIntersectsBox(above, BOX)).toBe(false);
    expect(segmentIntersectsBox(left, BOX)).toBe(false);
  });

  test("isPositionCollisionFree rejects arrows, labels and the boat", () => {
    const obstacles = {
      arrows: [{ start: { x: 100, y: 0 }, end: { x: 100, y: 200 } }],
      labels: [{ x: 300, y: 300, width: 80, height: 40 }],
      boatBox: { minX: 480, maxX: 520, minY: 480, maxY: 520 },
    };
    const size = { width: 60, height: 30 };
    const at = (x: number, y: number) =>
      isPositionCollisionFree({ x, y, ...size }, 8, obstacles);

    expect(at(100, 100)).toBe(false);
    expect(at(320, 310)).toBe(false);
    expect(at(500, 500)).toBe(false);
    expect(at(200, 100)).toBe(true);
  });
});

describe("Tilted Vector Label Math & Upright Normalization", () => {
  test("text angle runs from the arrow tip to the tail and stays upright", () => {
    const p = (x: number, y: number) => ({ x, y });
    expect(uprightTextAngle(p(100, 100), p(100, 200))).toBeCloseTo(
      -Math.PI / 2,
      5
    );
    expect(uprightTextAngle(p(200, 100), p(100, 100))).toBeCloseTo(0, 5);
    expect(uprightTextAngle(p(100, 100), p(200, 100))).toBeCloseTo(0, 5);
    const diagonal = uprightTextAngle(p(100, 100), p(200, 200));
    expect(diagonal).toBeCloseTo(Math.PI / 4, 5);
  });

  test("rotated box size swaps dimensions at 90°", () => {
    expect(rotatedBoxSize(100, 24, 0).width).toBeCloseTo(100, 5);
    expect(rotatedBoxSize(100, 24, 0).height).toBeCloseTo(24, 5);
    expect(rotatedBoxSize(100, 24, Math.PI / 2).width).toBeCloseTo(24, 5);
    expect(rotatedBoxSize(100, 24, Math.PI / 2).height).toBeCloseTo(100, 5);
  });
});
