import { describe, expect, it } from "vitest";
import {
  computeTrackStats,
  normalizeLabRoute,
} from "../composables/useLabProgress";
import { LEARNING_TRACKS } from "../data/trackRegistry";

describe("lab mastery progress normalization & metrics", () => {
  it("normalizes trailing slashes, .html suffixes, and /en/ locale prefix", () => {
    expect(
      normalizeLabRoute("/en/ecosystem/cisco/labs/switch/lab-01-basic-switch.html")
    ).toBe("/ecosystem/cisco/labs/switch/lab-01-basic-switch");
    expect(
      normalizeLabRoute("/ecosystem/cisco/labs/switch/lab-01-basic-switch/")
    ).toBe("/ecosystem/cisco/labs/switch/lab-01-basic-switch");
  });

  it("computes accurate track completion percentages across vendors", () => {
    const ciscoTotal = LEARNING_TRACKS.cisco.labs.length;
    expect(ciscoTotal).toBe(7);

    const set = new Set([
      LEARNING_TRACKS.cisco.labs[0],
      LEARNING_TRACKS.cisco.labs[1],
      LEARNING_TRACKS.cisco.labs[2],
    ]);
    const stats = computeTrackStats("cisco", set);
    expect(stats.completed).toBe(3);
    expect(stats.total).toBe(7);
    expect(stats.percent).toBe(43);
  });
});
