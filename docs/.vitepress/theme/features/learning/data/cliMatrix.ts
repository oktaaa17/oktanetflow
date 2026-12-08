import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";

export type CliVendorId = "cisco" | "mikrotik" | "juniper" | "ruijie" | "linux";

export interface GenericCliVendorMeta {
  id: string;
  label: string;
}

export interface GenericCliTaskEntry {
  id: string;
  category: string;
  title: { id: string; en: string };
  summary: { id: string; en: string };
  commands: Record<string, string>;
}

export interface CliFieldPack {
  showNetworkParams: boolean;
  vendors: GenericCliVendorMeta[];
  categories: { id: string; label: { id: string; en: string } }[];
  tasks: GenericCliTaskEntry[];
}

export interface CliVendorMeta {
  id: CliVendorId;
  label: string;
}

export interface CliParams {
  vlanId: string;
  vlanName: string;
  ipAddress: string;
  prefix: string;
  gateway: string;
  ospfArea: string;
}

export interface CliTaskEntry {
  id: string;
  category: "vlan" | "routing" | "ops";
  title: { id: string; en: string };
  summary: { id: string; en: string };
  commands: Record<CliVendorId, string>;
}

export const CLI_VENDORS: CliVendorMeta[] = [
  { id: "cisco", label: "Cisco IOS" },
  { id: "mikrotik", label: "MikroTik RouterOS" },
  { id: "juniper", label: "Juniper Junos" },
  { id: "ruijie", label: "Ruijie RGOS" },
  { id: "linux", label: "Linux (iproute2)" },
];

export const DEFAULT_CLI_PARAMS: CliParams = {
  vlanId: "10",
  vlanName: "LAN-STAFF",
  ipAddress: "192.168.10.1",
  prefix: "24",
  gateway: "192.168.10.254",
  ospfArea: "0",
};

function prefixToMask(prefixRaw: string): string {
  const num = Number(prefixRaw);
  const p = Number.isInteger(num) && num >= 0 && num <= 32 ? num : 24;
  const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  return [
    (mask >>> 24) & 255,
    (mask >>> 16) & 255,
    (mask >>> 8) & 255,
    mask & 255,
  ].join(".");
}

function prefixToWildcard(prefixRaw: string): string {
  const num = Number(prefixRaw);
  const p = Number.isInteger(num) && num >= 0 && num <= 32 ? num : 24;
  const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  const wc = (~mask) >>> 0;
  return [
    (wc >>> 24) & 255,
    (wc >>> 16) & 255,
    (wc >>> 8) & 255,
    wc & 255,
  ].join(".");
}

export function renderCliCommand(template: string, params: CliParams): string {
  const safe: CliParams = {
    vlanId: params.vlanId.trim() || DEFAULT_CLI_PARAMS.vlanId,
    vlanName: params.vlanName.trim() || DEFAULT_CLI_PARAMS.vlanName,
    ipAddress: params.ipAddress.trim() || DEFAULT_CLI_PARAMS.ipAddress,
    prefix: params.prefix.trim() || DEFAULT_CLI_PARAMS.prefix,
    gateway: params.gateway.trim() || DEFAULT_CLI_PARAMS.gateway,
    ospfArea: params.ospfArea.trim() || DEFAULT_CLI_PARAMS.ospfArea,
  };
  const mask = prefixToMask(safe.prefix);
  const wildcard = prefixToWildcard(safe.prefix);

  return template
    .replace(/\{vlanId\}/g, safe.vlanId)
    .replace(/\{vlanName\}/g, safe.vlanName)
    .replace(/\{ipAddress\}/g, safe.ipAddress)
    .replace(/\{prefix\}/g, safe.prefix)
    .replace(/\{mask\}/g, mask)
    .replace(/\{wildcard\}/g, wildcard)
    .replace(/\{gateway\}/g, safe.gateway)
    .replace(/\{ospfArea\}/g, safe.ospfArea);
}

