import {
  getCurrentSubdomain,
  getFieldStorageKey,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";
import { getCompanionPets, isCompanionPetId } from "../data/companionPets";
import type { CompanionPrefs } from "../types";

export const COMPANION_STORAGE_KEY = "oktanetflow:companion:v1";

export function getCompanionStorageKey(
  site: SubdomainKey = getCurrentSubdomain()
): string {
  return getFieldStorageKey("companion:v1", site);
}

export function getDefaultCompanionPrefs(
  site: SubdomainKey = getCurrentSubdomain()
): CompanionPrefs {
  const pets = getCompanionPets(site);
  return {
    enabled: true,
    showBubbles: true,
    pet: pets[0]?.id ?? "rj45",
  };
}

export function normalizeCompanionPrefs(
  raw: unknown,
  site: SubdomainKey = getCurrentSubdomain()
): CompanionPrefs {
  const defaults = getDefaultCompanionPrefs(site);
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
    pet: isCompanionPetId(candidate.pet, site) ? candidate.pet : defaults.pet,
  };
}

export function readCompanionPrefs(
  site: SubdomainKey = getCurrentSubdomain()
): CompanionPrefs {
  if (typeof window === "undefined") return getDefaultCompanionPrefs(site);
  try {
    const raw = window.localStorage.getItem(getCompanionStorageKey(site));
    if (!raw) return getDefaultCompanionPrefs(site);
    return normalizeCompanionPrefs(JSON.parse(raw), site);
  } catch {
    return getDefaultCompanionPrefs(site);
  }
}

export function writeCompanionPrefs(
  prefs: CompanionPrefs,
  site: SubdomainKey = getCurrentSubdomain()
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      getCompanionStorageKey(site),
      JSON.stringify(prefs)
    );
  } catch {
    // Ignore storage restriction errors
  }
}
