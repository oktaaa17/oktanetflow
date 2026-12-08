import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";
import type { VideoEntry, VideoTrackKey } from "../types";

const NET_VIDEO_CATALOG: Record<VideoTrackKey, VideoEntry[]> = {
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

export const VIDEO_CATALOG_BY_FIELD: Partial<
  Record<SubdomainKey, Partial<Record<VideoTrackKey, VideoEntry[]>>>
> & { net: Record<VideoTrackKey, VideoEntry[]> } = {
  net: NET_VIDEO_CATALOG,
  root: {
    "guide-intro": [
      {
        id: "root-hub-overview",
        externalUrl: "https://www.youtube.com/results?search_query=homelab+proxmox+networking+ansible+overview",
        level: { id: "Portal", en: "Portal" },
        durationLabel: "Hubs",
        title: {
          id: "Ekosistem Oktaflow: Networking, Sysadmin & Hosting",
          en: "Oktaflow Ecosystem: Networking, Sysadmin & Hosting",
        },
        summary: {
          id: "Jelajahi setiap bidang dokumentasi terpisah dengan antarmuka belajar terpadu.",
          en: "Explore each dedicated technical hub sharing one unified learning workspace.",
        },
      },
    ],
  },
  sys: {
    "guide-intro": [
      {
        id: "sys-linux-ansible",
        externalUrl: "https://www.youtube.com/results?search_query=linux+systemd+ansible+automation+tutorial",
        level: { id: "Sysadmin", en: "Sysadmin" },
        durationLabel: "Playlist",
        title: {
          id: "Administrasi Linux, Systemd & Ansible Playbooks",
          en: "Linux Administration, Systemd & Ansible Playbooks",
        },
        summary: {
          id: "Referensi konsep manajemen proses Linux, SSH hardening, dan otomasi YAML idempoten.",
          en: "Core concepts for Linux service management, SSH hardening, and idempotent YAML automation.",
        },
      },
    ],
  },
  host: {
    "guide-intro": [
      {
        id: "host-proxmox-zfs",
        externalUrl: "https://www.youtube.com/results?search_query=proxmox+ve+zfs+raid+dns+hosting+tutorial",
        level: { id: "Server Ops", en: "Server Ops" },
        durationLabel: "Playlist",
        title: {
          id: "Proxmox VE, Storage ZFS/RAID & DNS Ops",
          en: "Proxmox VE, ZFS/RAID Storage & DNS Ops",
        },
        summary: {
          id: "Panduan visual virtualisasi hypervisor, redundancy disk, dan manajemen DNS produksi.",
          en: "Visual guide to hypervisor virtualization, storage redundancy, and production DNS management.",
        },
      },
    ],
  },
  data: {
    "guide-intro": [
      {
        id: "data-etl-dbt",
        externalUrl: "https://www.youtube.com/results?search_query=data+engineering+etl+star+schema+dbt+polars",
        level: { id: "Data", en: "Data" },
        durationLabel: "Backlog",
        title: {
          id: "ETL/ELT Pipeline, Star Schema & Polars/dbt",
          en: "ETL/ELT Pipelines, Star Schema & Polars/dbt",
        },
        summary: {
          id: "Materi referensi jalur data engineering selama fase parked.",
          en: "Reference playlist for the data engineering track while parked.",
        },
      },
    ],
  },
  edit: {
    "guide-intro": [
      {
        id: "edit-motion-curves",
        externalUrl: "https://www.youtube.com/results?search_query=motion+graphics+keyframe+easing+pacing+tutorial",
        level: { id: "Motion Lab", en: "Motion Lab" },
        durationLabel: "Sandbox",
        title: {
          id: "Keyframe Easing, Pacing & Animasi Diagram Teknis",
          en: "Keyframe Easing, Pacing & Technical Diagram Animation",
        },
        summary: {
          id: "Eksperimen animasi diagram jaringan dan teknik pacing visual.",
          en: "Experiments in technical diagram animation and visual pacing.",
        },
      },
    ],
  },
  fit: {
    "guide-intro": [
      {
        id: "fit-hypertrophy",
        externalUrl: "https://www.youtube.com/results?search_query=science+based+hypertrophy+progressive+overload",
        level: { id: "Hypertrophy", en: "Hypertrophy" },
        durationLabel: "Panduan",
        title: {
          id: "Prinsip Progressive Overload & Teknik Dasar Gym",
          en: "Progressive Overload Principles & Core Lifting Mechanics",
        },
        summary: {
          id: "Ringkasan konsep mekanisme hipertrofi, volume mingguan, dan pemulihan.",
          en: "Summary of hypertrophy mechanics, weekly set volume, and recovery.",
        },
      },
    ],
  },
};

export function getVideoCatalog(
  site: SubdomainKey = getCurrentSubdomain()
): Record<VideoTrackKey, VideoEntry[]> {
  const override = VIDEO_CATALOG_BY_FIELD[site];
  if (!override || site === "net") {
    return NET_VIDEO_CATALOG;
  }
  return {
    ...NET_VIDEO_CATALOG,
    ...override,
  };
}

export const VIDEO_CATALOG: Record<VideoTrackKey, VideoEntry[]> =
  getVideoCatalog();
