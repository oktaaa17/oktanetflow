import type { CompanionPetId, CompanionQuote } from "../types";

export const COMPANION_QUOTES: CompanionQuote[] = [
  { id: "Link Up · 1Gbps Full Duplex!", en: "Link Up · 1Gbps Full Duplex!" },
  { id: "Pelan-pelan aja, tidak perlu buru-buru.", en: "Take your time, learn at your own pace." },
  { id: "Sudah minum air putih hari ini?", en: "Have you had a sip of water today?" },
  { id: "ARP: Ada yang tahu MAC gateway?", en: "ARP: Who has the default gateway?" },
  { id: "Subnet aman, tidak ada IP bentrok.", en: "Subnets aligned, zero IP conflicts." },
  { id: "Istirahat mata sejenak kalau capek.", en: "Rest your eyes whenever you need." },
  { id: "VLAN 10 tagged, trunk siap jalan!", en: "VLAN 10 tagged, trunk link ready!" },
];

const PET_SPECIFIC_QUOTES: Record<CompanionPetId, CompanionQuote[]> = {
  rj45: [
    { id: "Pinout T568B rapi, siap crimp!", en: "T568B pinout clean, ready to crimp!" },
    { id: "Cat6 full duplex, nol packet drop.", en: "Cat6 full duplex, zero packet drop." },
  ],
  router: [
    { id: "Default route 0.0.0.0/0 siap antar paket!", en: "Default route 0.0.0.0/0 ready to forward!" },
    { id: "OSPF neighbor FULL, topologi stabil.", en: "OSPF neighbor FULL, topology converged." },
  ],
  packet: [
    { id: "TTL masih 64, lanjut ke hop berikutnya!", en: "TTL is 64, heading to the next hop!" },
    { id: "SYN → SYN-ACK → ACK, salam kenal!", en: "SYN → SYN-ACK → ACK, nice to meet you!" },
  ],
  switch: [
    { id: "MAC table bersih, nol loop STP.", en: "MAC table learned, zero STP loops." },
    { id: "Port trunk aktif, semua VLAN aman!", en: "Trunk port up, all VLANs forwarding!" },
  ],
};

export function getQuotesForPet(pet: CompanionPetId): CompanionQuote[] {
  return [...(PET_SPECIFIC_QUOTES[pet] ?? []), ...COMPANION_QUOTES];
}
