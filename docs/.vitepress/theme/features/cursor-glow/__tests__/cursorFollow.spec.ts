import { describe, expect, it } from "vitest";
import { hasSettled, stepFollow } from "../utils/cursorFollow";

describe("cursorFollow", () => {
  it("moves part of the way toward the target (trailing shadow)", () => {
    const next = stepFollow({ x: 0, y: 0 }, { x: 100, y: 50 }, 1 / 60, 0.12);
    expect(next.x).toBeCloseTo(12, 5);
    expect(next.y).toBeCloseTo(6, 5);
  });

  it("is frame-rate independent", () => {
    const target = { x: 100, y: 0 };
    let at60 = { x: 0, y: 0 };
    for (let i = 0; i < 2; i += 1) at60 = stepFollow(at60, target, 1 / 60);
    const at30 = stepFollow({ x: 0, y: 0 }, target, 1 / 30);
    expect(at30.x).toBeCloseTo(at60.x, 5);
  });

  it("snaps instantly with smoothing 1 (reduced motion)", () => {
    expect(stepFollow({ x: 0, y: 0 }, { x: 40, y: 20 }, 1 / 60, 1)).toEqual({ x: 40, y: 20 });
  });

  it("clamps large frame gaps so it never overshoots", () => {
    const next = stepFollow({ x: 0, y: 0 }, { x: 100, y: 0 }, 5, 0.12);
    expect(next.x).toBeLessThanOrEqual(100);
    expect(next.x).toBeGreaterThan(0);
  });

  it("detects when the follower has settled", () => {
    expect(hasSettled({ x: 99.8, y: 10 }, { x: 100, y: 10 })).toBe(true);
    expect(hasSettled({ x: 90, y: 10 }, { x: 100, y: 10 })).toBe(false);
  });
});
