import { describe, expect, it } from "vitest";
import { LOFI_TRACKS } from "../lofi/lofiTracks";
import {
  formatTimerClock,
  getNextTrackIndex,
  getPrevTrackIndex,
} from "../lofi/lofiQueue";

describe("lofi player playlist queue & pomodoro clock", () => {
  it("provides at least 5 study lo-fi tracks with bilingual tags", () => {
    expect(LOFI_TRACKS.length).toBeGreaterThanOrEqual(5);
    for (const track of LOFI_TRACKS) {
      expect(track.title.length).toBeGreaterThan(0);
      expect(track.tag.id.length).toBeGreaterThan(0);
      expect(track.tag.en.length).toBeGreaterThan(0);
    }
  });

  it("wraps sequential next/prev track indices cleanly", () => {
    expect(getNextTrackIndex(4, 5, false)).toBe(0);
    expect(getPrevTrackIndex(0, 5)).toBe(4);
    expect(getPrevTrackIndex(2, 5)).toBe(1);
  });

  it("avoids repeating the same track index when shuffling multiple songs", () => {
    const next = getNextTrackIndex(1, 5, true, () => 0.25);
    expect(next).not.toBe(1);
    expect(next).toBeGreaterThanOrEqual(0);
    expect(next).toBeLessThan(5);
  });

  it("formats timer seconds into mm:ss reliably", () => {
    expect(formatTimerClock(1500)).toBe("25:00");
    expect(formatTimerClock(65)).toBe("01:05");
    expect(formatTimerClock(-5)).toBe("00:00");
  });
});
