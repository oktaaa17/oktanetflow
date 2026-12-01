export function getNextTrackIndex(
  currentIndex: number,
  total: number,
  shuffle: boolean,
  rng: () => number = Math.random
): number {
  if (total <= 0) return 0;
  if (total === 1) return 0;

  if (shuffle) {
    let pick = Math.floor(rng() * total);
    if (pick === currentIndex) {
      pick = (currentIndex + 1) % total;
    }
    return Math.max(0, Math.min(total - 1, pick));
  }

  return (currentIndex + 1) % total;
}

export function getPrevTrackIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex - 1 + total) % total;
}

export function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
