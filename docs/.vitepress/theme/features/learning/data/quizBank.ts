import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";

export type QuizTopicKey =
  | "tcp-udp"
  | "switch-concept"
  | "vlans"
  | "stp"
  | "routing"
  | "static-routing"
  | "dynamic-routing"
  | "field-intro";

export interface QuizQuestion {
  prompt: { id: string; en: string };
  options: { id: string[]; en: string[] };
  correctIndex: number;
  explanation: { id: string; en: string };
}

export interface QuizBankEntry {
  title: { id: string; en: string };
  questions: QuizQuestion[];
}

const NET_QUIZ_BANK: Partial<Record<QuizTopicKey, QuizBankEntry>> = {
  "tcp-udp": {
    title: { id: "Cek Pemahaman: TCP vs UDP", en: "Quick Check: TCP vs UDP" },
    questions: [
      {
        prompt: {
          id: "Protokol manakah yang menggunakan three-way handshake sebelum mengirim data?",
          en: "Which transport protocol performs a three-way handshake before sending data?",
        },
        options: {
          id: ["UDP", "TCP", "ICMP", "ARP"],
          en: ["UDP", "TCP", "ICMP", "ARP"],
        },
        correctIndex: 1,
        explanation: {
          id: "TCP (SYN → SYN-ACK → ACK) menjamin sesi andal serta urutan paket, sedangkan UDP bersifat connectionless.",
          en: "TCP establishes a reliable ordered session via SYN → SYN-ACK → ACK, whereas UDP is connectionless.",
        },
      },
      {
        prompt: {
          id: "Mengapa DNS query standar dan streaming suara VoIP sering memakai UDP?",
          en: "Why do standard DNS queries and real-time VoIP audio prefer UDP?",
        },
        options: {
          id: [
            "Overhead kecil dan latensi rendah tanpa retransmission blocker",
            "Karena UDP mengenkripsi semua paket otomatis",
            "Karena UDP menggunakan alamat MAC alih-alih port",
          ],
          en: [
            "Low header overhead and minimal latency without retransmission stalls",
            "Because UDP automatically encrypts every payload",
            "Because UDP uses MAC addresses instead of port numbers",
          ],
        },
        correctIndex: 0,
        explanation: {
          id: "UDP memiliki header 8 byte tanpa handshake atau retry berat sehingga cocok untuk lalu lintas sensitif waktu.",
          en: "UDP has an 8-byte header and zero handshake or retransmission delay, ideal for time-sensitive traffic.",
        },
      },
      {
        prompt: {
          id: "Pasangan IP Address dan Port Number (mis. 192.168.1.10:443) disebut sebagai?",
          en: "A combined IP address and transport port number (e.g., 192.168.1.10:443) is called a?",
        },
        options: {
          id: ["Broadcast frame", "Socket", "Subnet mask"],
          en: ["Broadcast frame", "Socket", "Subnet mask"],
        },
        correctIndex: 1,
        explanation: {
          id: "Socket mengidentifikasi endpoint komunikasi unik yang memadukan alamat IP dan nomor port TCP/UDP.",
          en: "A socket uniquely identifies a communication endpoint pairing an IP address with a TCP/UDP port.",
        },
      },
    ],
  },
  "switch-concept": {
    title: { id: "Cek Pemahaman: Konsep Switch", en: "Quick Check: Switch Concepts" },
    questions: [
      {
        prompt: {
          id: "Informasi apa yang dicatat switch Layer 2 untuk membangun MAC Address Table?",
          en: "Which field does a Layer 2 switch inspect to learn entries into its MAC table?",
        },
        options: {
          id: ["Source MAC Address pada frame masuk", "Destination IP Address", "TTL paket"],
          en: ["Source MAC address of incoming frames", "Destination IP address", "Packet TTL"],
        },
        correctIndex: 0,
        explanation: {
          id: "Switch mempelajari alamat MAC pengirim (Source MAC) beserta port masuknya, lalu lookup Destination MAC untuk forwarding.",
          en: "Switches learn the ingress port from the frame's Source MAC, then forward based on Destination MAC lookup.",
        },
      },
      {
        prompt: {
          id: "Tindakan switch saat menerima frame unicast dengan Destination MAC yang belum ada di MAC table adalah?",
          en: "How does a switch handle a unicast frame whose Destination MAC is missing from its MAC table?",
        },
        options: {
          id: ["Drop langsung", "Flooding ke seluruh port aktif di VLAN yang sama kecuali port asal", "Kirim kembali ke router default"],
          en: ["Drop immediately", "Flood out all active ports in the same VLAN except ingress port", "Send back to the default router"],
        },
        correctIndex: 1,
        explanation: {
          id: "Unknown unicast flooding mengirimkan salinan ke semua port lain pada VLAN yang sama untuk menemukan host tujuan.",
          en: "Unknown unicast frames are flooded out every other active port inside the same VLAN.",
        },
      },
      {
        prompt: {
          id: "Secara default, setiap port pada switch modern memisahkan domain apa?",
          en: "By default, each individual port on a modern switch forms its own?",
        },
        options: {
          id: ["Broadcast Domain terpisah", "Collision Domain terpisah", "Autonomous System"],
          en: ["Separate Broadcast Domain", "Separate Collision Domain", "Autonomous System"],
        },
        correctIndex: 1,
        explanation: {
          id: "Setiap port switch mengisolasi Collision Domain; seluruh port masih dalam satu Broadcast Domain kecuali dibagi VLAN.",
          en: "Each switch port isolates a Collision Domain, while all ports share a Broadcast Domain unless segmented by VLANs.",
        },
      },
    ],
  },
  vlans: {
    title: { id: "Cek Pemahaman: VLAN & Trunking", en: "Quick Check: VLANs & Trunking" },
    questions: [
      {
        prompt: {
          id: "Standar enkapsulasi terbuka yang menambahkan header tag 4-byte pada frame Ethernet trunk adalah?",
          en: "Which open standard inserts a 4-byte VLAN tag inside trunked Ethernet frames?",
        },
        options: {
          id: ["IEEE 802.1Q", "IEEE 802.11ax", "RFC 1918"],
          en: ["IEEE 802.1Q", "IEEE 802.11ax", "RFC 1918"],
        },
        correctIndex: 0,
        explanation: {
          id: "IEEE 802.1Q menyelipkan tag 4-byte berisi 12-bit VLAN ID sehingga banyak VLAN dapat berbagi satu jalur fisik trunk.",
          en: "IEEE 802.1Q inserts a 4-byte tag carrying a 12-bit VLAN ID so multiple VLANs traverse one trunk link.",
        },
      },
      {
        prompt: {
          id: "Bagaimana perangkat dari VLAN 10 dapat berkomunikasi dengan VLAN 20?",
          en: "What is required for hosts in VLAN 10 to communicate with hosts in VLAN 20?",
        },
        options: {
          id: ["Kabel crossover langsung", "Perangkat Layer 3 (Router-on-a-Stick atau L3 Switch SVI)", "Menonaktifkan STP"],
          en: ["A direct crossover cable", "Layer 3 routing (Router-on-a-Stick or L3 Switch SVI)", "Disabling STP"],
        },
        correctIndex: 1,
        explanation: {
          id: "VLAN mengisolasi broadcast domain pada Layer 2; komunikasi antar-VLAN wajib melewati proses routing Layer 3.",
          en: "VLANs isolate Layer 2 broadcast domains; inter-VLAN communication requires Layer 3 routing.",
        },
      },
      {
        prompt: {
          id: "Pada port access biasa menuju PC pengguna, status frame dari/ke PC bersifat?",
          en: "Frames traveling across a standard PC access port are normally?",
        },
        options: {
          id: ["Untagged", "Selalu membawa tag QinQ", "Terenkripsi GRE"],
          en: ["Untagged", "Always double-tagged QinQ", "GRE-encapsulated"],
        },
        correctIndex: 0,
        explanation: {
          id: "Access port mengirim dan menerima frame tanpa tag 802.1Q dari endpoint serta memetakannya ke satu VLAN tunggal.",
          en: "Access ports carry untagged frames to end devices and associate the port with a single VLAN.",
        },
      },
    ],
  },
  stp: {
    title: { id: "Cek Pemahaman: Spanning Tree (STP)", en: "Quick Check: Spanning Tree (STP)" },
    questions: [
      {
        prompt: {
          id: "Masalah fatal apa yang dicegah oleh Spanning Tree Protocol (STP) saat topologi switch redundan?",
          en: "Which critical Layer 2 failure does Spanning Tree Protocol prevent on redundant switch links?",
        },
        options: {
          id: ["Broadcast storm & ketidakstabilan MAC table akibat Layer 2 loop", "Konflik ASN BGP", "Fragmentasi MTU UDP"],
          en: ["Broadcast storms and MAC table thrashing from Layer 2 loops", "BGP ASN collision", "UDP MTU fragmentation"],
        },
        correctIndex: 0,
        explanation: {
          id: "Frame Ethernet tidak punya TTL; STP memblokir jalur redundan sementara agar tidak terjadi loop tak terbatas.",
          en: "Ethernet headers lack a TTL field; STP logically blocks redundant links to eliminate endless switching loops.",
        },
      },
      {
        prompt: {
          id: "Switch manakah yang dipilih sebagai Root Bridge dalam pemilihan STP?",
          en: "Which switch wins election to become the STP Root Bridge?",
        },
        options: {
          id: ["Bridge ID (Priority + MAC) terendah", "Uptime terlama", "Jumlah port terbanyak"],
          en: ["Lowest Bridge ID (Priority + MAC address)", "Longest system uptime", "Highest port count"],
        },
        correctIndex: 0,
        explanation: {
          id: "STP memilih switch dengan nilai Bridge ID terkecil sebagai pusat pohon topologi bebas-loop.",
          en: "STP elects the switch with the numerically lowest Bridge ID as the loop-free root.",
        },
      },
      {
        prompt: {
          id: "Varian STP modern (IEEE 802.1w) yang mempercepat konvergensi menjadi hitungan milidetik/detik adalah?",
          en: "Which IEEE 802.1w STP evolution converges within seconds instead of 30–50 seconds?",
        },
        options: {
          id: ["RSTP (Rapid Spanning Tree Protocol)", "RIPv1", "HSRP"],
          en: ["RSTP (Rapid Spanning Tree Protocol)", "RIPv1", "HSRP"],
        },
        correctIndex: 0,
        explanation: {
          id: "RSTP (802.1w) menyederhanakan state port menjadi Discarding/Learning/Forwarding dengan negosiasi proposal-agreement cepat.",
          en: "RSTP (802.1w) streamlines states to Discarding/Learning/Forwarding using fast proposal-agreement handshakes.",
        },
      },
    ],
  },
  routing: {
    title: { id: "Cek Pemahaman: Konsep Routing", en: "Quick Check: Routing Concepts" },
    questions: [
      {
        prompt: {
          id: "Jika terdapat dua rute cocok di tabel routing (misalnya 10.1.0.0/16 dan 10.1.2.0/24), mana yang dipilih router?",
          en: "Given two matching routes (10.1.0.0/16 and 10.1.2.0/24), which one does the router prefer?",
        },
        options: {
          id: ["10.1.2.0/24 (Longest Prefix Match)", "10.1.0.0/16 karena lebih umum", "Keduanya diacak rata"],
          en: ["10.1.2.0/24 (Longest Prefix Match)", "10.1.0.0/16 as it is broader", "Randomly load-balanced"],
        },
        correctIndex: 0,
        explanation: {
          id: "Router selalu memilih rute dengan prefix paling panjang (paling spesifik) sebelum membandingkan metrik.",
          en: "Routers always select the route with the longest (most specific) subnet prefix match first.",
        },
      },
      {
        prompt: {
          id: "Apa kegunaan nilai Administrative Distance (AD) pada router?",
          en: "What does Administrative Distance (AD) determine inside a router?",
        },
        options: {
          id: ["Tingkat kepercayaan sumber protokol routing bila ada beberapa sumber untuk prefix identik", "Lebar pita maksimum interface", "Durasi lease DHCP"],
          en: ["Trustworthiness rank when different routing protocols advertise the exact same prefix", "Maximum link bandwidth", "DHCP lease duration"],
        },
        correctIndex: 0,
        explanation: {
          id: "Semakin kecil nilai AD (mis. Static 1 < OSPF 110 < RIP 120), semakin dipercaya protokol tersebut.",
          en: "Lower AD wins (e.g., Static 1 < OSPF 110 < RIP 120) when selecting between competing routing sources.",
        },
      },
      {
        prompt: {
          id: "Field apakah pada header IPv4 yang dikurangi 1 oleh setiap router untuk mencegah routing loop permanen?",
          en: "Which IPv4 header field is decremented by each router hop to prevent infinite routing loops?",
        },
        options: {
          id: ["Time to Live (TTL)", "DSCP", "VLAN Tag"],
          en: ["Time to Live (TTL)", "DSCP", "VLAN Tag"],
        },
        correctIndex: 0,
        explanation: {
          id: "Setiap hop mengurangi TTL sebesar 1; jika TTL mencapai 0, paket dibuang dengan balasan ICMP Time Exceeded.",
          en: "Each hop decrements TTL by 1; upon reaching 0 the router drops the packet and can emit ICMP Time Exceeded.",
        },
      },
    ],
  },
  "static-routing": {
    title: { id: "Cek Pemahaman: Static Routing", en: "Quick Check: Static Routing" },
    questions: [
      {
        prompt: {
          id: "Rute 0.0.0.0/0 dikenal dengan istilah?",
          en: "A route configured for 0.0.0.0/0 is known as a?",
        },
        options: {
          id: ["Default route / Gateway of Last Resort", "Host route /32", "Floating backup loopback"],
          en: ["Default route / Gateway of Last Resort", "Host route /32", "Floating backup loopback"],
        },
        correctIndex: 0,
        explanation: {
          id: "Default route menangkap semua paket yang tujuannya tidak cocok dengan entri spesifik lain di tabel routing.",
          en: "The default route matches all destinations when no more-specific route exists in the routing table.",
        },
      },
      {
        prompt: {
          id: "Bagaimana cara membuat floating static route sebagai jalur cadangan bila rute dinamis OSPF mati?",
          en: "How do you configure a floating static route as a backup to OSPF?",
        },
        options: {
          id: ["Atur Administrative Distance statis lebih tinggi daripada AD OSPF (mis. > 110)", "Gunakan prefix /32 saja", "Set metric ke 0"],
          en: ["Set the static route's Administrative Distance higher than OSPF (e.g., > 110)", "Use only a /32 prefix", "Set metric to 0"],
        },
        correctIndex: 0,
        explanation: {
          id: "Dengan AD lebih tinggi (mis. 150 > 110), static route hanya masuk tabel routing saat OSPF hilang.",
          en: "With a higher AD (e.g., 150 > 110), the backup static route only activates when the OSPF route disappears.",
        },
      },
      {
        prompt: {
          id: "Mengapa routing statis tetap perlu dikonfigurasi dua arah (forward & return path)?",
          en: "Why must static routing always account for both forward and return paths?",
        },
        options: {
          id: ["Router tidak otomatis mempelajari jalur balik jika hanya satu sisi yang memiliki rute", "Karena kabel Ethernet hanya half-duplex", "Agar alamat MAC berubah tiap hop"],
          en: ["Routers forward each direction independently; replies fail if remote routers lack a return route", "Ethernet links are strictly half-duplex", "MAC addresses stay constant end-to-end"],
        },
        correctIndex: 0,
        explanation: {
          id: "Setiap router mengevaluasi rute secara independen; ping atau TCP gagal apabila router tujuan tidak punya rute kembali.",
          en: "Each router evaluates forwarding independently, so remote routers need an explicit route back to the source.",
        },
      },
    ],
  },
  "dynamic-routing": {
    title: { id: "Cek Pemahaman: Dynamic Routing", en: "Quick Check: Dynamic Routing" },
    questions: [
      {
        prompt: {
          id: "Protokol manakah yang tergolong Link-State Interior Gateway Protocol (IGP)?",
          en: "Which protocol is a Link-State Interior Gateway Protocol (IGP)?",
        },
        options: {
          id: ["OSPF", "RIPv2", "EGP"],
          en: ["OSPF", "RIPv2", "EGP"],
        },
        correctIndex: 0,
        explanation: {
          id: "OSPF mempertukarkan LSA dan menghitung jalur terpendek menggunakan algoritma Dijkstra (SPF), bukan sekadar hop count.",
          en: "OSPF exchanges LSAs to build a topology map and computes shortest paths via Dijkstra's SPF algorithm.",
        },
      },
      {
        prompt: {
          id: "Pada OSPF multi-area, semua area non-backbone wajib terhubung secara logis/fisik ke?",
          en: "In multi-area OSPF, every non-backbone area must connect to?",
        },
        options: {
          id: ["Area 0 (Backbone Area)", "Area 255", "Default static /24"],
          en: ["Area 0 (Backbone Area)", "Area 255", "A default static /24"],
        },
        correctIndex: 0,
        explanation: {
          id: "Arsitektur OSPF mengharuskan lalu lintas antar-area melewati Area 0 melalui Area Border Router (ABR).",
          en: "OSPF requires inter-area routing updates to transit Area 0 via Area Border Routers (ABRs).",
        },
      },
      {
        prompt: {
          id: "Metrik utama yang digunakan OSPF untuk menentukan cost sebuah antarmuka adalah?",
          en: "What default interface property does OSPF use to calculate link cost?",
        },
        options: {
          id: ["Reference Bandwidth dibagi Interface Bandwidth", "Jumlah hop router saja", "Latency ping ICMP"],
          en: ["Reference Bandwidth divided by Interface Bandwidth", "Hop count only", "ICMP ping round-trip time"],
        },
        correctIndex: 0,
        explanation: {
          id: "Link berkecepatan tinggi memiliki nilai cost OSPF lebih kecil sehingga diprioritaskan daripada jalur lambat.",
          en: "Higher-bandwidth links yield lower OSPF cost values and are preferred over slower paths.",
        },
      },
    ],
  },
};

