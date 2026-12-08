export interface FollowPoint {
  x: number;
  y: number;
}

/**
 * Frame-rate independent exponential smoothing toward `target`.
 * `smoothing` is the fraction covered per 60fps frame (0 < smoothing <= 1).
 */
export function stepFollow(
  current: FollowPoint,
  target: FollowPoint,
  dtSeconds: number,
  smoothing = 0.12
): FollowPoint {
  const s = Math.min(1, Math.max(0, smoothing));
  const dt = Math.min(0.1, Math.max(0, dtSeconds));
  const factor = 1 - Math.pow(1 - s, dt * 60);
  return {
    x: current.x + (target.x - current.x) * factor,
    y: current.y + (target.y - current.y) * factor,
  };
}

/** True when the follower is close enough to stop the animation loop. */
export function hasSettled(
  current: FollowPoint,
  target: FollowPoint,
  epsilon = 0.5
): boolean {
  return (
    Math.abs(target.x - current.x) < epsilon &&
    Math.abs(target.y - current.y) < epsilon
  );
}
