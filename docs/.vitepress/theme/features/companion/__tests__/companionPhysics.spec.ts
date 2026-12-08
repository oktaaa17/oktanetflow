import { describe, expect, it } from "vitest";
import { COMPANION_PETS, isCompanionPetId } from "../data/companionPets";
import { getQuotesForPet } from "../data/companionQuotes";
import {
  EDGE_MARGIN,
  SPRITE_WIDTH,
  createInitialPatrolState,
  resolveBubbleAlign,
  stepPatrolState,
} from "../utils/companionPhysics";
import {
  getDefaultCompanionPrefs,
  normalizeCompanionPrefs,
} from "../utils/companionStorage";

describe("rj45 desktop bottom companion physics & storage", () => {
  it("enables companion, rj45 pet, and speech bubbles by default on desktop", () => {
    expect(getDefaultCompanionPrefs()).toEqual({
      enabled: true,
      showBubbles: true,
      pet: "rj45",
    });
    expect(normalizeCompanionPrefs({ enabled: false })).toEqual({
      enabled: false,
      showBubbles: true,
      pet: "rj45",
    });
    expect(normalizeCompanionPrefs({ pet: "router" })).toEqual({
      enabled: true,
      showBubbles: true,
      pet: "router",
    });
    expect(normalizeCompanionPrefs({ pet: "unknown-pet" }).pet).toBe("rj45");
  });

  it("provides network-themed pet options with bilingual labels and quotes", () => {
    expect(COMPANION_PETS.map((p) => p.id)).toEqual([
      "rj45",
      "router",
      "packet",
      "switch",
    ]);
    for (const pet of COMPANION_PETS) {
      expect(isCompanionPetId(pet.id)).toBe(true);
      expect(pet.name.id.length).toBeGreaterThan(0);
      expect(pet.name.en.length).toBeGreaterThan(0);
      expect(getQuotesForPet(pet.id).length).toBeGreaterThan(2);
    }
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

  it("keeps x persistent while resting (speech bubble must not move the sprite)", () => {
    let state = createInitialPatrolState(400);
    state.timer = 0.01;
    state = stepPatrolState(state, 1440, 0.016);
    expect(state.mood).toBe("resting");
    const restX = state.x;
    for (let i = 0; i < 100; i += 1) {
      state = stepPatrolState(state, 1440, 0.016);
      if (state.mood !== "resting") break;
      expect(state.x).toBe(restX);
    }
  });

  it("clamps x on-screen when the viewport shrinks during rest", () => {
    let state = { ...createInitialPatrolState(1300), mood: "resting" as const, timer: 2 };
    state = stepPatrolState(state, 1000, 0.016);
    expect(state.x).toBe(1000 - SPRITE_WIDTH - EDGE_MARGIN);
  });

  it("anchors the bubble so it is never clipped at viewport edges", () => {
    expect(resolveBubbleAlign(EDGE_MARGIN, 1440)).toBe("start");
    expect(resolveBubbleAlign(700, 1440)).toBe("center");
    expect(resolveBubbleAlign(1440 - SPRITE_WIDTH - EDGE_MARGIN, 1440)).toBe("end");
  });
});
