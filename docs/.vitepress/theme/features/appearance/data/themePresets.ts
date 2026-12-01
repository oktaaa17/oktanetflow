import type { ThemePresetId, ThemePresetMeta } from "../types";

export const DEFAULT_THEME_PRESET: ThemePresetId = "classic";

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: "classic",
    name: {
      id: "Klasik (Default)",
      en: "Classic (Default)",
    },
    description: {
      id: "Tampilan bawaan Oktanetflow yang bersih dengan kontras natural.",
      en: "Default Oktanetflow appearance with balanced natural surfaces.",
    },
    swatches: {
      lightBg: "linear-gradient(135deg, #ffffff 0%, #f6f6f7 100%)",
      lightAccent: "#3451b2",
      darkBg: "linear-gradient(135deg, #1b1b1f 0%, #202127 100%)",
      darkAccent: "#a8b1ff",
    },
    mermaidThemeLight: "forest",
    mermaidThemeDark: "dark",
  },
  {
    id: "cyber-mesh",
    name: {
      id: "Cyber Mesh (Gradien)",
      en: "Cyber Mesh (Gradient)",
    },
    description: {
      id: "Latar gradien radial biru-cyan modern untuk nuansa topologi jaringan.",
      en: "Modern radial navy-cyan gradient tailored for network topology views.",
    },
    swatches: {
      lightBg: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 55%, #eef2ff 100%)",
      lightAccent: "#0284c7",
      darkBg: "linear-gradient(135deg, #0b1220 0%, #16233b 55%, #0f172a 100%)",
      darkAccent: "#38bdf8",
    },
    mermaidThemeLight: "default",
    mermaidThemeDark: "dark",
  },
  {
    id: "aurora-noc",
    name: {
      id: "Aurora NOC (Emerald)",
      en: "Aurora NOC (Emerald)",
    },
    description: {
      id: "Nuansa ruang operasi jaringan dengan gradien teal-zamrud yang segar.",
      en: "Operations-center aesthetic with crisp teal and emerald gradients.",
    },
    swatches: {
      lightBg: "linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 55%, #f8fafc 100%)",
      lightAccent: "#059669",
      darkBg: "linear-gradient(135deg, #0b1817 0%, #132926 55%, #11191d 100%)",
      darkAccent: "#34d399",
    },
    mermaidThemeLight: "forest",
    mermaidThemeDark: "dark",
  },
  {
    id: "sunset-synth",
    name: {
      id: "Horizon Dusk (Gradien)",
      en: "Horizon Dusk (Gradient)",
    },
    description: {
      id: "Gradien ungu-amber lembut untuk sesi baca santai tanpa silau.",
      en: "Soft violet-amber dusk gradients crafted for relaxed evening study.",
    },
    swatches: {
      lightBg: "linear-gradient(135deg, #fdf4ff 0%, #fff7ed 60%, #faf5ff 100%)",
      lightAccent: "#7c3aed",
      darkBg: "linear-gradient(135deg, #171224 0%, #241932 55%, #1d1523 100%)",
      darkAccent: "#c084fc",
    },
    mermaidThemeLight: "default",
    mermaidThemeDark: "dark",
  },
  {
    id: "nordic-paper",
    name: {
      id: "Nordic Matte",
      en: "Nordic Matte",
    },
    description: {
      id: "Palet matte biru-abu lembut rendah silau untuk membaca materi panjang.",
      en: "Low-glare matte Nordic blue-slate surfaces for long study reading.",
    },
    swatches: {
      lightBg: "linear-gradient(135deg, #f8fafc 0%, #eef2f6 100%)",
      lightAccent: "#2563eb",
      darkBg: "linear-gradient(135deg, #1e232b 0%, #272d38 100%)",
      darkAccent: "#7dd3fc",
    },
    mermaidThemeLight: "neutral",
    mermaidThemeDark: "dark",
  },
];

export function isValidThemePreset(value: unknown): value is ThemePresetId {
  return (
    typeof value === "string" &&
    THEME_PRESETS.some((preset) => preset.id === value)
  );
}

export function getThemePresetMeta(id: ThemePresetId): ThemePresetMeta {
  return (
    THEME_PRESETS.find((preset) => preset.id === id) ?? THEME_PRESETS[0]
  );
}
