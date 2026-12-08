import type { CompanionPetId, CompanionPetMeta } from "../types";

export const COMPANION_PETS: CompanionPetMeta[] = [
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
];

export const COMPANION_PET_IDS: CompanionPetId[] = COMPANION_PETS.map(
  (pet) => pet.id
);

export function isCompanionPetId(value: unknown): value is CompanionPetId {
  return (
    typeof value === "string" &&
    COMPANION_PET_IDS.includes(value as CompanionPetId)
  );
}
