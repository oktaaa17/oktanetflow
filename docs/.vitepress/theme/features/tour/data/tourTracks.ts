import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";
import type { TourStepDef } from "../types";

const FIELD_WELCOME_STEP: Partial<Record<SubdomainKey, TourStepDef>> & {
  net: TourStepDef;
} = {
  net: {
    id: "site-welcome",
    track: "site",
    copy: {
      id: {
        badge: "Tur Situs",
        title: "Selamat Datang di Oktanetflow",
        description:
          "Mari berkenalan singkat dengan fitur utama Oktanetflow: navigasi materi jaringan, pencarian instan, ganti bahasa Indonesia/Inggris, diagram topologi, hingga Kalkulator VLSM interaktif.",
      },
      en: {
        badge: "Site Tour",
        title: "Welcome to Oktanetflow",
        description:
          "Take a quick walkthrough of Oktanetflow's core features: structured networking tracks, instant search, Indonesian/English switching, topology diagrams, and the interactive VLSM Calculator.",
      },
    },
  },
  root: {
    id: "site-welcome",
    track: "site",
    copy: {
      id: {
        badge: "Portal v2",
        title: "Selamat Datang di Portal Oktaflow",
        description:
          "Portal utama ekosistem Oktaflow v2.0.0 — berpindah antar subdomain bidang (net, sys, host, data, edit, fit) dengan satu antarmuka belajar terpadu.",
      },
      en: {
        badge: "Portal v2",
        title: "Welcome to Oktaflow Portal",
        description:
          "Main hub for Oktaflow Ecosystem v2.0.0 — switch seamlessly across field subdomains (net, sys, host, data, edit, fit) inside one unified workspace.",
      },
    },
  },
  sys: {
    id: "site-welcome",
    track: "site",
    copy: {
      id: {
        badge: "Tur Sysadmin",
        title: "Selamat Datang di Oktaflow Sys",
        description:
          "Jelajahi catatan Linux (RHEL/Ubuntu/Debian), playbook Ansible, Bash scripting, dan komparator CLI Sysadmin lengkap dengan Study Studio.",
      },
      en: {
        badge: "Sysadmin Tour",
        title: "Welcome to Oktaflow Sys",
        description:
          "Explore Linux administration (RHEL/Ubuntu/Debian), Ansible playbooks, Bash scripting, and the Sysadmin CLI Comparator with Study Studio.",
      },
    },
  },
  host: {
    id: "site-welcome",
    track: "site",
    copy: {
      id: {
        badge: "Tur Hosting",
        title: "Selamat Datang di Oktaflow Host",
        description:
          "Ruang dokumentasi Proxmox VE, storage ZFS/RAID, manajemen DNS & panel server, serta catatan post-mortem insiden.",
      },
      en: {
        badge: "Hosting Tour",
        title: "Welcome to Oktaflow Host",
        description:
          "Dedicated workspace for Proxmox VE, ZFS/RAID storage, DNS & server operations, and incident post-mortems.",
      },
    },
  },
  data: {
    id: "site-welcome",
    track: "site",
    copy: {
      id: {
        badge: "Tur Data",
        title: "Selamat Datang di Oktaflow Data",
        description:
          "Wadah arsip jalur Data Engineering (ETL/ELT, SQL, Polars, dbt) yang berbagi antarmuka belajar dan kamus terpadu.",
      },
      en: {
        badge: "Data Tour",
        title: "Welcome to Oktaflow Data",
        description:
          "Archive workspace for Data Engineering (ETL/ELT, SQL, Polars, dbt) sharing the unified learning studio and glossary.",
      },
    },
  },
  edit: {
    id: "site-welcome",
    track: "site",
    copy: {
      id: {
        badge: "Motion Lab",
        title: "Selamat Datang di Oktaflow Edit",
        description:
          "Sandbox kreatif untuk catatan keyframe, pacing visual, color grading, dan eksperimen animasi diagram teknis.",
      },
      en: {
        badge: "Motion Lab",
        title: "Welcome to Oktaflow Edit",
        description:
          "Creative sandbox for keyframe notes, visual pacing, color grading, and technical diagram animation experiments.",
      },
    },
  },
  fit: {
    id: "site-welcome",
    track: "site",
    copy: {
      id: {
        badge: "Tur Fitness",
        title: "Selamat Datang di Oktaflow Fit",
        description:
          "Log latihan hypertrophy, jadwal split mingguan, progressive overload, dan ringkasan meal prep dengan Study Studio terpadu.",
      },
      en: {
        badge: "Fitness Tour",
        title: "Welcome to Oktaflow Fit",
        description:
          "Hypertrophy training logs, weekly splits, progressive overload tracking, and meal prep notes in one calm workspace.",
      },
    },
  },
};

