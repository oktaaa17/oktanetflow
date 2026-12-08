import type { PatrolState } from "../types";

export const SPRITE_WIDTH = 68;
export const EDGE_MARGIN = 16;

export function createInitialPatrolState(startX = 48): PatrolState {
  return {
    x: startX,
    direction: 1,
    mood: "walking",
    timer: 13.5,
    stridePhase: 0,
  };
}

export function stepPatrolState(
  state: PatrolState,
  viewportWidth: number,
  dtSeconds: number
): PatrolState {
  const dt = Math.max(0, Math.min(0.1, dtSeconds));
  const minX = EDGE_MARGIN;
  const maxX = Math.max(minX + 20, viewportWidth - SPRITE_WIDTH - EDGE_MARGIN);

  let nextX = state.x;
  let nextDir = state.direction;
  let nextMood = state.mood;
  let nextTimer = state.timer - dt;
  let nextStride = state.stridePhase;

  if (nextMood === "walking") {
    const speedPxPerSec = 96;
    nextX += nextDir * speedPxPerSec * dt;
    nextStride = (nextStride + dt * 11) % (Math.PI * 2);

    if (nextX <= minX) {
      nextX = minX;
      nextDir = 1;
    } else if (nextX >= maxX) {
      nextX = maxX;
      nextDir = -1;
    }

    if (nextTimer <= 0) {
      nextMood = "resting";
      nextTimer = 2.4;
    }
  } else {
    // Keep the sprite on-screen if the viewport shrinks while resting.
    nextX = Math.min(maxX, Math.max(minX, nextX));
    if (nextTimer <= 0) {
      nextMood = "walking";
      nextTimer = 13.5;
    }
  }

  return {
    x: nextX,
    direction: nextDir,
    mood: nextMood,
    timer: nextTimer,
    stridePhase: nextStride,
  };
}

export const BUBBLE_MAX_WIDTH = 208;

export type BubbleAlign = "start" | "center" | "end";

/**
 * Where the speech bubble anchors relative to the sprite. The bubble is
 * absolutely positioned so it never affects the sprite's layout box (which
 * previously made the sprite jump when the bubble appeared). Near the
 * viewport edges it anchors to the sprite's side instead of being clipped.
 */
export function resolveBubbleAlign(
  x: number,
  viewportWidth: number,
  bubbleWidth = BUBBLE_MAX_WIDTH
): BubbleAlign {
  const overhang = (bubbleWidth - SPRITE_WIDTH) / 2;
  if (x - overhang < 0) return "start";
  if (x + SPRITE_WIDTH + overhang > viewportWidth) return "end";
  return "center";
}
