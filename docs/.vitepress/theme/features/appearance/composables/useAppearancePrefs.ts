import { computed, onMounted, ref } from "vue";
import { getThemePresetMeta } from "../data/themePresets";
import type {
  AppearancePrefs,
  FontPresetId,
  FontScaleId,
  MonoFontId,
  ThemePresetId,
} from "../types";
import {
  applyAppearanceToDocument,
  getDefaultAppearancePrefs,
  readAppearancePrefs,
  writeAppearancePrefs,
} from "../utils/appearanceStorage";

const prefs = ref<AppearancePrefs>(getDefaultAppearancePrefs());
let hydrated = false;

export function useAppearancePrefs() {
  onMounted(() => {
    if (!hydrated) {
      prefs.value = readAppearancePrefs();
      applyAppearanceToDocument(prefs.value);
      hydrated = true;
    }
  });

  function updatePrefs(patch: Partial<AppearancePrefs>) {
    const next: AppearancePrefs = {
      ...prefs.value,
      ...patch,
    };
    prefs.value = next;
    writeAppearancePrefs(next);
    applyAppearanceToDocument(next);
  }

  function setTheme(theme: ThemePresetId) {
    updatePrefs({ theme });
  }

  function setFont(font: FontPresetId) {
    updatePrefs({ font });
  }

  function setMonoFont(mono: MonoFontId) {
    updatePrefs({ mono });
  }

  function setScale(scale: FontScaleId) {
    updatePrefs({ scale });
  }

  function setZenMode(zenMode: boolean) {
    updatePrefs({ zenMode });
  }

  function toggleZenMode() {
    updatePrefs({ zenMode: !prefs.value.zenMode });
  }

  function resetAppearance() {
    updatePrefs(getDefaultAppearancePrefs());
  }

  const activeThemeMeta = computed(() =>
    getThemePresetMeta(prefs.value.theme)
  );

  return {
    prefs,
    activeThemeMeta,
    setTheme,
    setFont,
    setMonoFont,
    setScale,
    setZenMode,
    toggleZenMode,
    resetAppearance,
  };
}
