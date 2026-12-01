export interface BeginnerStep {
  step: number;
  route: string;
  title: { id: string; en: string };
  summary: { id: string; en: string };
  tag: { id: string; en: string };
}

export const BEGINNER_ROADMAP: BeginnerStep[] = [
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
