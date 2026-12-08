import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";

export interface BeginnerStep {
  step: number;
  route: string;
  title: { id: string; en: string };
  summary: { id: string; en: string };
  tag: { id: string; en: string };
}

const NET_BEGINNER_ROADMAP: BeginnerStep[] = [
  {
    step: 1,
    route: "/guide/essentials/tcp-udp",
    title: { id: "Cara Data Dikirim (TCP vs UDP)", en: "How Data Travels (TCP vs UDP)" },
    summary: {
      id: "Pahami peran port, handshake, dan koneksi andal vs cepat tanpa beban hafalan.",
      en: "Understand ports, handshakes, and reliable vs low-latency transport calmly.",
    },
    tag: { id: "Langkah 1", en: "Step 1" },
  },
  {
    step: 2,
    route: "/guide/layer-2/switch-concept",
    title: { id: "Bagaimana Switch Bekerja", en: "How Layer 2 Switches Work" },
    summary: {
      id: "Kenali MAC address table, cara switch belajar port, dan isolasi tabrakan paket.",
      en: "Learn MAC address tables, frame learning, and collision domain isolation.",
    },
    tag: { id: "Langkah 2", en: "Step 2" },
  },
  {
    step: 3,
    route: "/guide/layer-2/vlans",
    title: { id: "Memisahkan Jaringan dengan VLAN", en: "Segmenting Networks with VLANs" },
    summary: {
      id: "Pelajari mengapa satu switch fisik dibagi menjadi beberapa segmen aman.",
      en: "Discover how one physical switch splits cleanly into isolated broadcast segments.",
    },
    tag: { id: "Langkah 3", en: "Step 3" },
  },
  {
    step: 4,
    route: "/tools/vlsm",
    title: { id: "Latihan Membagi Alamat IP (VLSM)", en: "Plan Subnet Boundaries (VLSM)" },
    summary: {
      id: "Coba langsung Kalkulator VLSM interaktif agar angka biner dan CIDR terasa masuk akal.",
      en: "Experiment interactively with our VLSM Calculator so binary masks make intuitive sense.",
    },
    tag: { id: "Langkah 4", en: "Step 4" },
  },
  {
    step: 5,
    route: "/ecosystem/cisco/labs/switch/lab-01-basic-switch",
    title: { id: "Praktikum Switch Pertama Anda", en: "Your First Hands-On Switch Lab" },
    summary: {
      id: "Buka topologi Packet Tracer pertama dan uji koneksi dengan panduan langkah demi langkah.",
      en: "Launch your first Packet Tracer lab and test connectivity with guided verification.",
    },
    tag: { id: "Langkah 5", en: "Step 5" },
  },
];

export const BEGINNER_ROADMAP_BY_FIELD: Partial<
  Record<SubdomainKey, BeginnerStep[]>
