export type VideoTrackKey =
  | "guide-intro"
  | "ecosystem-overview"
  | "cisco-mastery"
  | "mikrotik-essentials"
  | "juniper-lab"
  | "ruijie-lab"
  | "infra-overview"
  | "linux-shell"
  | "vm-proxmox"
  | "server-dell"
  | "hardware"
  | "software";

export interface VideoEntry {
  id: string;
  /** Optional 11-char YouTube Video ID (e.g. dQw4w9WgXcQ) or full YouTube URL */
  youtubeId?: string;
  /** Official vendor channel or playlist reference fallback */
  externalUrl: string;
  level: { id: string; en: string };
  durationLabel: string;
  title: { id: string; en: string };
  summary: { id: string; en: string };
}
