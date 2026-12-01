import { computed } from "vue";
import { useData } from "vitepress";

export interface StudyStudioMessages {
  studioButton: string;
  studioAria: string;
  tabs: {
    appearance: string;
    lofi: string;
    tts: string;
    glossary: string;
  };
  lofi: {
    heading: string;
    play: string;
    pause: string;
    next: string;
    prev: string;
    shuffle: string;
    loop: string;
    volume: string;
    rain: string;
    vinyl: string;
    pomodoro: string;
    startTimer: string;
    pauseTimer: string;
    resetTimer: string;
    synthNote: string;
    playlistTitle: string;
  };
  tts: {
    heading: string;
    listenButton: string;
    pauseButton: string;
    resumeButton: string;
    stopButton: string;
    prevPara: string;
    nextPara: string;
    voiceLabel: string;
    autoVoice: string;
    speedLabel: string;
    skipCodeLabel: string;
    progressLabel: (current: number, total: number) => string;
    unsupported: string;
    codeCue: string;
    dockLabel: string;
  };
}

const MESSAGES: Record<"id" | "en", StudyStudioMessages> = {
  id: {
    studioButton: "Studio",
    studioAria: "Buka Studio Belajar (Tema, Font, Lo-Fi, dan Suara Teks)",
    tabs: {
      appearance: "Tema",
      lofi: "Lo-Fi",
      tts: "Suara",
      glossary: "Kamus",
    },
    lofi: {
      heading: "Pemutar Musik Fokus Lo-Fi",
      play: "Putar",
      pause: "Jeda",
      next: "Lagu berikutnya",
      prev: "Lagu sebelumnya",
      shuffle: "Acak lagu",
      loop: "Ulangi daftar",
      volume: "Volume Utama",
      rain: "Suara Hujan",
      vinyl: "Vinyl Hangat",
      pomodoro: "Timer Fokus",
      startTimer: "Mulai 25m",
      pauseTimer: "Jeda",
      resetTimer: "Reset",
      synthNote: "Audio lo-fi bebas hak cipta diproses langsung di peramban.",
      playlistTitle: "Daftar Lagu Belajar",
    },
    tts: {
      heading: "Pembaca Artikel (Text-to-Voice)",
      listenButton: "Dengarkan Artikel",
      pauseButton: "Jeda",
      resumeButton: "Lanjut",
      stopButton: "Berhenti",
      prevPara: "Paragraf sebelumnya",
      nextPara: "Paragraf berikutnya",
      voiceLabel: "Pilihan Suara",
      autoVoice: "Otomatis (Sesuai Bahasa)",
      speedLabel: "Kecepatan",
      skipCodeLabel: "Lewati blok kode panjang",
      progressLabel: (c, t) => `Bagian ${c}/${t}`,
      unsupported: "Peramban ini tidak mendukung Web Speech API.",
      codeCue: "Blok perintah konfigurasi.",
      dockLabel: "Sedang membacakan artikel",
    },
  },
  en: {
    studioButton: "Studio",
    studioAria: "Open Study Studio (Themes, Fonts, Lo-Fi Music, & Voice Reader)",
    tabs: {
      appearance: "Theme",
      lofi: "Lo-Fi",
      tts: "Voice",
      glossary: "Terms",
    },
    lofi: {
      heading: "Lo-Fi Focus Player",
      play: "Play",
      pause: "Pause",
      next: "Next track",
      prev: "Previous track",
      shuffle: "Shuffle tracks",
      loop: "Loop playlist",
      volume: "Master Volume",
      rain: "Soft Rain",
      vinyl: "Warm Vinyl",
      pomodoro: "Focus Timer",
      startTimer: "Start 25m",
      pauseTimer: "Pause",
      resetTimer: "Reset",
      synthNote: "Zero-copyright lo-fi audio synthesized live in your browser.",
      playlistTitle: "Study Track List",
    },
    tts: {
      heading: "Article Voice Reader (TTS)",
      listenButton: "Listen to Article",
      pauseButton: "Pause",
      resumeButton: "Resume",
      stopButton: "Stop",
      prevPara: "Previous section",
      nextPara: "Next section",
      voiceLabel: "Voice Selection",
      autoVoice: "Auto (Match Page Language)",
      speedLabel: "Speed",
      skipCodeLabel: "Summarize long CLI code blocks",
      progressLabel: (c, t) => `Section ${c}/${t}`,
      unsupported: "Web Speech synthesis is unavailable in this browser.",
      codeCue: "Configuration command snippet.",
      dockLabel: "Reading article aloud",
    },
  },
};

export function useStudyStudioI18n() {
  const { lang } = useData();
  const locale = computed<"id" | "en">(() =>
    lang.value.toLowerCase().startsWith("en") ? "en" : "id"
  );
  const t = computed<StudyStudioMessages>(() => MESSAGES[locale.value]);
  return { locale, t };
}
