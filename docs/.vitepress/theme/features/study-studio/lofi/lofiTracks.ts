import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";
import type { LofiTrack } from "../types";

const NET_LOFI_TRACKS: LofiTrack[] = [
  {
    id: "midnight-packet",
    title: "Midnight Packet Drift",
    artist: "Oktanetflow Synth",
    bpm: 74,
    tag: { id: "Chill Rhodes", en: "Chill Rhodes" },
    mood: "midnight-jazz",
  },
  {
    id: "vlan-rain",
    title: "VLAN 10 Soft Rain",
    artist: "Oktanetflow Ambient",
    bpm: 68,
    tag: { id: "Hujan & Keys", en: "Rain & Keys" },
    mood: "vlan-rain",
  },
  {
    id: "bgp-late-night",
    title: "BGP Late Night Study",
    artist: "Oktanetflow Synth",
    bpm: 78,
    tag: { id: "Smooth Minor", en: "Smooth Minor" },
    mood: "bgp-minor",
  },
  {
    id: "console-vinyl",
    title: "Serial Console Vinyl",
    artist: "Oktanetflow Lo-Fi",
    bpm: 72,
    tag: { id: "Tape Hangat", en: "Warm Tape" },
    mood: "warm-tape",
  },
  {
    id: "noc-dawn",
    title: "NOC Night Shift 03:00",
    artist: "Oktanetflow Ambient",
    bpm: 64,
    tag: { id: "Fokus Mendalam", en: "Deep Focus" },
    mood: "noc-ambient",
  },
];

export const LOFI_TRACKS_BY_FIELD: Partial<Record<SubdomainKey, LofiTrack[]>> & {
  net: LofiTrack[];
} = {
  net: NET_LOFI_TRACKS,
  root: [
    {
      id: "portal-dawn",
      title: "Oktaflow Hub Drift",
      artist: "Oktaflow Synth",
      bpm: 72,
      tag: { id: "Fokus Portal", en: "Hub Focus" },
      mood: "midnight-jazz",
    },
    ...NET_LOFI_TRACKS.slice(1),
  ],
  sys: [
    {
      id: "kernel-chill",
      title: "Kernel Space Chill",
      artist: "Oktaflow Sys Synth",
      bpm: 74,
      tag: { id: "Shell Rhodes", en: "Shell Rhodes" },
      mood: "midnight-jazz",
    },
    {
      id: "systemd-rain",
      title: "Systemd Soft Rain",
      artist: "Oktaflow Sys Ambient",
      bpm: 68,
      tag: { id: "Daemon Rain", en: "Daemon Rain" },
      mood: "vlan-rain",
    },
    {
      id: "ansible-play",
      title: "Ansible Playbook Study",
      artist: "Oktaflow Sys Synth",
      bpm: 78,
      tag: { id: "YAML Minor", en: "YAML Minor" },
      mood: "bgp-minor",
    },
    {
      id: "tty-vinyl",
      title: "TTY0 Warm Vinyl",
      artist: "Oktaflow Sys Lo-Fi",
      bpm: 72,
      tag: { id: "Tape Hangat", en: "Warm Tape" },
      mood: "warm-tape",
    },
    {
      id: "cron-0300",
      title: "Cronjob 03:00 Shift",
      artist: "Oktaflow Sys Ambient",
      bpm: 64,
      tag: { id: "Fokus Mendalam", en: "Deep Focus" },
      mood: "noc-ambient",
    },
  ],
  host: [
    {
      id: "datacenter-hum",
      title: "Rack 2U Midnight Hum",
      artist: "Oktaflow Host Synth",
      bpm: 70,
      tag: { id: "Cold Aisle", en: "Cold Aisle" },
      mood: "noc-ambient",
    },
    {
      id: "zfs-rain",
      title: "ZFS Scrub Rain",
      artist: "Oktaflow Host Ambient",
      bpm: 68,
      tag: { id: "Mirror Keys", en: "Mirror Keys" },
      mood: "vlan-rain",
    },
    {
      id: "proxmox-cluster",
      title: "Proxmox Cluster Night",
      artist: "Oktaflow Host Synth",
      bpm: 74,
      tag: { id: "Smooth Minor", en: "Smooth Minor" },
      mood: "bgp-minor",
    },
    ...NET_LOFI_TRACKS.slice(3),
  ],
  data: [
    {
      id: "etl-stream",
      title: "Midnight ETL Stream",
      artist: "Oktaflow Data Synth",
      bpm: 74,
      tag: { id: "Pipeline Chill", en: "Pipeline Chill" },
      mood: "midnight-jazz",
    },
    {
      id: "warehouse-rain",
      title: "Star Schema Rain",
      artist: "Oktaflow Data Ambient",
      bpm: 68,
      tag: { id: "Hujan & Keys", en: "Rain & Keys" },
      mood: "vlan-rain",
    },
    ...NET_LOFI_TRACKS.slice(2),
  ],
  edit: [
    {
      id: "keyframe-ease",
      title: "Bezier Curve Drift",
      artist: "Oktaflow Edit Synth",
      bpm: 76,
      tag: { id: "Motion Rhodes", en: "Motion Rhodes" },
      mood: "midnight-jazz",
    },
    {
      id: "render-queue",
      title: "Render Queue 02:00",
      artist: "Oktaflow Edit Ambient",
      bpm: 66,
      tag: { id: "Tape Hangat", en: "Warm Tape" },
      mood: "warm-tape",
    },
    ...NET_LOFI_TRACKS.slice(2),
  ],
  fit: [
    {
      id: "recovery-pulse",
      title: "Post-Set Recovery",
      artist: "Oktaflow Fit Ambient",
      bpm: 72,
      tag: { id: "Rest Timer", en: "Rest Timer" },
      mood: "midnight-jazz",
    },
    {
      id: "stretch-rain",
      title: "Mobility & Soft Rain",
      artist: "Oktaflow Fit Ambient",
      bpm: 64,
      tag: { id: "Cool Down", en: "Cool Down" },
      mood: "vlan-rain",
    },
    ...NET_LOFI_TRACKS.slice(2),
  ],
};

export function getLofiTracks(
  site: SubdomainKey = getCurrentSubdomain()
): LofiTrack[] {
  return resolveFieldContent(LOFI_TRACKS_BY_FIELD, site);
}

export const LOFI_TRACKS: LofiTrack[] = getLofiTracks();