export const CLI_MATRIX_TASKS: CliTaskEntry[] = [
  {
    id: "create-vlan",
    category: "vlan",
    title: {
      id: "Membuat VLAN & Memberikan Access Port",
      en: "Create VLAN & Assign Access Port",
    },
    summary: {
      id: "Mendefinisikan ID VLAN baru lalu menetapkan antarmuka edge ke mode access.",
      en: "Define a new VLAN ID and bind an edge switch interface to access mode.",
    },
    commands: {
      cisco: `configure terminal
vlan {vlanId}
 name {vlanName}
interface FastEthernet0/1
 switchport mode access
 switchport access vlan {vlanId}
end`,
      mikrotik: `/interface bridge add name=bridge1 vlan-filtering=yes
/interface bridge port add bridge=bridge1 interface=ether2 pvid={vlanId}
/interface bridge vlan add bridge=bridge1 tagged=bridge1 untagged=ether2 vlan-ids={vlanId}`,
      juniper: `set vlans {vlanName} vlan-id {vlanId}
set interfaces ge-0/0/1 unit 0 family ethernet-switching interface-mode access
set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members {vlanName}
commit`,
      ruijie: `configure terminal
vlan {vlanId}
 name {vlanName}
interface GigabitEthernet 0/1
 switchport mode access
 switchport access vlan {vlanId}`,
      linux: `sudo ip link add link eth0 name eth0.{vlanId} type vlan id {vlanId}
sudo ip link set dev eth0.{vlanId} up`,
    },
  },
  {
    id: "trunk-8021q",
    category: "vlan",
    title: {
      id: "Konfigurasi Trunk Port IEEE 802.1Q",
      en: "Configure IEEE 802.1Q Trunk Port",
    },
    summary: {
      id: "Membawa traffic tagged beberapa VLAN melintasi uplink antar-switch atau router.",
      en: "Carry tagged traffic for specific VLANs across switch-to-switch or router uplinks.",
    },
    commands: {
      cisco: `interface GigabitEthernet0/1
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk allowed vlan add {vlanId}`,
      mikrotik: `/interface bridge port add bridge=bridge1 interface=ether1
/interface bridge vlan add bridge=bridge1 tagged=bridge1,ether1 vlan-ids={vlanId}`,
      juniper: `set interfaces ge-0/0/0 unit 0 family ethernet-switching interface-mode trunk
set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members {vlanName}
commit`,
      ruijie: `interface GigabitEthernet 0/24
 switchport mode trunk
 switchport trunk allowed vlan add {vlanId}`,
      linux: `# Netplan trunk sub-interface example
sudo ip link add link eth0 name eth0.{vlanId} type vlan id {vlanId}
sudo ip link set eth0 up && sudo ip link set eth0.{vlanId} up`,
    },
  },
  {
    id: "interface-ip",
    category: "routing",
    title: {
      id: "Memberikan Alamat IPv4 pada Antarmuka / SVI",
      en: "Assign IPv4 Address to Interface / SVI",
    },
    summary: {
      id: "Menetapkan alamat IP gateway untuk antarmuka router atau VLAN virtual.",
      en: "Assign an IPv4 gateway address onto a router interface or VLAN interface.",
    },
    commands: {
      cisco: `interface Vlan{vlanId}
 ip address {ipAddress} {mask}
 no shutdown`,
      mikrotik: `/interface vlan add interface=bridge1 name=vlan{vlanId} vlan-id={vlanId}
/ip address add address={ipAddress}/{prefix} interface=vlan{vlanId}`,
      juniper: `set vlans {vlanName} l3-interface irb.{vlanId}
set interfaces irb unit {vlanId} family inet address {ipAddress}/{prefix}
commit`,
      ruijie: `interface VLAN {vlanId}
 ip address {ipAddress} {mask}
 no shutdown`,
      linux: `sudo ip addr add {ipAddress}/{prefix} dev eth0.{vlanId}
sudo ip link set dev eth0.{vlanId} up`,
    },
  },
  {
    id: "static-default-route",
    category: "routing",
    title: {
      id: "Menambahkan Default Static Route (0.0.0.0/0)",
      en: "Configure Default Static Route (0.0.0.0/0)",
    },
    summary: {
      id: "Mengarahkan trafik keluar menuju gateway ISP atau router upstream.",
      en: "Direct outbound traffic toward an upstream router or ISP next-hop gateway.",
    },
    commands: {
      cisco: `ip route 0.0.0.0 0.0.0.0 {gateway}`,
      mikrotik: `/ip route add dst-address=0.0.0.0/0 gateway={gateway}`,
      juniper: `set routing-options static route 0.0.0.0/0 next-hop {gateway}
commit`,
      ruijie: `ip route 0.0.0.0 0.0.0.0 {gateway}`,
      linux: `sudo ip route replace default via {gateway}`,
    },
  },
  {
    id: "ospf-single-area",
    category: "routing",
    title: {
      id: "Mengaktifkan Dynamic Routing OSPF",
      en: "Enable OSPF Dynamic Routing",
    },
    summary: {
      id: "Mengiklankan segmen IP secara dinamis ke neighbor OSPF di area target.",
      en: "Advertise subnet prefixes dynamically to OSPF neighbors inside the target area.",
    },
    commands: {
      cisco: `router ospf 1
 network {ipAddress} {wildcard} area {ospfArea}`,
      mikrotik: `/routing ospf instance add name=ospf1 version=2
/routing ospf area add name=backbone area-id=0.0.0.{ospfArea} instance=ospf1
/routing ospf interface-template add area=backbone networks={ipAddress}/{prefix}`,
      juniper: `set protocols ospf area 0.0.0.{ospfArea} interface irb.{vlanId}
commit`,
      ruijie: `router ospf 1
 network {ipAddress} {wildcard} area {ospfArea}`,
      linux: `# FRRouting (vtysh)
configure terminal
router ospf
 network {ipAddress}/{prefix} area {ospfArea}`,
    },
  },
  {
    id: "verify-status",
    category: "ops",
    title: {
      id: "Verifikasi VLAN, Routing Table & Antarmuka",
      en: "Verify VLANs, Routing Table & Interfaces",
    },
    summary: {
      id: "Perintah verifikasi cepat untuk memeriksa status link dan tabel rute aktif.",
      en: "Quick troubleshooting commands to verify active interfaces, VLANs, and routing tables.",
    },
    commands: {
      cisco: `show ip interface brief
show vlan brief
show ip route`,
      mikrotik: `/interface print
/ip address print
/ip route print`,
      juniper: `show interfaces terse
show vlans
show route`,
      ruijie: `show interface status
show vlan
show ip route`,
      linux: `ip -br addr
bridge vlan show
ip route`,
    },
  },
];