> & { net: BeginnerStep[] } = {
  net: NET_BEGINNER_ROADMAP,
  root: [
    {
      step: 1,
      route: "/hub/index",
      title: { id: "Peta Zona Fokus Oktaflow", en: "Oktaflow Focus Zones Map" },
      summary: {
        id: "Kenali pembagian Zona A (Engineering & Data) dan Zona B (Creative & Lifestyle).",
        en: "Explore Zone A (Engineering & Data) and Zone B (Creative & Lifestyle).",
      },
      tag: { id: "Langkah 1", en: "Step 1" },
    },
    {
      step: 2,
      route: "/about/project",
      title: { id: "Arsitektur 1 Codebase v2", en: "Single Codebase v2 Architecture" },
      summary: {
        id: "Lihat bagaimana 7 subdomain berbagi satu platform VitePress + Tailwind CSS v4.",
        en: "See how 7 subdomains share one VitePress + Tailwind CSS v4 platform.",
      },
      tag: { id: "Langkah 2", en: "Step 2" },
    },
  ],
  sys: [
    {
      step: 1,
      route: "/guide/introduction",
      title: { id: "Dasar Linux & Shell", en: "Linux & Shell Basics" },
      summary: {
        id: "Mulai dari navigasi direktori, izin file, dan pembacaan log sistem.",
        en: "Start with filesystem navigation, file permissions, and reading system logs.",
      },
      tag: { id: "Langkah 1", en: "Step 1" },
    },
    {
      step: 2,
      route: "/ecosystem/index",
      title: { id: "Ekosistem Distro & Ansible", en: "Distros & Ansible Ecosystem" },
      summary: {
        id: "Bandingkan workflow RHEL/AlmaLinux, Ubuntu, Debian, dan otomasi YAML.",
        en: "Compare RHEL/AlmaLinux, Ubuntu, Debian workflows and YAML automation.",
      },
      tag: { id: "Langkah 2", en: "Step 2" },
    },
    {
      step: 3,
      route: "/tools/cli-reference",
      title: { id: "Komparator CLI Sysadmin", en: "Sysadmin CLI Comparator" },
      summary: {
        id: "Salin perintah harian manajemen layanan, paket, dan firewall lintas distro.",
        en: "Copy daily service, package, and firewall commands across Linux families.",
      },
      tag: { id: "Langkah 3", en: "Step 3" },
    },
  ],
  host: [
    {
      step: 1,
      route: "/guide/introduction",
      title: { id: "Fondasi Hypervisor & DNS", en: "Hypervisor & DNS Foundations" },
      summary: {
        id: "Pahami konsep isolasi VM/CT, storage pool, dan routing domain.",
        en: "Understand VM/CT isolation, storage pools, and domain routing.",
      },
      tag: { id: "Langkah 1", en: "Step 1" },
    },
    {
      step: 2,
      route: "/platforms/index",
      title: { id: "Proxmox, ZFS & Edge Hosting", en: "Proxmox, ZFS & Edge Hosting" },
      summary: {
        id: "Ringkasan operasional klaster, RAID/ZFS, serta manajemen panel & DNS.",
        en: "Operational overview for clusters, RAID/ZFS, panels, and DNS.",
      },
      tag: { id: "Langkah 2", en: "Step 2" },
    },
  ],
  data: [
    {
      step: 1,
      route: "/guide/introduction",
      title: { id: "Fondasi Pipeline & Modeling", en: "Pipeline & Modeling Foundations" },
      summary: {
        id: "Ringkasan alur ETL/ELT dan desain tabel 3NF/Star Schema (parked backlog).",
        en: "Overview of ETL/ELT flows and 3NF/Star Schema modeling (parked backlog).",
      },
      tag: { id: "Langkah 1", en: "Step 1" },
    },
  ],
  edit: [
    {
      step: 1,
      route: "/guide/introduction",
      title: { id: "Keyframe, Pacing & Visual Rhythm", en: "Keyframes, Pacing & Visual Rhythm" },
      summary: {
        id: "Catatan santai membangun animasi diagram teknis yang jelas tanpa terburu-buru.",
        en: "Low-pressure notes on building clear technical diagram animations.",
      },
      tag: { id: "Langkah 1", en: "Step 1" },
    },
  ],
  fit: [
    {
      step: 1,
      route: "/guide/introduction",
      title: { id: "Dasar Hypertrophy & Overload", en: "Hypertrophy & Overload Basics" },
      summary: {
        id: "Pahami konsistensi volume, teknik terkontrol, dan pemulihan.",
        en: "Understand volume consistency, controlled reps, and recovery.",
      },
      tag: { id: "Langkah 1", en: "Step 1" },
    },
    {
      step: 2,
      route: "/programs/index",
      title: { id: "Split Latihan & Meal Prep", en: "Training Splits & Meal Prep" },
      summary: {
        id: "Catat perkembangan beban mingguan dan target makronutrisi harian.",
        en: "Track weekly progressive overload and daily macro targets.",
      },
      tag: { id: "Langkah 2", en: "Step 2" },
    },
  ],
};

export function getBeginnerRoadmap(
  site: SubdomainKey = getCurrentSubdomain()
): BeginnerStep[] {
  return resolveFieldContent(BEGINNER_ROADMAP_BY_FIELD, site);
}

export const BEGINNER_ROADMAP: BeginnerStep[] = getBeginnerRoadmap();
