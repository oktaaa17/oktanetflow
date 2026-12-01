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
