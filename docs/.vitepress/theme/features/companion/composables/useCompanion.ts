import { onMounted, ref } from "vue";
import type { CompanionPetId, CompanionPrefs } from "../types";
import {
  getDefaultCompanionPrefs,
  readCompanionPrefs,
  writeCompanionPrefs,
} from "../utils/companionStorage";

const prefs = ref<CompanionPrefs>(getDefaultCompanionPrefs());
let hydrated = false;

export function useCompanion() {
  onMounted(() => {
    if (!hydrated) {
      prefs.value = readCompanionPrefs();
      hydrated = true;
    }
  });

  function setEnabled(next: boolean) {
    prefs.value = { ...prefs.value, enabled: next };
    writeCompanionPrefs(prefs.value);
  }

  function toggleEnabled() {
    setEnabled(!prefs.value.enabled);
  }

  function setShowBubbles(next: boolean) {
    prefs.value = { ...prefs.value, showBubbles: next };
    writeCompanionPrefs(prefs.value);
  }

  function setPet(next: CompanionPetId) {
    prefs.value = { ...prefs.value, pet: next };
    writeCompanionPrefs(prefs.value);
  }

  return {
    prefs,
    setEnabled,
    toggleEnabled,
    setShowBubbles,
    setPet,
  };
}
