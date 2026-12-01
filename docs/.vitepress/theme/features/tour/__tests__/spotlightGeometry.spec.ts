import { describe, expect, it } from "vitest";
import {
  computePopoverLayout,
  computeSpotlightRect,
} from "../utils/spotlightGeometry";

describe("spotlightGeometry", () => {
  it("centers popover when target is null or empty", () => {
    const layout = computePopoverLayout(
      null,
      { width: 1440, height: 900 },
      { width: 380, height: 240 }
    );
    expect(layout.placement).toBe("center");
    expect(layout.left).toBe((1440 - 380) / 2);
    expect(layout.top).toBe((900 - 240) / 2);
  });

  it("places popover below target when sufficient space exists", () => {
    const layout = computePopoverLayout(
      { top: 20, left: 600, width: 140, height: 40 },
      { width: 1440, height: 900 },
      { width: 360, height: 220 }
    );
    expect(layout.placement).toBe("bottom");
    expect(layout.top).toBe(72);
    expect(layout.left).toBe(490);
  });

  it("flips popover above target when near the bottom of the viewport", () => {
    const layout = computePopoverLayout(
      { top: 760, left: 200, width: 300, height: 60 },
      { width: 1280, height: 900 },
      { width: 360, height: 220 }
    );
    expect(layout.placement).toBe("top");
    expect(layout.top).toBe(760 - 220 - 12);
  });

  it("clamps popover cleanly within narrow 375x812 mobile viewports", () => {
    const layout = computePopoverLayout(
      { top: 12, left: 320, width: 40, height: 40 },
      { width: 375, height: 812 },
      { width: 343, height: 220 },
      16
    );
    expect(layout.left).toBe(16);
    expect(layout.top).toBeGreaterThanOrEqual(16);
    expect(layout.left + 343).toBeLessThanOrEqual(375 - 16);
  });

  it("computes padded spotlight bounds clamped to non-negative coordinates", () => {
    const spot = computeSpotlightRect(
      { top: 4, left: 2, width: 120, height: 36 },
      8
    );
    expect(spot).toEqual({
      top: 0,
      left: 0,
      width: 130,
      height: 48,
    });
  });
});
