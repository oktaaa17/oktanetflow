export type StudioTabId = "appearance" | "lofi" | "tts" | "glossary";

export type LofiMoodKey =
  | "midnight-jazz"
  | "vlan-rain"
  | "bgp-minor"
  | "warm-tape"
  | "noc-ambient";

export interface LofiTrack {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  tag: { id: string; en: string };
  mood: LofiMoodKey;
  /** Optional static file URL under /audio/... if user adds local MP3 tracks */
  audioUrl?: string;
}

export interface AmbientMix {
  masterVolume: number;
  rainLevel: number;
  vinylLevel: number;
}

export interface TtsBlock {
  index: number;
  text: string;
  tagName: string;
  element?: Element;
  isCodeCue?: boolean;
}
