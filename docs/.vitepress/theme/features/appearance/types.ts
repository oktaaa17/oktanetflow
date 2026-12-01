export type ThemePresetId =
  | "classic"
  | "cyber-mesh"
  | "aurora-noc"
  | "sunset-synth"
  | "nordic-paper";

export type FontPresetId =
  | "classic-sans"
  | "jakarta"
  | "editorial-serif"
  | "hyperlegible";

export type MonoFontId = "system-mono" | "jetbrains-mono";

export type FontScaleId = "95" | "100" | "110" | "120";

export interface AppearancePrefs {
  theme: ThemePresetId;
  font: FontPresetId;
  mono: MonoFontId;
  scale: FontScaleId;
  zenMode: boolean;
}

export interface ThemePresetMeta {
  id: ThemePresetId;
  name: { id: string; en: string };
  description: { id: string; en: string };
  swatches: {
    lightBg: string;
    lightAccent: string;
    darkBg: string;
    darkAccent: string;
  };
  mermaidThemeLight: "forest" | "default" | "neutral";
  mermaidThemeDark: "dark";
}

export interface FontPresetMeta {
  id: FontPresetId;
  name: { id: string; en: string };
  sampleLabel: string;
  cssFamily: string;
  stylesheetUrl: string | null;
}

export interface MonoFontMeta {
  id: MonoFontId;
  name: { id: string; en: string };
  cssFamily: string;
  stylesheetUrl: string | null;
}
