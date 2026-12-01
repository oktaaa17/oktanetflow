export type GlossaryLevel = "beginner" | "intermediate";

export interface GlossaryEntry {
  id: string;
  term: string;
  level: GlossaryLevel;
  meaning: { id: string; en: string };
  analogy: { id: string; en: string };
  relatedPath: string;
}

export const GLOSSARY_TERMS: GlossaryEntry[] = [
  {
    id: "ip-address",
    term: "IP Address (IPv4)",
    level: "beginner",
    meaning: {
      id: "Alamat numerik unik (mis. 192.168.1.10) untuk mengidentifikasi perangkat di jaringan berbasis IP.",
      en: "A unique numerical label (e.g., 192.168.1.10) identifying each device on an IP network.",
    },
    analogy: {
      id: "Seperti alamat jalan dan nomor rumah agar paket kiriman tahu harus diantar ke mana.",
      en: "Like a street address and house number so packets know exact delivery destinations.",
    },
    relatedPath: "/tools/vlsm",
  },
  {
    id: "subnet-mask",
    term: "Subnet Mask",
    level: "beginner",
    meaning: {
      id: "Penanda biner (mis. 255.255.255.0) yang memisahkan porsi Network ID dan Host ID dalam sebuah IP.",
      en: "A 32-bit mask (e.g., 255.255.255.0) separating the Network portion from the Host portion of an IP.",
    },
    analogy: {
      id: "Seperti kode area kota vs nomor telepon pribadi agar router tahu mana tetangga lokal dan mana tujuan jauh.",
      en: "Like separating city area codes from individual phone numbers so devices know who is local.",
    },
    relatedPath: "/tools/vlsm",
  },
  {
    id: "cidr",
    term: "CIDR (/24, /26)",
    level: "beginner",
    meaning: {
      id: "Notasi ringkas jumlah bit jaringan (Classless Inter-Domain Routing), misalnya /24 berarti 24 bit network.",
      en: "Compact prefix notation showing how many leading bits belong to the network (e.g., /24 = 24 network bits).",
    },
    analogy: {
      id: "Singkatan praktis agar kita tidak perlu menulis angka 255.255.255.0 berulang kali.",
      en: "Shorthand notation so engineers don't have to repeat long 255.255.255.0 strings.",
    },
    relatedPath: "/tools/vlsm",
  },
  {
    id: "vlsm",
    term: "VLSM (Variable Length Subnet Mask)",
    level: "intermediate",
    meaning: {
      id: "Teknik membagi blok IP besar menjadi beberapa subnet berukuran berbeda sesuai kebutuhan host tiap divisi.",
      en: "Dividing one major IP block into differently sized subnets tailored to each segment's host need.",
    },
    analogy: {
      id: "Memotong kue ulang tahun sesuai porsi orang: tim besar dapat potong /25, link point-to-point cukup /30.",
      en: "Slicing a cake to exact appetites instead of wasting huge equal pieces on tiny links.",
    },
    relatedPath: "/tools/vlsm",
  },
  {
    id: "gateway",
    term: "Default Gateway",
    level: "beginner",
    meaning: {
      id: "Alamat IP antarmuka router yang menjadi pintu keluar saat perangkat mengirim data ke jaringan berbeda.",
      en: "The local router interface IP acting as the exit door when traffic leaves the local subnet.",
    },
    analogy: {
      id: "Seperti resepsionis atau gerbang utama kompleks sebelum surat keluar menuju kota lain.",
      en: "Like the front gate of a neighborhood that forwards mail heading outside your local street.",
    },
    relatedPath: "/guide/layer-3/routing",
  },
  {
    id: "mac-address",
    term: "MAC Address",
    level: "beginner",
    meaning: {
      id: "Alamat fisik heksadesimal 48-bit (Layer 2) yang tertanam pada kartu jaringan untuk komunikasi satu segmen LAN.",
      en: "A hardware 48-bit hexadecimal identifier (Layer 2) burned onto NICs for local LAN delivery.",
    },
    analogy: {
      id: "Seperti nomor KTP/NIK perangkat yang tetap melekat, dipakai switch di dalam satu jaringan lokal.",
      en: "Like a device's permanent hardware serial badge used by switches inside one local segment.",
    },
    relatedPath: "/guide/layer-2/switch-concept",
  },
  {
    id: "arp",
    term: "ARP (Address Resolution Protocol)",
    level: "beginner",
    meaning: {
      id: "Protokol pencari MAC Address tujuan ketika perangkat hanya mengetahui IP Address di subnet lokal.",
      en: "Protocol that discovers a local neighbor's MAC address when only its IPv4 address is known.",
    },
    analogy: {
      id: "Berteriak sopan di ruangan: 'Halo, siapa pemilik IP 192.168.1.1? Tolong beritahu MAC-mu!'",
      en: "Calling out in a room: 'Hey, who owns 192.168.1.1? Tell me your hardware MAC!'",
    },
    relatedPath: "/guide/layer-2/switch-concept",
  },
  {
    id: "broadcast-domain",
    term: "Broadcast Domain",
    level: "beginner",
    meaning: {
      id: "Area jaringan tempat seluruh perangkat ikut menerima frame broadcast; dipisahkan oleh Router atau VLAN.",
      en: "Group of devices receiving every broadcast frame; bounded cleanly by Routers or separate VLANs.",
    },
    analogy: {
      id: "Satu ruangan aula: saat seseorang memakai megafon, semua orang di aula tersebut mendengarnya.",
      en: "One single hall: when someone uses a megaphone, everyone inside that hall hears it.",
    },
    relatedPath: "/guide/layer-2/vlans",
  },
  {
    id: "collision-domain",
    term: "Collision Domain",
    level: "beginner",
    meaning: {
      id: "Segmen fisik tempat paket listrik berisiko bertabrakan bila dua host mengirim bersamaan (diatasi penuh oleh switch full-duplex).",
      en: "Network segment where simultaneous transmissions collide; modern full-duplex switch ports eliminate this per port.",
    },
    analogy: {
      id: "Jalan satu lajur sempit tanpa lampu lalu lintas; switch mengubahnya menjadi jalan khusus tiap port.",
      en: "A single-lane bridge without signals; switches give every port its own dedicated lane.",
    },
    relatedPath: "/guide/layer-2/switch-concept",
  },
  {
    id: "vlan",
    term: "VLAN (Virtual LAN)",
    level: "beginner",
    meaning: {
      id: "Pemisahan logis satu switch fisik menjadi beberapa jaringan terisolasi berdasarkan fungsi (mis. Staff vs Tamu).",
      en: "Logical segmentation dividing one physical switch into multiple isolated Layer 2 networks.",
    },
    analogy: {
      id: "Membagi satu lantai gedung menjadi beberapa ruang kaca kedap suara tanpa membangun gedung baru.",
      en: "Partitioning one office floor into soundproof glass rooms without buying separate buildings.",
    },
    relatedPath: "/guide/layer-2/vlans",
  },
  {
    id: "access-port",
    term: "Access Port",
    level: "beginner",
    meaning: {
      id: "Port switch yang terhubung ke perangkat akhir (PC, printer, CCTV) dan hanya membawa traffic satu VLAN tanpa tag.",
      en: "Switch port facing end devices (PCs, printers) carrying untagged frames for one single VLAN.",
    },
    analogy: {
      id: "Pintu kamar individu di hotel yang hanya masuk ke satu kamar spesifik.",
      en: "An individual hotel room door belonging strictly to one specific room.",
    },
    relatedPath: "/guide/layer-2/vlans",
  },
  {
    id: "trunk-8021q",
    term: "Trunk Port (IEEE 802.1Q)",
    level: "intermediate",
    meaning: {
      id: "Link antar-switch atau ke router yang menyisipkan tag ID VLAN pada frame agar banyak VLAN lewat satu kabel.",
      en: "Uplink between switches or routers inserting 802.1Q VLAN tags so many VLANs share one physical link.",
    },
    analogy: {
      id: "Koridor lift utama yang membawa paket berstiker lantai tujuan (VLAN 10, VLAN 20) secara bersamaan.",
      en: "A main building corridor carrying packages stamped with floor stickers together in one cable.",
    },
    relatedPath: "/guide/layer-2/vlans",
  },
  {
    id: "stp",
    term: "STP (Spanning Tree Protocol)",
    level: "intermediate",
    meaning: {
      id: "Protokol Layer 2 pencegah broadcast storm dengan memblokir jalur cadangan sementara hingga link utama putus.",
      en: "Layer 2 loop-prevention protocol that blocks redundant links while keeping backup failover ready.",
    },
    analogy: {
      id: "Palang pintu cadangan jalan melingkar yang dibuka hanya jika jembatan utama sedang rusak.",
      en: "A traffic barrier on a backup bridge kept closed unless the primary road fails.",
    },
    relatedPath: "/guide/layer-2/stp",
  },
  {
    id: "static-route",
    term: "Static Route",
    level: "beginner",
    meaning: {
      id: "Aturan routing yang ditulis manual oleh administrator menuju network tujuan lewat next-hop tertentu.",
      en: "Manually configured routing rule pointing a destination network to a fixed next-hop or exit link.",
    },
    analogy: {
      id: "Papan penunjuk arah permanen: 'Untuk menuju Kota B, belok lewat Gerbang Tol C.'",
      en: "A fixed highway signpost: 'To reach Network B, exit toward Gateway C.'",
    },
    relatedPath: "/guide/layer-3/static-routing",
  },
  {
    id: "ospf",
    term: "OSPF (Open Shortest Path First)",
    level: "intermediate",
    meaning: {
      id: "Protokol dynamic routing link-state yang otomatis memetakan topologi dan memilih jalur tercepat antar-router.",
      en: "Link-state dynamic routing protocol building a live topology map to pick shortest bandwidth paths.",
    },
    analogy: {
      id: "Aplikasi GPS bersama antar-router: jika satu jalan macet atau putus, semua router langsung menghitung jalur baru.",
      en: "Shared GPS navigation across routers that automatically reroutes whenever a link drops.",
    },
    relatedPath: "/guide/layer-3/dynamic-routing",
  },
  {
    id: "nat",
    term: "NAT / Masquerade",
    level: "beginner",
    meaning: {
      id: "Mekanisme penerjemahan alamat IP privat (LAN) menjadi IP publik router saat mengakses internet.",
      en: "Translates private internal LAN IPv4 addresses into a shared public IP for internet traffic.",
    },
    analogy: {
      id: "Kantor memakai satu nomor telepon utama keluar agar ratusan karyawan internal tetap bisa menelepon keluar.",
      en: "An office sharing one main public phone number for hundreds of internal desks.",
    },
    relatedPath: "/ecosystem/mikrotik/labs/capstone/lab-01-basic-capstone",
  },
  {
    id: "dhcp",
    term: "DHCP",
    level: "beginner",
    meaning: {
      id: "Layanan otomatis pembagi IP Address, Subnet Mask, Gateway, dan DNS ke perangkat klien saat terhubung ke jaringan.",
      en: "Service that automatically leases IP address, subnet mask, gateway, and DNS to newly connected hosts.",
    },
    analogy: {
      id: "Petugas parkir yang langsung memberi kartu nomor tempat saat mobil masuk tanpa perlu mencatat manual.",
      en: "A valet desk handing every arriving car an open parking slot automatically.",
    },
    relatedPath: "/ecosystem/mikrotik/labs/capstone/lab-01-basic-capstone",
  },
  {
    id: "ssh",
    term: "SSH (Secure Shell)",
    level: "beginner",
    meaning: {
      id: "Protokol terminal jarak jauh terenkripsi (port TCP 22) untuk mengelola server Linux maupun perangkat jaringan.",
      en: "Encrypted remote shell protocol (TCP port 22) for administering servers and network equipment safely.",
    },
    analogy: {
      id: "Mengetik langsung di ruang server dari jarak jauh lewat terowongan komunikasi terkunci rapat.",
      en: "Typing at a server keyboard remotely through an encrypted, locked tunnel.",
    },
    relatedPath: "/tools/sshm",
  },
];
