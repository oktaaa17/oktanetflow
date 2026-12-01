export interface SupportChannel {
  id: string;
  name: string;
  url: string;
  description: { id: string; en: string };
  badge: { id: string; en: string };
}

export const SUPPORT_CONFIG = {
  qrisImagePath: "/qris-oktanetflow.png",
  merchantName: "Oktanetflow Open Knowledge",
  qrisNote: {
    id: "Dapat dipindai dari seluruh aplikasi dompet digital dan mobile banking Indonesia berlogo QRIS.",
    en: "Scannable across all Indonesian e-wallets and mobile banking apps supporting QRIS.",
  },
  supportedApps: [
    "QRIS Nasional",
    "GoPay",
    "OVO",
    "DANA",
    "ShopeePay",
    "BCA / Mandiri / BRI / BNI",
  ],
  channels: [
    {
      id: "saweria",
      name: "Saweria",
      url: "",
      description: {
        id: "Dukungan cepat via QRIS, GoPay, OVO, DANA, dan LinkAja untuk pembaca Indonesia.",
        en: "Quick support via Indonesian e-wallets and QRIS (configure your Saweria URL).",
      },
      badge: { id: "Domestik (ID)", en: "Local (ID)" },
    },
    {
      id: "trakteer",
      name: "Trakteer",
      url: "",
      description: {
        id: "Traktir secangkir kopi sambil mendukung penulisan lab jaringan baru.",
        en: "Buy a coffee to support authoring new multi-vendor network labs.",
      },
      badge: { id: "Kopi", en: "Coffee" },
    },
    {
      id: "kofi",
      name: "Ko-fi",
      url: "",
      description: {
        id: "Dukungan internasional tanpa potongan langganan wajib.",
        en: "International one-time support with no required recurring fees.",
      },
      badge: { id: "Global", en: "Global" },
    },
    {
      id: "github",
      name: "GitHub Repository & Stars",
      url: "https://github.com/Dimas-oktavian17/oktanetflow",
      description: {
        id: "Beri bintang, laporkan perbaikan materi, atau kirim Pull Request lab baru.",
        en: "Star the repository, suggest clarity edits, or open a Pull Request for new labs.",
      },
      badge: { id: "Gratis & Terbuka", en: "Free & Open" },
    },
  ] satisfies SupportChannel[],
  transparencyItems: [
    {
      id: "Pemeliharaan server lab, uji topologi Packet Tracer/Proxmox, dan penyusunan studi kasus.",
      en: "Home-lab testing electricity, Packet Tracer/Proxmox simulation upkeep, and case studies.",
    },
    {
      id: "Menjaga seluruh dokumentasi, Kalkulator VLSM, Komparator CLI, dan audio belajar 100% gratis tanpa iklan.",
      en: "Keeping every guide, VLSM Calculator, CLI Comparator, and Study Studio tool 100% free and ad-free.",
    },
    {
      id: "Pengembangan modul interaktif baru yang ramah pemula dalam Bahasa Indonesia dan Inggris.",
      en: "Building new beginner-friendly interactive tools in both Indonesian and English.",
    },
  ],
};
