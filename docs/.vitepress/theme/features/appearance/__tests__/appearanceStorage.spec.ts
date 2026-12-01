import { describe, expect, it } from "vitest";
import { THEME_PRESETS, isValidThemePreset } from "../data/themePresets";
import {
  FONT_PRESETS,
  FONT_SCALE_OPTIONS,
  MONO_FONT_PRESETS,
  getFontScaleMultiplier,
} from "../data/fontPresets";
import {
  getDefaultAppearancePrefs,
  normalizeAppearancePrefs,
  readAppearancePrefs,
} from "../utils/appearanceStorage";

describe("appearance storage & preset registries", () => {
  it("keeps classic sans-serif default appearance untouched", () => {
    const defaults = getDefaultAppearancePrefs();
    expect(defaults).toEqual({
      theme: "classic",
      font: "classic-sans",
      mono: "system-mono",
      scale: "100",
      zenMode: false,
    });
  });

  it("reads default prefs safely in SSR where window is undefined", () => {
    expect(readAppearancePrefs()).toEqual(getDefaultAppearancePrefs());
  });

  it("normalizes corrupted or unknown localStorage entries back to safe defaults", () => {
    const normalized = normalizeAppearancePrefs({
      theme: "unknown-theme",
      font: 123,
      mono: "jetbrains-mono",
      scale: "999",
      zenMode: true,
    });
    expect(normalized).toEqual({
      theme: "classic",
      font: "classic-sans",
      mono: "jetbrains-mono",
      scale: "100",
      zenMode: true,
    });
  });

  it("defines bilingual light & dark metadata for all 5 curated theme presets", () => {
    expect(THEME_PRESETS.length).toBe(5);
    expect(isValidThemePreset("cyber-mesh")).toBe(true);
    expect(isValidThemePreset("not-real")).toBe(false);

    for (const preset of THEME_PRESETS) {
      expect(preset.name.id.length).toBeGreaterThan(0);
      expect(preset.name.en.length).toBeGreaterThan(0);
      expect(preset.swatches.lightAccent).toMatch(/^#/);
      expect(preset.swatches.darkAccent).toMatch(/^#/);
    }
  });

  it("includes readable font options, mono fonts, and valid scale multipliers", () => {
    expect(FONT_PRESETS.length).toBeGreaterThanOrEqual(4);
    expect(MONO_FONT_PRESETS.length).toBeGreaterThanOrEqual(2);
    expect(FONT_SCALE_OPTIONS.length).toBe(4);
    expect(getFontScaleMultiplier("95")).toBe(0.95);
    expect(getFontScaleMultiplier("120")).toBe(1.2);
  });
});