export const QUIZ_BANK_BY_FIELD: Partial<
  Record<SubdomainKey, Partial<Record<QuizTopicKey, QuizBankEntry>>>
> & { net: Partial<Record<QuizTopicKey, QuizBankEntry>> } = {
  net: NET_QUIZ_BANK,
  sys: {
    "field-intro": {
      title: { id: "Cek Pemahaman: Sysadmin & Ansible", en: "Quick Check: Sysadmin & Ansible" },
      questions: [
        {
          prompt: {
            id: "Perintah manakah yang memeriksa status unit service Linux berbasis systemd?",
            en: "Which command inspects the live state of a systemd service unit on Linux?",
          },
          options: {
            id: ["systemctl status <service>", "ip route show", "fdisk -l"],
            en: ["systemctl status <service>", "ip route show", "fdisk -l"],
          },
          correctIndex: 0,
          explanation: {
            id: "systemctl status menampilkan apakah layanan active/running beserta cuplikan log journalctl terbaru.",
            en: "systemctl status reports active/running state along with recent journalctl log lines.",
          },
        },
        {
          prompt: {
            id: "Apa arti sifat idempotent pada playbook Ansible?",
            en: "What does idempotency mean in an Ansible playbook?",
          },
          options: {
            id: ["Dijalankan berulang kali menghasilkan state akhir yang sama aman", "Menghapus seluruh server setiap dijalankan", "Hanya berjalan di Windows"],
            en: ["Running repeatedly reaches the exact same target state safely", "Rebuilds the server from scratch every run", "Runs on Windows only"],
          },
          correctIndex: 0,
          explanation: {
            id: "Modul Ansible hanya melakukan perubahan jika state aktual berbeda dari state yang diinginkan.",
            en: "Ansible modules apply changes only when current state drifts from desired state.",
          },
        },
      ],
    },
  },
  host: {
    "field-intro": {
      title: { id: "Cek Pemahaman: Hosting & Proxmox VE", en: "Quick Check: Hosting & Proxmox VE" },
      questions: [
        {
          prompt: {
            id: "Record DNS manakah yang mengarahkan seluruh subdomain baru secara dinamis ke satu target?",
            en: "Which DNS record dynamically routes any new subdomain without creating records one by one?",
          },
          options: {
            id: ["Wildcard (*)", "MX Priority", "PTR Reverse"],
            en: ["Wildcard (*)", "MX Priority", "PTR Reverse"],
          },
          correctIndex: 0,
          explanation: {
            id: "Wildcard record (*) di Cloudflare mencocokkan subdomain mana pun secara otomatis.",
            en: "A wildcard (*) DNS record in Cloudflare matches any subdomain automatically.",
          },
        },
      ],
    },
  },
  data: {
    "field-intro": {
      title: { id: "Cek Pemahaman: Data Engineering", en: "Quick Check: Data Engineering" },
      questions: [
        {
          prompt: {
            id: "Pada pola ELT modern, di mana proses transformasi data utama dijalankan?",
            en: "In a modern ELT pattern, where does the main data transformation execute?",
          },
          options: {
            id: ["Di dalam data warehouse/engine target setelah load", "Sebelum data diekstrak dari sumber", "Di dalam kabel Ethernet"],
            en: ["Inside the target warehouse/engine after loading", "Before extraction from source", "Inside Ethernet cabling"],
          },
          correctIndex: 0,
          explanation: {
            id: "ELT memuat data mentah terlebih dahulu lalu mentransformasikannya dengan SQL/dbt di engine analitik.",
            en: "ELT loads raw data first and transforms it inside the analytics warehouse using SQL/dbt.",
          },
        },
      ],
    },
  },
  edit: {
    "field-intro": {
      title: { id: "Cek Pemahaman: Motion & Pacing", en: "Quick Check: Motion & Pacing" },
      questions: [
        {
          prompt: {
            id: "Mengapa kurva ease-in-out sering dipilih dibanding gerakan linear untuk diagram teknis?",
            en: "Why are ease-in-out curves preferred over linear motion for technical diagrams?",
          },
          options: {
            id: ["Memberi akselerasi & deselerasi alami agar mata mudah mengikuti", "Memperbesar ukuran file video", "Menghapus semua keyframe"],
            en: ["Provides natural acceleration & deceleration so eyes track smoothly", "Increases video file size", "Removes all keyframes"],
          },
          correctIndex: 0,
          explanation: {
            id: "Kurva easing meniru gerak fisik sehingga fokus penonton tetap nyaman mengikuti transisi.",
            en: "Easing mimics physical momentum so viewers track state changes effortlessly.",
          },
        },
      ],
    },
  },
  fit: {
    "field-intro": {
      title: { id: "Cek Pemahaman: Hypertrophy & Overload", en: "Quick Check: Hypertrophy & Overload" },
      questions: [
        {
          prompt: {
            id: "Apa prinsip utama di balik pertumbuhan otot jangka panjang (progressive overload)?",
            en: "What is the core driver behind long-term hypertrophy (progressive overload)?",
          },
          options: {
            id: ["Meningkatkan beban, repetisi, atau kualitas kontrol secara bertahap", "Mengganti seluruh latihan setiap hari", "Melewatkan istirahat tidur"],
            en: ["Gradually increasing load, reps, or technique control over time", "Changing every exercise daily", "Skipping sleep recovery"],
          },
          correctIndex: 0,
          explanation: {
            id: "Peningkatan stimulus mekanis yang konsisten dan terukur memicu adaptasi kekuatan dan massa otot.",
            en: "Consistent, measurable increases in mechanical tension drive strength and muscle growth.",
          },
        },
      ],
    },
  },
};

export function getQuizBank(
  site: SubdomainKey = getCurrentSubdomain()
): Partial<Record<QuizTopicKey, QuizBankEntry>> {
  return resolveFieldContent(QUIZ_BANK_BY_FIELD, site);
}

export const QUIZ_BANK: Partial<Record<QuizTopicKey, QuizBankEntry>> =
  getQuizBank();
