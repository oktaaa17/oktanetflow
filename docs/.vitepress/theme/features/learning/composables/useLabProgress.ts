import { onMounted, ref } from "vue";
import { getFieldStorageKey } from "@/.vitepress/shared/contentResolver";
import { getLearningTracks, type LearningTrackId } from "../data/trackRegistry";

export const LAB_PROGRESS_STORAGE_KEY = getFieldStorageKey("progress:v1");

export function normalizeLabRoute(rawPath: string): string {
  let clean = rawPath.trim().split("?")[0].split("#")[0];
  clean = clean.replace(/\.html$/i, "");
  clean = clean.replace(/\/+$/, "");
  if (clean.startsWith("/en/")) {
    clean = clean.slice(3);
  }
  if (!clean.startsWith("/")) {
    clean = `/${clean}`;
  }
  return clean;
}

export function isTrackLabPath(rawPath: string): boolean {
  const normalized = normalizeLabRoute(rawPath);
  return Object.values(getLearningTracks()).some((track) =>
    track?.labs.includes(normalized)
  );
}

export function computeTrackStats(
  trackId: LearningTrackId,
  completedSet: Set<string>
): { completed: number; total: number; percent: number } {
  const track = getLearningTracks()[trackId];
  if (!track || track.labs.length === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }
  const completed = track.labs.filter((slug) => completedSet.has(slug)).length;
  const total = track.labs.length;
  const percent = Math.round((completed / total) * 100);
  return { completed, total, percent };
}

function readStoredCompleted(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LAB_PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function writeStoredCompleted(items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LAB_PROGRESS_STORAGE_KEY,
      JSON.stringify(items)
    );
  } catch {
    // Ignore storage restriction errors
  }
}

const completedLabs = ref<string[]>([]);
let hydrated = false;

export function useLabProgress() {
  onMounted(() => {
    if (!hydrated) {
      completedLabs.value = readStoredCompleted();
      hydrated = true;
    }
  });

  function isCompleted(routePath: string): boolean {
    return completedLabs.value.includes(normalizeLabRoute(routePath));
  }

  function toggleCompleted(routePath: string): boolean {
    const norm = normalizeLabRoute(routePath);
    const exists = completedLabs.value.includes(norm);
    const next = exists
      ? completedLabs.value.filter((item) => item !== norm)
      : [...completedLabs.value, norm];
    completedLabs.value = next;
    writeStoredCompleted(next);
    return !exists;
  }

  function trackSummary(trackId: LearningTrackId) {
    return computeTrackStats(trackId, new Set(completedLabs.value));
  }

  function resetAllProgress() {
    completedLabs.value = [];
    writeStoredCompleted([]);
  }

  return {
    completedLabs,
    isCompleted,
    toggleCompleted,
    trackSummary,
    resetAllProgress,
  };
}
