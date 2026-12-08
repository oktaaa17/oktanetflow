import { isCompanionPetId } from "../data/companionPets";
import type { CompanionPrefs } from "../types";

export const COMPANION_STORAGE_KEY = "oktanetflow:companion:v1";

export function getDefaultCompanionPrefs(): CompanionPrefs {
  return {
    enabled: true,
    showBubbles: true,
    pet: "rj45",
  };
}

export function normalizeCompanionPrefs(raw: unknown): CompanionPrefs {
  const defaults = getDefaultCompanionPrefs();
  if (!raw || typeof raw !== "object") return defaults;
  const candidate = raw as Record<string, unknown>;
  return {
    enabled:
      typeof candidate.enabled === "boolean"
        ? candidate.enabled
        : defaults.enabled,
    showBubbles:
      typeof candidate.showBubbles === "boolean"
        ? candidate.showBubbles
        : defaults.showBubbles,
    pet: isCompanionPetId(candidate.pet) ? candidate.pet : defaults.pet,
  };
}

export function readCompanionPrefs(): CompanionPrefs {
  if (typeof window === "undefined") return getDefaultCompanionPrefs();
  try {
    const raw = window.localStorage.getItem(COMPANION_STORAGE_KEY);
    if (!raw) return getDefaultCompanionPrefs();
    return normalizeCompanionPrefs(JSON.parse(raw));
  } catch {
    return getDefaultCompanionPrefs();
  }
}

export function writeCompanionPrefs(prefs: CompanionPrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COMPANION_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage restriction errors
  }
}
