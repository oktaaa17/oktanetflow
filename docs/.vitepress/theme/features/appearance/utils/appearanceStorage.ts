import {
  DEFAULT_FONT_PRESET,
  DEFAULT_FONT_SCALE,
  DEFAULT_MONO_FONT,
  getFontPresetMeta,
  getFontScaleMultiplier,
  getMonoFontMeta,
  isValidFontPreset,
  isValidFontScale,
  isValidMonoFont,
} from "../data/fontPresets";
import {
  DEFAULT_THEME_PRESET,
  isValidThemePreset,
} from "../data/themePresets";
import type { AppearancePrefs } from "../types";

export const APPEARANCE_STORAGE_KEY = "oktanetflow:appearance:v1";

export function getDefaultAppearancePrefs(): AppearancePrefs {
  return {
    theme: DEFAULT_THEME_PRESET,
    font: DEFAULT_FONT_PRESET,
    mono: DEFAULT_MONO_FONT,
    scale: DEFAULT_FONT_SCALE,
    zenMode: false,
  };
}

export function normalizeAppearancePrefs(raw: unknown): AppearancePrefs {
  const defaults = getDefaultAppearancePrefs();
  if (!raw || typeof raw !== "object") return defaults;
  const candidate = raw as Record<string, unknown>;

  return {
    theme: isValidThemePreset(candidate.theme) ? candidate.theme : defaults.theme,
    font: isValidFontPreset(candidate.font) ? candidate.font : defaults.font,
    mono: isValidMonoFont(candidate.mono) ? candidate.mono : defaults.mono,
    scale: isValidFontScale(candidate.scale) ? candidate.scale : defaults.scale,
    zenMode:
      typeof candidate.zenMode === "boolean"
        ? candidate.zenMode
        : defaults.zenMode,
  };
}

export function readAppearancePrefs(): AppearancePrefs {
  if (typeof window === "undefined") return getDefaultAppearancePrefs();
  try {
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return getDefaultAppearancePrefs();
    return normalizeAppearancePrefs(JSON.parse(raw));
  } catch {
    return getDefaultAppearancePrefs();
  }
}

export function writeAppearancePrefs(prefs: AppearancePrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function ensureStylesheetLoaded(id: string, href: string | null): void {
  if (typeof document === "undefined" || !href) return;
  const selector = `link[data-okt-font="${id}"]`;
  if (document.head.querySelector(selector)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.setAttribute("data-okt-font", id);
  document.head.appendChild(link);
}

export function applyAppearanceToDocument(prefs: AppearancePrefs): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const normalized = normalizeAppearancePrefs(prefs);

  root.setAttribute("data-theme-preset", normalized.theme);
  root.setAttribute("data-font-preset", normalized.font);
  root.setAttribute("data-mono-preset", normalized.mono);
  root.setAttribute("data-zen-mode", normalized.zenMode ? "true" : "false");
  root.style.setProperty(
    "--okt-doc-font-scale",
    String(getFontScaleMultiplier(normalized.scale))
  );

  const fontMeta = getFontPresetMeta(normalized.font);
  ensureStylesheetLoaded(`prose-${fontMeta.id}`, fontMeta.stylesheetUrl);
  root.style.setProperty("--okt-font-prose", fontMeta.cssFamily);

  const monoMeta = getMonoFontMeta(normalized.mono);
  ensureStylesheetLoaded(`mono-${monoMeta.id}`, monoMeta.stylesheetUrl);
  root.style.setProperty("--okt-font-mono", monoMeta.cssFamily);
}
