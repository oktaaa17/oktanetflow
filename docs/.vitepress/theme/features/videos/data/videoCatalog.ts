import type { VideoEntry, VideoTrackKey } from "../types";

export const VIDEO_CATALOG: Record<VideoTrackKey, VideoEntry[]> = {
  "guide-intro": [
    {
      id: "guide-network-basics",
      externalUrl: "https://www.youtube.com/results?search_query=OSI+layer+TCP+UDP+VLAN+networking+tutorial",
      level: { id: "Dasar", en: "Fundamentals" },
      durationLabel: "15–20m",
      title: {
        id: "Pengantar Layer 2, Layer 3 & Aliran Paket",
        en: "Intro to Layer 2, Layer 3 & Packet Flow",
      },
      summary: {
        id: "Pahami bagaimana switch meneruskan frame VLAN dan router menentukan jalur paket IP sebelum masuk ke praktikum.",
        en: "Understand how switches forward VLAN frames and routers make IP forwarding decisions before starting labs.",
      },
    },
    {
      id: "guide-subnetting-vlsm",
      externalUrl: "https://www.youtube.com/results?search_query=VLSM+subnetting+explained+step+by+step",
      level: { id: "Menengah", en: "Intermediate" },
      durationLabel: "12–18m",
      title: {
        id: "Konsep VLSM & Perencanaan Subnetting",
        en: "VLSM Concepts & Subnetting Strategy",
      },
      summary: {
        id: "Pelajari strategi alokasi blok subnet terbesar lebih dulu dan verifikasi hasilnya di Kalkulator VLSM Oktanetflow.",
        en: "Learn largest-first subnet allocation and verify every CIDR boundary inside Oktanetflow's VLSM Calculator.",
      },
    },
  ],
  "ecosystem-overview": [
    {
      id: "eco-packet-tracer",
      externalUrl: "https://www.youtube.com/@CiscoNetAcad",
      level: { id: "Cisco", en: "Cisco" },
      durationLabel: "Playlist",
      title: {
        id: "Lab Switching, VLAN & OSPF Cisco IOS",
        en: "Cisco IOS Switching, VLAN & OSPF Labs",
      },
      summary: {
        id: "Video panduan simulasi Cisco Packet Tracer untuk lab trunking IEEE 802.1Q, ROAS, dan dynamic routing.",
        en: "Cisco Packet Tracer walkthroughs covering 802.1Q trunking, Router-on-a-Stick, and dynamic routing.",
      },
    },
    {
      id: "eco-mikrotik",
      externalUrl: "https://www.youtube.com/@mikrotik",
      level: { id: "MikroTik", en: "MikroTik" },
      durationLabel: "Playlist",
      title: {
        id: "RouterOS Bridge VLAN, Routing & Capstone",
        en: "MikroTik RouterOS VLAN, Routing & Capstone",
      },
      summary: {
        id: "Referensi resmi MikroTik untuk konfigurasi bridge VLAN filtering, DHCP, NAT, hingga integrasi OSPF.",
        en: "Official MikroTik reference guides for bridge VLAN filtering, DHCP, NAT, and OSPF integration.",
      },
    },
  ],
  "cisco-mastery": [
    {
      id: "cisco-switching-vlan",
      externalUrl: "https://www.youtube.com/results?search_query=cisco+packet+tracer+vlan+trunking+router+on+a+stick",
      level: { id: "Switch & VLAN", en: "Switch & VLAN" },
      durationLabel: "Modul 1–2",
      title: {
        id: "Cisco Switch, VLAN Trunking & ROAS",
        en: "Cisco Switch, VLAN Trunking & ROAS",
      },
      summary: {
        id: "Panduan visual port access, trunk dot1Q, dan sub-interface Router-on-a-Stick sesuai berkas .pkt.",
        en: "Visual guide to access ports, dot1Q trunks, and Router-on-a-Stick sub-interfaces matching the .pkt labs.",
      },
    },
    {
      id: "cisco-routing-ospf",
      externalUrl: "https://www.youtube.com/results?search_query=cisco+ios+static+routing+ospf+packet+tracer",
      level: { id: "Router IOS", en: "IOS Routing" },
      durationLabel: "Modul 3–4",
      title: {
        id: "Static Routing & OSPF Single/Multi-Area",
        en: "Static Routing & Single/Multi-Area OSPF",
      },
      summary: {
        id: "Langkah demi langkah membangun tabel routing statis, redistribusi, dan verifikasi adjacency OSPF.",
        en: "Step-by-step static route configuration, redistribution, and OSPF adjacency verification.",
      },
    },
  ],
  "mikrotik-essentials": [
    {
      id: "mikrotik-official-channel",
      externalUrl: "https://www.youtube.com/@mikrotik",
      level: { id: "RouterOS", en: "RouterOS" },
      durationLabel: "Kanal Resmi",
      title: {
        id: "MikroTik RouterOS VLAN & Dynamic Routing",
        en: "MikroTik RouterOS VLAN & Dynamic Routing",
      },
      summary: {
        id: "Pelajari alur konfigurasi RouterOS mulai dari VLAN trunking hingga skenario Capstone lengkap.",
        en: "Follow RouterOS configuration workflows from VLAN trunking to full multi-service Capstone setups.",
      },
    },
  ],
  "juniper-lab": [
    {
      id: "juniper-junos-intro",
      externalUrl: "https://www.youtube.com/@JuniperNetworks",
      level: { id: "Junos OS", en: "Junos OS" },
      durationLabel: "Kanal Resmi",
      title: {
        id: "Dasar Junos OS & Konfigurasi VLAN",
        en: "Junos OS Fundamentals & VLAN Setup",
      },
      summary: {
        id: "Kenali hierarki candidate configuration, commit/rollback, dan irb interface pada switch/router Juniper.",
        en: "Learn Junos candidate config hierarchy, commit/rollback safety, and IRB VLAN switching.",
      },
    },
  ],
  "ruijie-lab": [
    {
      id: "ruijie-rgos-vlan",
      externalUrl: "https://www.youtube.com/@RuijieNetworks",
      level: { id: "RGOS", en: "RGOS" },
      durationLabel: "Kanal Resmi",
      title: {
        id: "Konfigurasi Switch & VLAN Ruijie RGOS",
        en: "Ruijie RGOS Switch & VLAN Configuration",
      },
      summary: {
        id: "Panduan praktis manajemen port trunk, switchport mode, dan SVI VLAN pada ekosistem Ruijie.",
        en: "Hands-on walkthrough of trunk ports, switchport modes, and VLAN SVIs on Ruijie switches.",
      },
    },
  ],
  "infra-overview": [
    {
      id: "infra-proxmox-linux",
      externalUrl: "https://www.youtube.com/@ProxmoxVE",
      level: { id: "Infrastruktur", en: "Infrastructure" },
      durationLabel: "Seri Lab",
      title: {
        id: "Otomasi Linux, Server Bare-Metal & Proxmox VE",
        en: "Linux Automation, Bare-Metal & Proxmox VE",
      },
      summary: {
        id: "Ringkasan video instalasi hypervisor Proxmox VE, skrip Bash, serta deploy cloud image MikroTik & Ubuntu.",
        en: "Video overview covering Proxmox VE installation, Bash scripting, and deploying MikroTik/Ubuntu VMs.",
      },
    },
  ],
  "linux-shell": [
    {
      id: "linux-bash-proxmox",
      externalUrl: "https://www.youtube.com/results?search_query=linux+bash+scripting+proxmox+ssh+administration",
      level: { id: "Linux & Bash", en: "Linux & Bash" },
      durationLabel: "Praktikum",
      title: {
        id: "Skrip Bash Otomasi & Administrasi Ubuntu SSH",
        en: "Bash Automation Scripts & Ubuntu SSH Admin",
      },
      summary: {
        id: "Penjelasan praktik skrip CLI/TUI Proxmox, profiling latensi web, dan manajemen user SSH.",
        en: "Practical walk-through of Proxmox CLI/TUI scripts, latency profiling, and SSH administration.",
      },
    },
  ],
  "vm-proxmox": [
    {
      id: "vm-proxmox-chr",
      externalUrl: "https://www.youtube.com/@ProxmoxVE",
      level: { id: "Proxmox VE", en: "Proxmox VE" },
      durationLabel: "Kanal Resmi",
      title: {
        id: "Deploy MikroTik CHR, Ubuntu Cloud & Auto Backup",
        en: "Deploy MikroTik CHR, Ubuntu Cloud & Auto Backup",
      },
      summary: {
        id: "Tonton alur pembuatan VM Cloud-Init, import disk CHR, dan penjadwalan monitoring Proxmox.",
        en: "Watch Cloud-Init VM provisioning, CHR disk image importing, and automated Proxmox monitoring.",
      },
    },
  ],
  "server-dell": [
    {
      id: "server-dell-idrac",
      externalUrl: "https://www.youtube.com/results?search_query=Dell+PowerEdge+R620+R630+iDRAC+Proxmox+setup",
      level: { id: "Bare-Metal", en: "Bare-Metal" },
      durationLabel: "Praktikum",
      title: {
        id: "Provisioning Server Dell PowerEdge R620/R630",
        en: "Dell PowerEdge R620/R630 Provisioning",
      },
      summary: {
        id: "Konfigurasi awal iDRAC, inisialisasi RAID/HBA SSD-SATA, pemasangan ISO Debian & jaringan Proxmox.",
        en: "Initial iDRAC setup, SSD/SATA storage initialization, Debian ISO deployment, and Proxmox networking.",
      },
    },
  ],
  hardware: [
    {
      id: "hardware-nics-cabling",
      externalUrl: "https://www.youtube.com/results?search_query=server+NIC+PCIe+SFP+cabling+networking+hardware",
      level: { id: "Perangkat Keras", en: "Hardware" },
      durationLabel: "Panduan",
      title: {
        id: "Pengenalan NIC, Transceiver & Perangkat Server",
        en: "Server NICs, Transceivers & Hardware Basics",
      },
      summary: {
        id: "Referensi spesifikasi fisik kartu jaringan, kabel patch fiber/UTP, serta perawatan rak server.",
        en: "Hardware guide covering network interface cards, fiber/UTP cabling, and rack server maintenance.",
      },
    },
  ],
  software: [
    {
      id: "software-vpn-disk",
      externalUrl: "https://www.youtube.com/results?search_query=OpenVPN+client+GPT+MBR+disk+conversion+guide",
      level: { id: "Utilitas", en: "Utilities" },
      durationLabel: "Panduan",
      title: {
        id: "Setup OpenVPN & Utilitas Partisi Disk Lab",
        en: "OpenVPN Client Setup & Disk Partitioning",
      },
      summary: {
        id: "Langkah instalasi klien VPN aman serta konversi struktur partisi MBR ke GPT tanpa kehilangan data.",
        en: "Step-by-step OpenVPN client setup and safe MBR-to-GPT disk partition conversion.",
      },
    },
  ],
};
