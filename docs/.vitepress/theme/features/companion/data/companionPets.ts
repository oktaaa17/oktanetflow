import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";
import type { CompanionPetId, CompanionPetMeta } from "../types";

export const COMPANION_PETS_BY_FIELD: Record<SubdomainKey, CompanionPetMeta[]> = {
  net: [
    {
      id: "rj45",
      name: { id: "Konektor RJ-45", en: "RJ-45 Plug" },
      role: { id: "Kabel Patch LAN", en: "Ethernet Buddy" },
    },
    {
      id: "router",
      name: { id: "Mini Router", en: "Mini Router" },
      role: { id: "Penjaga Gateway", en: "Gateway Guide" },
    },
    {
      id: "packet",
      name: { id: "Paket Data", en: "Data Packet" },
      role: { id: "Kurir Datagram", en: "IP Datagram" },
    },
    {
      id: "switch",
      name: { id: "Switch L2", en: "Core Switch" },
      role: { id: "Pengatur Port", en: "Frame Forwarder" },
    },
  ],
  root: [
    {
      id: "compass",
      name: { id: "Kompas Hub", en: "Hub Compass" },
      role: { id: "Penunjuk Arah", en: "Portal Guide" },
    },
    {
      id: "rj45",
      name: { id: "Konektor RJ-45", en: "RJ-45 Plug" },
      role: { id: "Jaringan (net)", en: "Networking Hub" },
    },
    {
      id: "terminal",
      name: { id: "Shell Prompt", en: "Shell Prompt" },
      role: { id: "Sysadmin (sys)", en: "Sysadmin Hub" },
    },
    {
      id: "rack",
      name: { id: "Server Rack", en: "Server Rack" },
      role: { id: "Hosting (host)", en: "Hosting Hub" },
    },
  ],
  sys: [
    {
      id: "terminal",
      name: { id: "Terminal TTY", en: "TTY Terminal" },
      role: { id: "Shell Runner", en: "Bash Buddy" },
    },
    {
      id: "tux",
      name: { id: "Penguin Kernel", en: "Kernel Penguin" },
      role: { id: "Penjaga Linux", en: "Linux Mascot" },
    },
    {
      id: "ansible",
      name: { id: "Playbook Bot", en: "Playbook Bot" },
      role: { id: "Otomasi YAML", en: "Ansible Runner" },
    },
    {
      id: "daemon",
      name: { id: "Systemd Daemon", en: "Systemd Daemon" },
      role: { id: "Penjaga Service", en: "Service Watcher" },
    },
  ],
  host: [
    {
      id: "rack",
      name: { id: "Rack Unit 2U", en: "2U Server Node" },
      role: { id: "Host Proxmox", en: "Proxmox Host" },
    },
    {
      id: "hypervisor",
      name: { id: "VM Cluster", en: "VM Hypervisor" },
      role: { id: "Pengatur KVM", en: "KVM Orchestrator" },
    },
    {
      id: "disk",
      name: { id: "Array ZFS/RAID", en: "ZFS/RAID Pool" },
      role: { id: "Penjaga Disk", en: "Storage Mirror" },
    },
    {
      id: "shield",
      name: { id: "Edge DNS Shield", en: "Edge DNS Shield" },
      role: { id: "Penjaga Proxy", en: "SSL & DNS Guard" },
    },
  ],
  data: [
    {
      id: "pipeline",
      name: { id: "Pipa ETL", en: "ETL Pipeline" },
      role: { id: "Aliran Data", en: "Stream Mover" },
    },
    {
      id: "cube",
      name: { id: "Kubus OLAP", en: "Star Cube" },
      role: { id: "Skema Gudang", en: "Warehouse Model" },
    },
    {
      id: "sql",
      name: { id: "Query Duck", en: "Query Duck" },
      role: { id: "Mesin SQL", en: "SQL Engine" },
    },
    {
      id: "spark",
      name: { id: "DataFrame Bot", en: "DataFrame Bot" },
      role: { id: "Polars & dbt", en: "Polars Transform" },
    },
  ],
  edit: [
    {
      id: "keyframe",
      name: { id: "Diamond Key", en: "Keyframe Diamond" },
      role: { id: "Kurva Bezier", en: "Motion Curve" },
    },
    {
      id: "timeline",
      name: { id: "Clip Track", en: "Timeline Track" },
      role: { id: "Ritme Pacing", en: "Cut & Pacing" },
    },
    {
      id: "lens",
      name: { id: "Lensa Frame", en: "Optic Lens" },
      role: { id: "Komposisi", en: "Framing Guide" },
    },
    {
      id: "palette",
      name: { id: "Color Wheel", en: "Color Wheel" },
      role: { id: "Grading LUT", en: "Tone & LUT" },
    },
  ],
  fit: [
    {
      id: "dumbbell",
      name: { id: "Dumbbell Buddy", en: "Dumbbell Buddy" },
      role: { id: "Overload Progresif", en: "Progressive Load" },
    },
    {
      id: "kettlebell",
      name: { id: "Kettlebell", en: "Kettlebell" },
      role: { id: "Stamina & Core", en: "Core & Conditioning" },
    },
    {
      id: "timer",
      name: { id: "Rest Timer", en: "Rest Timer" },
      role: { id: "Jeda Antar Set", en: "Set Recovery" },
    },
    {
      id: "shaker",
      name: { id: "Protein Shaker", en: "Protein Shaker" },
      role: { id: "Hidrasi & Nutrisi", en: "Fuel & Hydration" },
    },
  ],
};

export function getCompanionPets(
  site: SubdomainKey = getCurrentSubdomain()
): CompanionPetMeta[] {
  return resolveFieldContent(COMPANION_PETS_BY_FIELD, site);
}

export const COMPANION_PETS: CompanionPetMeta[] = getCompanionPets();

export const COMPANION_PET_IDS: CompanionPetId[] = COMPANION_PETS.map(
  (pet) => pet.id
);

export function isCompanionPetId(
  value: unknown,
  site: SubdomainKey = getCurrentSubdomain()
): value is CompanionPetId {
  const pets = getCompanionPets(site);
  return typeof value === "string" && pets.some((pet) => pet.id === value);
}
