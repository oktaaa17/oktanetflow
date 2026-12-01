import type { TourSeenMap, TourStorageKey } from "../types";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const TOUR_STORAGE_KEYS: Record<TourStorageKey, string> = {
  site: "oktanetflow:tour:site:v1",
  vlsm: "oktanetflow:tour:vlsm:v1",
};

export function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readTourSeenMap(
  storage: StorageLike | null = getBrowserStorage()
): TourSeenMap {
  if (!storage) return { site: false, vlsm: false };

  try {
    return {
      site: storage.getItem(TOUR_STORAGE_KEYS.site) === "1",
      vlsm: storage.getItem(TOUR_STORAGE_KEYS.vlsm) === "1",
    };
  } catch {
    return { site: false, vlsm: false };
  }
}

export function markTourSeen(
  key: TourStorageKey,
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(TOUR_STORAGE_KEYS[key], "1");
  } catch {
    // Ignore storage quota or private-mode security errors
  }
}

export function resetTourStorage(
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(TOUR_STORAGE_KEYS.site);
    storage.removeItem(TOUR_STORAGE_KEYS.vlsm);
  } catch {
    // Ignore storage security errors
  }
}
