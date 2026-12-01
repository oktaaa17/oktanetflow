import type {
  FontPresetId,
  FontPresetMeta,
  FontScaleId,
  MonoFontId,
  MonoFontMeta,
} from "../types";

export const DEFAULT_FONT_PRESET: FontPresetId = "classic-sans";
export const DEFAULT_MONO_FONT: MonoFontId = "system-mono";
export const DEFAULT_FONT_SCALE: FontScaleId = "100";

export const FONT_PRESETS: FontPresetMeta[] = [
  {
    id: "classic-sans",
    name: {
      id: "Sans Klasik (Default)",
      en: "Classic Sans (Default)",
    },
    sampleLabel: "Aa · Inter / System",
    cssFamily:
      'Inter, "Segoe UI", ui-sans-serif, system-ui, -apple-system, sans-serif',
    stylesheetUrl: null,
  },
  {
    id: "jakarta",
    name: {
      id: "Plus Jakarta Sans",
      en: "Plus Jakarta Sans",
    },
    sampleLabel: "Aa · Modern Geometris",
    cssFamily:
      '"Plus Jakarta Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    stylesheetUrl:
      "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
  },
  {
    id: "editorial-serif",
    name: {
      id: "Serif Editorial (Buku)",
      en: "Editorial Serif (Book)",
    },
    sampleLabel: "Aa · Lora Serif",
    cssFamily: 'Lora, Georgia, "Times New Roman", serif',
    stylesheetUrl:
      "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap",
  },
  {
    id: "hyperlegible",
    name: {
      id: "Jelas Tinggi (Atkinson)",
      en: "High Legibility (Atkinson)",
    },
    sampleLabel: "0O 1lI · Jelas Dibaca",
    cssFamily:
      '"Atkinson Hyperlegible Next", "Atkinson Hyperlegible", ui-sans-serif, system-ui, sans-serif',
    stylesheetUrl:
      "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&display=swap",
  },
];

export const MONO_FONT_PRESETS: MonoFontMeta[] = [
  {
    id: "system-mono",
    name: {
      id: "Mono Bawaan",
      en: "Default Mono",
    },
    cssFamily:
      'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, monospace',
    stylesheetUrl: null,
  },
  {
    id: "jetbrains-mono",
    name: {
      id: "JetBrains Mono",
      en: "JetBrains Mono",
    },
    cssFamily:
      '"JetBrains Mono", ui-monospace, "Cascadia Code", Menlo, Consolas, monospace',
    stylesheetUrl:
      "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap",
  },
];

export const FONT_SCALE_OPTIONS: {
  id: FontScaleId;
  multiplier: number;
  label: { id: string; en: string };
}[] = [
  { id: "95", multiplier: 0.95, label: { id: "Padat (95%)", en: "Compact (95%)" } },
  { id: "100", multiplier: 1, label: { id: "Normal (100%)", en: "Normal (100%)" } },
  { id: "110", multiplier: 1.1, label: { id: "Nyaman (110%)", en: "Comfort (110%)" } },
  { id: "120", multiplier: 1.2, label: { id: "Besar (120%)", en: "Large (120%)" } },
];

export function isValidFontPreset(value: unknown): value is FontPresetId {
  return (
    typeof value === "string" &&
    FONT_PRESETS.some((preset) => preset.id === value)
  );
}

export function isValidMonoFont(value: unknown): value is MonoFontId {
  return (
    typeof value === "string" &&
    MONO_FONT_PRESETS.some((preset) => preset.id === value)
  );
}

export function isValidFontScale(value: unknown): value is FontScaleId {
  return (
    typeof value === "string" &&
    FONT_SCALE_OPTIONS.some((scale) => scale.id === value)
  );
}

export function getFontPresetMeta(id: FontPresetId): FontPresetMeta {
  return FONT_PRESETS.find((preset) => preset.id === id) ?? FONT_PRESETS[0];
}

export function getMonoFontMeta(id: MonoFontId): MonoFontMeta {
  return (
    MONO_FONT_PRESETS.find((preset) => preset.id === id) ?? MONO_FONT_PRESETS[0]
  );
}

export function getFontScaleMultiplier(id: FontScaleId): number {
  return FONT_SCALE_OPTIONS.find((item) => item.id === id)?.multiplier ?? 1;
}
