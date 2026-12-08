import { getFieldStorageKey } from "@/.vitepress/shared/contentResolver";

export type PagePaceStatus = "learning" | "comfortable" | null;

export interface PageStudyNote {
  text: string;
  pace: PagePaceStatus;
  updatedAt: number;
}

export interface LastLessonRecord {
  route: string;
  title: string;
  updatedAt: number;
}

export const LAST_LESSON_STORAGE_KEY = getFieldStorageKey("last-lesson:v1");
export const STUDY_NOTES_STORAGE_KEY = getFieldStorageKey("notes:v1");

export function normalizeDocRoute(rawPath: string): string {
  let clean = rawPath.trim().split("?")[0].split("#")[0];
  clean = clean.replace(/\.html$/i, "").replace(/\/+$/, "");
  if (clean.startsWith("/en/")) {
    clean = clean.slice(3);
  }
  if (!clean.startsWith("/")) {
    clean = `/${clean}`;
  }
  return clean || "/";
}

export function isTrackableLessonRoute(rawPath: string): boolean {
  const norm = normalizeDocRoute(rawPath);
  return (
    norm.startsWith("/guide/") ||
    norm.startsWith("/ecosystem/") ||
    norm.startsWith("/infra/") ||
    norm.startsWith("/automation/") ||
    norm.startsWith("/platforms/") ||
    norm.startsWith("/pipelines/") ||
    norm.startsWith("/motion-lab/") ||
    norm.startsWith("/programs/") ||
    norm.startsWith("/hub/") ||
    norm === "/tools/vlsm" ||
    norm === "/tools/cli-reference" ||
    norm === "/tools/sshm" ||
    norm === "/tools/glossary"
  );
}

export function readLastLesson(): LastLessonRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_LESSON_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastLessonRecord>;
    if (
      typeof parsed?.route === "string" &&
      typeof parsed?.title === "string" &&
      parsed.route.startsWith("/")
    ) {
      return {
        route: normalizeDocRoute(parsed.route),
        title: parsed.title,
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function writeLastLesson(record: LastLessonRecord): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LAST_LESSON_STORAGE_KEY,
      JSON.stringify({
        ...record,
        route: normalizeDocRoute(record.route),
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export function readAllNotes(): Record<string, PageStudyNote> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STUDY_NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, PageStudyNote>)
      : {};
  } catch {
    return {};
  }
}

export function upsertPageNote(
  map: Record<string, PageStudyNote>,
  rawPath: string,
  text: string,
  pace: PagePaceStatus
): Record<string, PageStudyNote> {
  const key = normalizeDocRoute(rawPath);
  const next = { ...map };
  if (!text.trim() && pace === null) {
    delete next[key];
  } else {
    next[key] = {
      text,
      pace,
      updatedAt: Date.now(),
    };
  }
  return next;
}

export function writeAllNotes(map: Record<string, PageStudyNote>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STUDY_NOTES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}
