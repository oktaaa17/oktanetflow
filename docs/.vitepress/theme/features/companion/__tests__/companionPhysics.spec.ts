import { describe, expect, it } from "vitest";
import {
  EDGE_MARGIN,
  SPRITE_WIDTH,
  createInitialPatrolState,
  stepPatrolState,
} from "../utils/companionPhysics";
import {
  getDefaultCompanionPrefs,
  normalizeCompanionPrefs,
} from "../utils/companionStorage";

describe("rj45 desktop bottom companion physics & storage", () => {
  it("enables companion and speech bubbles by default on desktop", () => {
    expect(getDefaultCompanionPrefs()).toEqual({
      enabled: true,
      showBubbles: true,
    });
    expect(normalizeCompanionPrefs({ enabled: false })).toEqual({
      enabled: false,
      showBubbles: true,
    });
  });

  it("walks briskly back and forth across full desktop width and bounces at edges", () => {
    const vpWidth = 1280;
    const maxX = vpWidth - SPRITE_WIDTH - EDGE_MARGIN;
    let state = createInitialPatrolState(56);

    // Walk right across 14 seconds (dt = 0.05s steps -> 280 ticks)
    for (let i = 0; i < 260; i += 1) {
      state = stepPatrolState(state, vpWidth, 0.05);
    }

    expect(state.x).toBeGreaterThan(200);
    expect(state.x).toBeLessThanOrEqual(maxX);

    // Verify wall bounce flips direction cleanly
    let edgeState = createInitialPatrolState(maxX - 1);
    for (let i = 0; i < 10; i += 1) {
      edgeState = stepPatrolState(edgeState, vpWidth, 0.05);
    }
    expect(edgeState.direction).toBe(-1);
  });

  it("transitions smoothly between walking and resting states over time", () => {
    let state = createInitialPatrolState(120);
    state.timer = 0.02;
    state = stepPatrolState(state, 1440, 0.05);
    expect(state.mood).toBe("resting");

    state.timer = 0.02;
    state = stepPatrolState(state, 1440, 0.05);
    expect(state.mood).toBe("walking");
  });
});
