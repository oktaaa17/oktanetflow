import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";

export type LearningTrackId =
  | "cisco"
  | "mikrotik"
  | "juniper"
  | "ruijie"
  | "linux"
  | "vm"
  | "server"
  | "software";

export interface TrackDefinition {
  id: LearningTrackId;
  title: { id: string; en: string };
  labs: string[];
}

const NET_LEARNING_TRACKS: Record<LearningTrackId, TrackDefinition> = {
  cisco: {
    id: "cisco",
    title: { id: "Cisco Mastery", en: "Cisco Mastery" },
    labs: [
      "/ecosystem/cisco/labs/switch/lab-01-basic-switch",
      "/ecosystem/cisco/labs/vlan/lab-01-basic-vlan-trunking",
      "/ecosystem/cisco/labs/vlan/lab-02-vlan-roas",
      "/ecosystem/cisco/labs/routers/lab-01-static-routing",
      "/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic",
      "/ecosystem/cisco/labs/routers/lab-03-dynamic-routing-intermediate",
      "/ecosystem/cisco/labs/routers/lab-04-dynamic-static-routing-basic",
    ],
  },
  mikrotik: {
    id: "mikrotik",
    title: { id: "MikroTik Essentials", en: "MikroTik Essentials" },
    labs: [
      "/ecosystem/mikrotik/labs/capstone/lab-01-basic-capstone",
      "/ecosystem/mikrotik/labs/vlan/lab-01-basic-vlan-trunking",
      "/ecosystem/mikrotik/labs/routers/lab-01-static-routing",
      "/ecosystem/mikrotik/labs/routers/lab-02-dynamic-routing-basic",
    ],
  },
  juniper: {
    id: "juniper",
    title: { id: "Juniper Lab", en: "Juniper Lab" },
    labs: ["/ecosystem/juniper/labs/vlan/lab-01-basic-vlan-trunking"],
  },
  ruijie: {
    id: "ruijie",
    title: { id: "Ruijie Lab", en: "Ruijie Lab" },
    labs: ["/ecosystem/ruijie/labs/vlan/lab-01-basic-vlan-trunking"],
  },
  linux: {
    id: "linux",
    title: { id: "Linux & Shell", en: "Linux & Shell" },
    labs: [
      "/infra/linux/labs/bash/lab-01-quick-vm-create-in-proxmox",
      "/infra/linux/labs/bash/lab-02-bash-scripting-web-latency-profiler",
      "/infra/linux/labs/bash/proxmox-bash/lab-01-quick-proxmox-server-specs-scanning",
      "/infra/linux/labs/bash/proxmox-bash/lab-02-quick-proxmox-pull-backup",
      "/infra/linux/labs/bash/proxmox-bash/lab-03-quick-proxmox-restore",
      "/infra/linux/labs/bash/proxmox-bash/lab-04-quick-proxmox-backup-tui",
      "/infra/linux/labs/bash/proxmox-bash/lab-05-quick-proxmox-qpa-inspector",
      "/infra/linux/labs/ubuntu/lab-01-quick-ubuntu-2404-configuration-for-oldest-hardware",
      "/infra/linux/labs/ubuntu/lab-02-change-root-password",
      "/infra/linux/labs/ubuntu/lab-03-change-network-and-nameserver",
    ],
  },
  vm: {
    id: "vm",
    title: { id: "Virtualisasi & Cloud", en: "Virtualization & Cloud" },
    labs: [
      "/infra/vm/labs/proxmox/lab-01-mikrotik-on-proxmox",
      "/infra/vm/labs/proxmox/lab-02-ubuntu-cloud-on-proxmox",
      "/infra/vm/labs/proxmox/lab-03-almalinux-network-setup",
      "/infra/vm/labs/proxmox-automation/lab-01-proxmox-automation-backup-monitoring",
    ],
  },
  server: {
    id: "server",
    title: { id: "Manajemen Server", en: "Server Management" },
    labs: [
      "/infra/server/labs/dell-r620-r630/lab-01-quick-setup-network-and-proxmox",
      "/infra/server/labs/dell-r620-r630/lab-02-quick-setup-debian-iso",
      "/infra/server/labs/dell-r620-r630/lab-03-initialize-storage-ssd-sata",
    ],
  },
  software: {
    id: "software",
    title: { id: "Perangkat Lunak", en: "Software & Utilities" },
    labs: [
      "/infra/software/labs/conversion-partition/lab-01-quick-setup-conversion-partition",
      "/infra/software/labs/microsoft-office/lab-01-quick-setup-microsoft-office",
      "/infra/software/labs/open-vpn/lab-01-quick-setup-open-vpn",
      "/infra/software/labs/spss-amos-crack/lab-01-quick-setup-spss-amos",
    ],
  },
};

export const LEARNING_TRACKS_BY_FIELD: Partial<
  Record<SubdomainKey, Record<LearningTrackId, TrackDefinition>>
> & { net: Record<LearningTrackId, TrackDefinition> } = {
  net: NET_LEARNING_TRACKS,
};

export function getLearningTracks(
  site: SubdomainKey = getCurrentSubdomain()
): Record<LearningTrackId, TrackDefinition> {
  return resolveFieldContent(LEARNING_TRACKS_BY_FIELD, site);
}

export const LEARNING_TRACKS: Record<LearningTrackId, TrackDefinition> =
  getLearningTracks();

export function findAllLabRoutes(): string[] {
  return Object.values(getLearningTracks()).flatMap((t) => t.labs);
}
