import { describe, expect, it } from "vitest";
import {
  markTourSeen,
  readTourSeenMap,
  resetTourStorage,
  type StorageLike,
} from "../utils/tourStorage";

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, val) => {
      store.set(key, val);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe("tourStorage", () => {
  it("reads default unseen flags when storage is empty or null (SSR safe)", () => {
    expect(readTourSeenMap(null)).toEqual({ site: false, vlsm: false });

    const mem = createMemoryStorage();
    expect(readTourSeenMap(mem)).toEqual({ site: false, vlsm: false });
  });

  it("persists seen flags independently for site and vlsm contexts and resets cleanly", () => {
    const mem = createMemoryStorage();
    markTourSeen("site", mem);
    expect(readTourSeenMap(mem)).toEqual({ site: true, vlsm: false });

    markTourSeen("vlsm", mem);
    expect(readTourSeenMap(mem)).toEqual({ site: true, vlsm: true });

    resetTourStorage(mem);
    expect(readTourSeenMap(mem)).toEqual({ site: false, vlsm: false });
  });

  it("swallows storage SecurityError / quota errors gracefully", () => {
    const brokenStorage: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    };

    expect(readTourSeenMap(brokenStorage)).toEqual({ site: false, vlsm: false });
    expect(() => markTourSeen("site", brokenStorage)).not.toThrow();
    expect(() => resetTourStorage(brokenStorage)).not.toThrow();
  });
});
