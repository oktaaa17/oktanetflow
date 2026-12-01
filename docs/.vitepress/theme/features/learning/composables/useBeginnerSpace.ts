import { computed, onMounted, ref } from "vue";
import {
  isTrackableLessonRoute,
  normalizeDocRoute,
  readAllNotes,
  readLastLesson,
  upsertPageNote,
  writeAllNotes,
  writeLastLesson,
  type LastLessonRecord,
  type PagePaceStatus,
  type PageStudyNote,
} from "../utils/notesStorage";

const isMounted = ref(false);
const lastLesson = ref<LastLessonRecord | null>(null);
const notesMap = ref<Record<string, PageStudyNote>>({});
let hydrated = false;

export function useBeginnerSpace() {
  onMounted(() => {
    isMounted.value = true;
    if (!hydrated) {
      lastLesson.value = readLastLesson();
      notesMap.value = readAllNotes();
      hydrated = true;
    }
  });

  function recordVisit(rawPath: string, pageTitle: string) {
    if (!isTrackableLessonRoute(rawPath)) return;
    const norm = normalizeDocRoute(rawPath);
    const cleanTitle = pageTitle.replace(/\s*\|\s*Oktanetflow.*$/i, "").trim();
    const record: LastLessonRecord = {
      route: norm,
      title: cleanTitle || norm,
      updatedAt: Date.now(),
    };
    lastLesson.value = record;
    writeLastLesson(record);
  }

  function getPageNote(rawPath: string): PageStudyNote {
    const key = normalizeDocRoute(rawPath);
    return (
      notesMap.value[key] ?? {
        text: "",
        pace: null,
        updatedAt: 0,
      }
    );
  }

  function savePageNote(rawPath: string, text: string, pace: PagePaceStatus) {
    notesMap.value = upsertPageNote(notesMap.value, rawPath, text, pace);
    writeAllNotes(notesMap.value);
  }

  function setPagePace(rawPath: string, pace: PagePaceStatus) {
    const existing = getPageNote(rawPath);
    savePageNote(rawPath, existing.text, pace);
  }

  const comfortableCount = computed(
    () =>
      Object.values(notesMap.value).filter((n) => n.pace === "comfortable")
        .length
  );

  return {
    isMounted,
    lastLesson,
    notesMap,
    comfortableCount,
    recordVisit,
    getPageNote,
    savePageNote,
    setPagePace,
  };
}
