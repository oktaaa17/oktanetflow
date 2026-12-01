import { computed } from "vue";
import { useData } from "vitepress";
import type { TourLocale } from "../types";

export interface TourUiMessages {
  launcherButton: string;
  launcherAria: string;
  menuTitle: string;
  siteTourLabel: string;
  siteTourDesc: string;
  vlsmTourLabel: string;
  vlsmTourDesc: string;
  pageTourLabel: string;
  pageTourDesc: string;
  jumpToVlsmLabel: string;
  jumpToVlsmDesc: string;
  resetTourHint: string;
  prevButton: string;
  nextButton: string;
  finishButton: string;
  skipButton: string;
  closeAria: string;
  jumpAndTourButton: string;
  stepProgress: (current: number, total: number) => string;
}

const TOUR_MESSAGES: Record<TourLocale, TourUiMessages> = {
  id: {
    launcherButton: "Tur Panduan",
    launcherAria: "Buka menu Tur Panduan interaktif",
    menuTitle: "Tur Interaktif Oktanetflow",
    siteTourLabel: "Tur Situs Lengkap",
    siteTourDesc: "Kenali navigasi, pencarian, bahasa ID/EN, tema & fitur utama.",
    vlsmTourLabel: "Tur Kalkulator VLSM",
    vlsmTourDesc: "Panduan 6 modul perancangan subnet, peta warna & inspeksi biner.",
    pageTourLabel: "Tur Fitur Halaman Ini",
    pageTourDesc: "Soroti diagram, unduhan lab, sidebar & daftar isi pada halaman aktif.",
    jumpToVlsmLabel: "Buka Kalkulator VLSM + Tur",
    jumpToVlsmDesc: "Pindah ke halaman VLSM dan mulai panduan fitur interaktif.",
    resetTourHint: "Atur ulang status kunjungan pertama",
    prevButton: "Kembali",
    nextButton: "Lanjut",
    finishButton: "Selesai",
    skipButton: "Lewati",
    closeAria: "Tutup tur panduan",
    jumpAndTourButton: "Buka Kalkulator VLSM",
    stepProgress: (current, total) => `Langkah ${current} dari ${total}`,
  },
  en: {
    launcherButton: "Tour Guide",
    launcherAria: "Open interactive Tour Guide menu",
    menuTitle: "Oktanetflow Interactive Tour",
    siteTourLabel: "Full Site Tour",
    siteTourDesc: "Explore navigation, search, ID/EN switcher, theme & page tools.",
    vlsmTourLabel: "VLSM Calculator Tour",
    vlsmTourDesc: "Walk through all 6 subnet planner, address map & binary inspector modules.",
    pageTourLabel: "Current Page Features",
    pageTourDesc: "Highlight diagrams, lab downloads, sidebar & outline on this page.",
    jumpToVlsmLabel: "Open VLSM Calculator + Tour",
    jumpToVlsmDesc: "Navigate to the VLSM page and launch its interactive feature tour.",
    resetTourHint: "Reset first-visit prompts",
    prevButton: "Back",
    nextButton: "Next",
    finishButton: "Finish",
    skipButton: "Skip",
    closeAria: "Close tour guide",
    jumpAndTourButton: "Open VLSM Calculator",
    stepProgress: (current, total) => `Step ${current} of ${total}`,
  },
};

export function useTourI18n() {
  const { lang } = useData();

  const locale = computed<TourLocale>(() =>
    lang.value.toLowerCase().startsWith("en") ? "en" : "id"
  );

  const ui = computed<TourUiMessages>(() => TOUR_MESSAGES[locale.value]);

  return {
    locale,
    ui,
  };
}