export function getTourSteps(
  site: SubdomainKey = getCurrentSubdomain()
): TourStepDef[] {
  const welcomeStep = resolveFieldContent(FIELD_WELCOME_STEP, site);
  return [
    welcomeStep,
    {
      id: "site-subdomain-switcher",
      track: "site",
      selectors: ["[data-tour='subdomain-switcher']"],
      fixedHeader: true,
      copy: {
        id: {
          badge: "Pindah Bidang",
          title: "Pengalih Subdomain Ekosistem (v2)",
          description:
            "Ganti bidang pembelajaran kapan saja (net, sys, host, data, edit, fit, atau portal utama) langsung dari dropdown ini tanpa mengubah tata letak UI.",
        },
        en: {
          badge: "Switch Field",
          title: "Ecosystem Subdomain Switcher (v2)",
          description:
            "Jump between learning hubs anytime (net, sys, host, data, edit, fit, or main portal) straight from this dropdown while keeping the same UI.",
        },
      },
    },
    ...SHARED_TOUR_STEPS_TAIL,
  ];
}

const SHARED_TOUR_STEPS_TAIL: TourStepDef[] = [
  {
    id: "site-search",
    track: "site",
    selectors: [".VPNavBarSearch"],
    fixedHeader: true,
    copy: {
      id: {
        badge: "Pencarian",
        title: "Pencarian Cepat Lokal (Ctrl + K)",
        description:
          "Cari topik VLAN, OSPF, Proxmox, atau perintah Cisco dan MikroTik langsung di peramban tanpa koneksi eksternal.",
      },
      en: {
        badge: "Search",
        title: "Instant Local Search (Ctrl + K)",
        description:
          "Search across VLANs, OSPF, Proxmox, and Cisco/MikroTik guides directly in your browser with instant local indexing.",
      },
    },
  },
  {
    id: "site-navigation",
    track: "site",
    selectors: [".VPNavBarMenu", ".VPNavBarHamburger"],
    fixedHeader: true,
    copy: {
      id: {
        badge: "Navigasi",
        title: "Menu Kategori Pembelajaran",
        description:
          "Jelajahi Panduan konsep teori, Ekosistem lab multivendor (Cisco, MikroTik, Juniper, Ruijie), Infrastruktur server, dan Alat interaktif.",
      },
      en: {
        badge: "Navigation",
        title: "Learning Track Navigation",
        description:
          "Browse conceptual Docs, multi-vendor Ecosystem labs (Cisco, MikroTik, Juniper, Ruijie), Infrastructure playbooks, and interactive Tools.",
      },
    },
  },
  {
    id: "site-language",
    track: "site",
    selectors: [".VPNavBarTranslations", ".VPNavBarExtra"],
    fixedHeader: true,
    copy: {
      id: {
        badge: "Dwibahasa",
        title: "Pengalih Bahasa Indonesia & Inggris",
        description:
          "Ubah seluruh dokumentasi, menu sidebar, serta antarmuka kalkulator secara penuh antara Bahasa Indonesia (/) dan Bahasa Inggris (/en/) kapan saja.",
      },
      en: {
        badge: "Bilingual",
        title: "Full Indonesian & English Switcher",
        description:
          "Switch seamlessly between full Indonesian (/) and full English (/en/) across every page, sidebar label, and interactive tool.",
      },
    },
  },
  {
    id: "site-appearance",
    track: "site",
    selectors: [".VPNavBarAppearance", ".VPNavBarExtra"],
    fixedHeader: true,
    copy: {
      id: {
        badge: "Tema",
        title: "Mode Terang & Gelap",
        description:
          "Sesuaikan tampilan antara mode terang dan gelap; diagram Mermaid serta komponen kalkulator akan menyesuaikan tema secara otomatis.",
      },
      en: {
        badge: "Theme",
        title: "Light & Dark Appearance",
        description:
          "Toggle between Light and Dark themes; Mermaid diagrams and interactive tool components automatically adapt.",
      },
    },
  },
  {
    id: "site-sidebar",
    track: "site",
    selectors: [".VPSidebar", ".VPLocalNav"],
    copy: {
      id: {
        badge: "Sidebar",
        title: "Navigasi Modul & Daftar Lab",
        description:
          "Gunakan bilah samping ini untuk berpindah cepat antar materi dan urutan praktikum di dalam kategori yang sedang Anda buka.",
      },
      en: {
        badge: "Sidebar",
        title: "Module & Lab Navigation",
        description:
          "Use the sidebar to step through guides, sequential lab numbers, and category overviews in the active track.",
      },
    },
  },
  {
    id: "site-outline",
    track: "site",
    selectors: [".VPDocAsideOutline"],
    copy: {
      id: {
        badge: "Daftar Isi",
        title: "Navigasi Bagian Halaman",
        description:
          "Lompat langsung ke subjudul konsep, topologi, konfigurasi, maupun verifikasi di halaman aktif.",
      },
      en: {
        badge: "On This Page",
        title: "In-Page Section Outline",
        description:
          "Jump directly to concepts, lab topologies, CLI configuration blocks, or troubleshooting steps on the current page.",
      },
    },
  },
  {
    id: "site-mermaid",
    track: "site",
    selectors: [".mermaid-container"],
    copy: {
      id: {
        badge: "Diagram Interaktif",
        title: "Visualisasi Topologi Mermaid",
        description:
          "Arahkan kursor pada diagram untuk menggunakan tombol perbesar (zoom), geser (pan), layar penuh, atau reset tampilan alur jaringan.",
      },
      en: {
        badge: "Interactive Diagram",
        title: "Mermaid Topology Viewer",
        description:
          "Hover over any diagram to access zoom, pan, fullscreen, and reset controls while studying packet flows.",
      },
    },
  },
  {
    id: "site-downloads",
    track: "site",
    selectors: [".vp-doc [data-slot='button'][download]"],
    copy: {
      id: {
        badge: "Berkas Lab",
        title: "Unduhan Topologi & Skrip",
        description:
          "Unduh berkas lab Packet Tracer (.pkt), PNETLab (.unl), skrip otomasi (.sh), maupun bundel siap pakai langsung dari halaman praktikum.",
      },
      en: {
        badge: "Lab Files",
        title: "Downloadable Topologies & Scripts",
        description:
          "Download Packet Tracer labs (.pkt), PNETLab files (.unl), automation scripts (.sh), and setup bundles straight from each lab.",
      },
    },
  },
  {
    id: "site-study-studio",
    track: "site",
    selectors: ["[data-tour='study-studio-btn']", ".VPNavBarHamburger"],
    fixedHeader: true,
    copy: {
      id: {
        badge: "Studio Belajar",
        title: "Tema Gradien, Font Baca, Lo-Fi & TTS",
        description:
          "Buka Studio Belajar untuk memilih tema gradien/klasik, mengganti font bacaan, memutar musik Lo-Fi dengan timer fokus, atau mendengarkan artikel.",
      },
      en: {
        badge: "Study Studio",
        title: "Gradient Themes, Fonts, Lo-Fi & TTS",
        description:
          "Open Study Studio to switch modern/classic themes, adjust reading typography, play lo-fi focus music with a Pomodoro timer, or configure article speech.",
      },
    },
  },
  {
    id: "site-vlsm-cta",
    track: "site",
    routeScope: "non-vlsm",
    hasJumpToVlsmCta: true,
    copy: {
      id: {
        badge: "Alat Unggulan",
        title: "Coba Kalkulator Detail VLSM",
        description:
          "Ingin merancang alokasi subnet IPv4 lengkap dengan peta ruang alamat, inspeksi biner, serta cuplikan CLI Cisco & MikroTik? Buka Kalkulator VLSM dan lanjutkan tur fitur di sana.",
      },
      en: {
        badge: "Featured Tool",
        title: "Try the VLSM Details Calculator",
        description:
          "Ready to plan IPv4 subnets with a color-coded address map, 32-bit binary inspector, and Cisco/MikroTik CLI snippets? Jump to the VLSM Calculator and continue the feature tour.",
      },
    },
  },

  // ─── TRACK B: CURRENT PAGE / VLSM FEATURE TOUR ───────────────────────────────
  {
    id: "vlsm-intro",
    track: "page",
    routeScope: "vlsm",
    copy: {
      id: {
        badge: "Tur VLSM",
        title: "Kalkulator Detail VLSM IPv4",
        description:
          "Mari telusuri 6 modul utama perancangan VLSM: mulai dari blok CIDR utama hingga ekspor konfigurasi siap pakai.",
      },
      en: {
        badge: "VLSM Tour",
        title: "IPv4 VLSM Details Calculator",
        description:
          "Explore all 6 modules of the VLSM suite—from entering your major CIDR block to inspecting binary bits and exporting configs.",
      },
    },
  },
  {
    id: "vlsm-network",
    track: "page",
    routeScope: "vlsm",
    selectors: ["[data-tour='vlsm-network-config']"],
    copy: {
      id: {
        badge: "1 / 6",
        title: "Jaringan Utama & Contoh Cepat",
        description:
          "Masukkan alamat CIDR utama (misalnya 192.168.10.0/24), pilih preset skenario cepat, atau aktifkan opsi RFC 3021 (/31) untuk link point-to-point antar router.",
      },
      en: {
        badge: "1 / 6",
        title: "Major Network & Quick Presets",
        description:
          "Enter your base IPv4 CIDR block (e.g. 192.168.10.0/24), load preset topologies, or toggle RFC 3021 (/31) support for router point-to-point links.",
      },
    },
  },
  {
    id: "vlsm-requirements",
    track: "page",
    routeScope: "vlsm",
    selectors: ["[data-tour='vlsm-requirements']"],
    copy: {
      id: {
        badge: "2 / 6",
        title: "Editor Kebutuhan Subnet",
        description:
          "Tambahkan nama VLAN/segmen beserta jumlah host yang dibutuhkan. Kalkulator otomatis mengurutkan alokasi dari kebutuhan terbesar ke terkecil (largest-first).",
      },
      en: {
        badge: "2 / 6",
        title: "Subnet Requirements Editor",
        description:
          "Add named VLANs or network segments with their required host counts. Allocations are automatically sorted largest-first to prevent block fragmentation.",
      },
    },
  },
  {
    id: "vlsm-address-map",
    track: "page",
    routeScope: "vlsm",
    selectors: ["[data-tour='vlsm-address-map']"],
    copy: {
      id: {
        badge: "3 / 6",
        title: "Peta Ruang Alamat IPv4",
        description:
          "Pantau proporsi pemakaian blok IP secara visual dengan warna berbeda tiap subnet, pola arsir untuk ruang bebas, serta lencana blok CIDR tersisa yang dapat diklik.",
      },
      en: {
        badge: "3 / 6",
        title: "IPv4 Address Space Map",
        description:
          "Visualize proportional block utilization with distinct colors per subnet, diagonal hatching for free space, clickable legend chips, and remaining free CIDR blocks.",
      },
    },
  },
  {
    id: "vlsm-table",
    track: "page",
    routeScope: "vlsm",
    selectors: ["[data-tour='vlsm-allocation-table']"],
    copy: {
      id: {
        badge: "4 / 6",
        title: "Tabel Rincian Alokasi Subnet",
        description:
          "Lihat CIDR hasil, rentang host usable, alamat broadcast, subnet mask, wildcard mask, persentase efisiensi, dan tombol Salin CIDR atau Inspeksi.",
      },
      en: {
        badge: "4 / 6",
        title: "Subnet Allocation Details Table",
        description:
          "Review assigned CIDR blocks, usable host ranges, broadcast addresses, subnet/wildcard masks, efficiency metrics, and quick Copy CIDR / Inspect actions.",
      },
    },
  },
  {
    id: "vlsm-inspector",
    track: "page",
    routeScope: "vlsm",
    selectors: ["[data-tour='vlsm-inspector']"],
    copy: {
      id: {
        badge: "5 / 6",
        title: "Inspektor Biner & Snippet CLI",
        description:
          "Periksa pemisahan bit jaringan vs bit host dalam biner 32-bit, nilai heksadesimal, serta salin perintah siap pakai untuk Cisco IOS dan MikroTik RouterOS.",
      },
      en: {
        badge: "5 / 6",
        title: "Binary Inspector & CLI Snippets",
        description:
          "Inspect 32-bit network vs host bit boundaries, hex representation, and ready-to-paste Cisco IOS and MikroTik RouterOS interface commands.",
      },
    },
  },
  {
    id: "vlsm-export",
    track: "page",
    routeScope: "vlsm",
    selectors: ["[data-tour='vlsm-export']"],
    copy: {
      id: {
        badge: "6 / 6",
        title: "Ekspor & Tautan Bagikan",
        description:
          "Salin tabel Markdown untuk dokumentasi, unduh hasil dalam format CSV atau JSON, atau bagikan tautan URL yang menyimpan seluruh rancangan subnet Anda.",
      },
      en: {
        badge: "6 / 6",
        title: "Export & Shareable URL",
        description:
          "Copy a Markdown table for docs, download CSV/JSON reports, or copy a shareable URL that restores your exact subnet layout.",
      },
    },
  },

  // ─── TRACK B (NON-VLSM): PAGE-SPECIFIC FEATURE HIGHLIGHTS ───────────────────
  {
    id: "page-sidebar",
    track: "page",
    routeScope: "non-vlsm",
    selectors: [".VPSidebar", ".VPLocalNav"],
    copy: {
      id: {
        badge: "Navigasi Modul",
        title: "Struktur Praktikum & Panduan",
        description:
          "Daftar materi di bilah samping disusun berurutan dari konsep dasar hingga lab konfigurasi dan skrip otomasi.",
      },
      en: {
        badge: "Module Navigation",
        title: "Ordered Guides & Labs",
        description:
          "Sidebar entries follow a progressive path from networking theory to step-by-step vendor labs and automation scripts.",
      },
    },
  },
  {
    id: "page-mermaid",
    track: "page",
    routeScope: "non-vlsm",
    selectors: [".mermaid-container"],
    copy: {
      id: {
        badge: "Diagram",
        title: "Kontrol Interaktif Diagram Mermaid",
        description:
          "Gunakan bilah kontrol pada diagram untuk memperbesar, menggeser, atau membuka tampilan penuh guna mempelajari alur paket.",
      },
      en: {
        badge: "Diagram",
        title: "Interactive Mermaid Controls",
        description:
          "Use the diagram toolbar to zoom, pan, or expand fullscreen while examining packet flows and protocol exchanges.",
      },
    },
  },
  {
    id: "page-images",
    track: "page",
    routeScope: "non-vlsm",
    selectors: [".vp-doc img"],
    copy: {
      id: {
        badge: "Pratinjau Gambar",
        title: "Perbesar Topologi & Tangkapan Layar",
        description:
          "Klik gambar topologi atau tangkapan layar konfigurasi untuk membuka tampilan lightbox beresolusi penuh.",
      },
      en: {
        badge: "Image Viewer",
        title: "Zoomable Topologies & Screenshots",
        description:
          "Click any topology graphic or configuration screenshot inside the page to inspect it in a full-resolution lightbox.",
      },
    },
  },
  {
    id: "page-downloads",
    track: "page",
    routeScope: "non-vlsm",
    selectors: [".vp-doc [data-slot='button'][download]"],
    copy: {
      id: {
        badge: "Unduhan",
        title: "Unduh Berkas Simulasi & Skrip",
        description:
          "Klik tombol unduhan untuk mendapatkan topologi Packet Tracer (.pkt), PNETLab (.unl), atau skrip shell siap dijalankan.",
      },
      en: {
        badge: "Downloads",
        title: "Download Lab Configs & Scripts",
        description:
          "Download ready-to-run Packet Tracer (.pkt), PNETLab (.unl), or shell archive files directly from this button.",
      },
    },
  },
  {
    id: "page-tts-bar",
    track: "page",
    routeScope: "non-vlsm",
    selectors: ["[data-tour='tts-reader-bar']"],
    copy: {
      id: {
        badge: "Suara Teks",
        title: "Dengarkan Materi Artikel (TTS)",
        description:
          "Putar pembacaan suara otomatis berbahasa Indonesia atau Inggris lengkap dengan highlight paragraf aktif dan pengatur kecepatan.",
      },
      en: {
        badge: "Voice Reader",
        title: "Listen to Article Aloud (TTS)",
        description:
          "Play bilingual text-to-voice narration across the current guide with active paragraph highlighting and adjustable speed.",
      },
    },
  },
  {
    id: "page-video-cards",
    track: "page",
    routeScope: "non-vlsm",
    selectors: ["[data-tour='video-guide-cards']"],
    copy: {
      id: {
        badge: "Video Panduan",
        title: "Kartu YouTube Pembelajaran & Lab",
        description:
          "Tonton ringkasan video atau tempel URL YouTube langsung di kartu ringkasan kategori dan modul praktikum.",
      },
      en: {
        badge: "Video Guides",
        title: "Embedded YouTube Learning Cards",
        description:
          "Watch overview video walkthroughs or paste a YouTube URL straight inside category and lab guide cards.",
      },
    },
  },
  {
    id: "page-vlsm-cta",
    track: "page",
    routeScope: "non-vlsm",
    hasJumpToVlsmCta: true,
    copy: {
      id: {
        badge: "Alat Interaktif",
        title: "Jelajahi Kalkulator Detail VLSM",
        description:
          "Lanjutkan ke halaman Kalkulator VLSM untuk mencoba perancangan subnet interaktif dan tur khusus kalkulator.",
      },
      en: {
        badge: "Interactive Tool",
        title: "Explore the VLSM Details Calculator",
        description:
          "Open the interactive VLSM Calculator page to plan subnets and launch its dedicated feature walkthrough.",
      },
    },
  },
];

export const TOUR_STEPS: TourStepDef[] = getTourSteps();
