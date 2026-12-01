export interface CompanionPrefs {
  enabled: boolean;
  showBubbles: boolean;
}

export type CompanionMood = "walking" | "resting";

export interface PatrolState {
  x: number;
  direction: 1 | -1;
  mood: CompanionMood;
  timer: number;
  stridePhase: number;
}

export interface CompanionQuote {
  id: string;
  en: string;
}