export const CLI_FIELD_PACKS: Partial<Record<SubdomainKey, CliFieldPack>> & {
  net: CliFieldPack;
} = {
  net: {
    showNetworkParams: true,
    vendors: CLI_VENDORS,
    categories: [
      { id: "all", label: { id: "Semua", en: "All" } },
      { id: "vlan", label: { id: "VLAN / L2", en: "VLAN / L2" } },
      { id: "routing", label: { id: "Routing / L3", en: "Routing / L3" } },
      { id: "ops", label: { id: "Verifikasi", en: "Verify" } },
    ],
    tasks: CLI_MATRIX_TASKS,
  },
  sys: {
    showNetworkParams: false,
    vendors: [
      { id: "debian", label: "Debian / Ubuntu" },
      { id: "rhel", label: "RHEL / AlmaLinux" },
      { id: "ansible", label: "Ansible CLI" },
    ],
    categories: [
      { id: "all", label: { id: "Semua", en: "All" } },
      { id: "service", label: { id: "Systemd", en: "Systemd" } },
      { id: "ops", label: { id: "Otomasi & Audit", en: "Automation & Audit" } },
    ],
    tasks: [
      {
        id: "sys-service-check",
        category: "service",
        title: {
          id: "Cek Status Service & Log Terakhir",
          en: "Check Service Status & Recent Logs",
        },
        summary: {
          id: "Memastikan daemon aktif serta membaca log kesalahan systemd terbaru.",
          en: "Verify daemon health and inspect recent systemd journal errors.",
        },
        commands: {
          debian: `sudo systemctl status ssh --no-pager\nsudo journalctl -u ssh -n 30 --no-pager`,
          rhel: `sudo systemctl status sshd --no-pager\nsudo journalctl -u sshd -n 30 --no-pager`,
          ansible: `ansible all -m ansible.builtin.systemd -a "name=sshd state=started enabled=yes"`,
        },
      },
      {
        id: "sys-pkg-update",
        category: "ops",
        title: {
          id: "Pembaruan Paket & Dry-Run Playbook",
          en: "Package Updates & Playbook Dry-Run",
        },
        summary: {
          id: "Memperbarui indeks paket aman dan mengecek perubahan playbook sebelum apply.",
          en: "Refresh package metadata safely and dry-run Ansible changes before applying.",
        },
        commands: {
          debian: `sudo apt update && sudo apt list --upgradable`,
          rhel: `sudo dnf check-update`,
          ansible: `ansible-playbook playbooks/site.yml --check --diff`,
        },
      },
    ],
  },
  host: {
    showNetworkParams: false,
    vendors: [
      { id: "proxmox", label: "Proxmox VE" },
      { id: "storage", label: "ZFS / RAID" },
      { id: "dns", label: "DNS & Edge" },
    ],
    categories: [
      { id: "all", label: { id: "Semua", en: "All" } },
      { id: "compute", label: { id: "Compute", en: "Compute" } },
      { id: "ops", label: { id: "Storage & DNS", en: "Storage & DNS" } },
    ],
    tasks: [
      {
        id: "host-node-health",
        category: "compute",
        title: {
          id: "Inspeksi VM, Container & Kesehatan Pool",
          en: "Inspect VMs, Containers & Pool Health",
        },
        summary: {
          id: "Perintah cepat memverifikasi daftar VM/LXC, status quorum, dan disk pool.",
          en: "Quick health checks for VMs/LXCs, cluster quorum, and storage pools.",
        },
        commands: {
          proxmox: `qm list\npct list\npvecm status`,
          storage: `zpool status -x\nlsblk -o NAME,SIZE,FSTYPE,MOUNTPOINT`,
          dns: `dig +short oktaflow.web.id\ndig +short net.oktaflow.web.id`,
        },
      },
    ],
  },
  data: {
    showNetworkParams: false,
    vendors: [
      { id: "sql", label: "DuckDB / SQL" },
      { id: "dbt", label: "dbt Core" },
      { id: "polars", label: "Polars Python" },
    ],
    categories: [
      { id: "all", label: { id: "Semua", en: "All" } },
      { id: "ops", label: { id: "Pipeline", en: "Pipeline" } },
    ],
    tasks: [
      {
        id: "data-quick-transform",
        category: "ops",
        title: {
          id: "Validasi Model & Ringkasan Pipeline",
          en: "Model Validation & Pipeline Summary",
        },
        summary: {
          id: "Menjalankan transformasi ringan dan pemeriksaan skema data.",
          en: "Run lightweight analytical transformations and schema checks.",
        },
        commands: {
          sql: `SELECT table_name, estimated_size FROM duckdb_tables();`,
          dbt: `dbt run --select +mart_summary && dbt test`,
          polars: `python -c "import polars as pl; print(pl.scan_parquet('data/*.parquet').describe())"`,
        },
      },
    ],
  },
};

export function getCliFieldPack(
  site: SubdomainKey = getCurrentSubdomain()
): CliFieldPack {
  return resolveFieldContent(CLI_FIELD_PACKS, site);
}
