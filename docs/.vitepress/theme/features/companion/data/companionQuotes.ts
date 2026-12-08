import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";
import type { CompanionPetId, CompanionQuote } from "../types";

export const COMPANION_QUOTES_BY_FIELD: Record<SubdomainKey, CompanionQuote[]> = {
  net: [
    { id: "Link Up · 1Gbps Full Duplex!", en: "Link Up · 1Gbps Full Duplex!" },
    { id: "Pelan-pelan aja, tidak perlu buru-buru.", en: "Take your time, learn at your own pace." },
    { id: "Sudah minum air putih hari ini?", en: "Have you had a sip of water today?" },
    { id: "ARP: Ada yang tahu MAC gateway?", en: "ARP: Who has the default gateway?" },
    { id: "Subnet aman, tidak ada IP bentrok.", en: "Subnets aligned, zero IP conflicts." },
    { id: "Istirahat mata sejenak kalau capek.", en: "Rest your eyes whenever you need." },
    { id: "VLAN 10 tagged, trunk siap jalan!", en: "VLAN 10 tagged, trunk link ready!" },
  ],
  root: [
    { id: "Selamat datang di Portal Oktaflow v2!", en: "Welcome to Oktaflow v2 Portal!" },
    { id: "Pilih satu bidang fokus agar terhindar dari burnout.", en: "Pick one focus hub at a time to stay burnout-free." },
    { id: "Sudah minum air putih hari ini?", en: "Have you had a sip of water today?" },
  ],
  sys: [
    { id: "systemctl status oktaflow: active (running)!", en: "systemctl status oktaflow: active (running)!" },
    { id: "ansible-playbook --check dulu sebelum apply.", en: "Always run ansible-playbook --check first." },
    { id: "chmod 600 ~/.ssh/id_ed25519 rapi!", en: "chmod 600 ~/.ssh/id_ed25519 locked down!" },
    { id: "Pelan-pelan aja, cek log journalctl dulu.", en: "Take it slow, inspect journalctl logs first." },
  ],
  host: [
    { id: "Proxmox cluster quorum sehat 100%.", en: "Proxmox cluster quorum healthy 100%." },
    { id: "ZFS scrub bersih, nol checksum error.", en: "ZFS scrub clean, zero checksum errors." },
    { id: "Backup snapshot aman sebelum maintenance!", en: "Snapshot backup verified before maintenance!" },
  ],
  data: [
    { id: "Pipeline parked sementara — fokus jaringan dulu.", en: "Pipeline parked for now — networking sprint first." },
    { id: "Schema 3NF rapi, nol null tak terduga.", en: "3NF schema clean, zero surprise nulls." },
    { id: "Query cepat, indeks siap!", en: "Query fast, indexes ready!" },
  ],
  edit: [
    { id: "Ease-in, ease-out — keyframe mulus!", en: "Ease-in, ease-out — smooth keyframes!" },
    { id: "Pacing pas, transisi tidak buru-buru.", en: "Clean pacing, transitions breathing nicely." },
    { id: "Istirahat mata sejenak dari timeline.", en: "Give your eyes a break from the timeline." },
  ],
  fit: [
    { id: "Tambah 1 repetisi bersih dari minggu lalu!", en: "Add 1 clean rep over last week!" },
    { id: "Istirahat 90 detik antar set, atur napas.", en: "Rest 90 seconds between sets, control your breath." },
    { id: "Sudah minum air dan cukup protein hari ini?", en: "Hydrated and hit your protein target today?" },
  ],
};

export const COMPANION_QUOTES: CompanionQuote[] = resolveFieldContent(
  COMPANION_QUOTES_BY_FIELD
);

const PET_SPECIFIC_QUOTES: Partial<Record<CompanionPetId, CompanionQuote[]>> = {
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
  terminal: [
    { id: "exit code 0 — perintah sukses tanpa error.", en: "exit code 0 — command exited cleanly." },
  ],
  tux: [
    { id: "Uptime 99.99%, kernel stabil!", en: "Uptime 99.99%, kernel rock solid!" },
  ],
  dumbbell: [
    { id: "Form terjaga, kontrol fase eksentrik!", en: "Strict form, control the eccentric!" },
  ],
  shaker: [
    { id: "Hidrasi cukup bikin pemulihan otot optimal!", en: "Proper hydration fuels muscle recovery!" },
  ],
};

export function getQuotesForPet(
  pet: CompanionPetId,
  site: SubdomainKey = getCurrentSubdomain()
): CompanionQuote[] {
  const fieldQuotes = resolveFieldContent(COMPANION_QUOTES_BY_FIELD, site);
  return [...(PET_SPECIFIC_QUOTES[pet] ?? []), ...fieldQuotes];
}
