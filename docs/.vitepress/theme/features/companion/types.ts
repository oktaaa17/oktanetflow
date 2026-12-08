export type NetPetId = "rj45" | "router" | "packet" | "switch";
export type FieldPetId =
  | "compass"
  | "terminal"
  | "tux"
  | "ansible"
  | "daemon"
  | "rack"
  | "hypervisor"
  | "disk"
  | "shield"
  | "pipeline"
  | "cube"
  | "sql"
  | "spark"
  | "keyframe"
  | "timeline"
  | "lens"
  | "palette"
  | "dumbbell"
  | "kettlebell"
  | "timer"
  | "shaker";

export type CompanionPetId = NetPetId | FieldPetId;

export interface CompanionPrefs {
  enabled: boolean;
  showBubbles: boolean;
  pet: CompanionPetId;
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

export interface CompanionPetMeta {
  id: CompanionPetId;
  name: {
    id: string;
    en: string;
  };
  role: {
    id: string;
    en: string;
  };
}
