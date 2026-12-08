export type SubdomainKey =
  | "root"
  | "net"
  | "sys"
  | "host"
  | "data"
  | "edit"
  | "fit";

export type SubdomainZone = "portal" | "engineering" | "creative";
export type SubdomainStatus = "active" | "sandbox" | "parked";

export interface SubdomainMeta {
  key: SubdomainKey;
  label: string;
  subdomain: string;
  port: number;
  zone: SubdomainZone;
  status: SubdomainStatus;
  siteDir: string;
  title: { id: string; en: string };
  description: { id: string; en: string };
  wipNote: { id: string; en: string };
}

export const DEFAULT_FALLBACK_SITE: SubdomainKey = "net";
export const LEGACY_HOSTS = ["oktanetflow.vercel.app"] as const;

export const BASE_DOMAIN =
  (typeof process !== "undefined" && process.env?.VITE_BASE_DOMAIN) ||
  "oktaflow.web.id";

export const SUBDOMAINS: Record<SubdomainKey, SubdomainMeta> = {
  root: {
    key: "root",
    label: "oktaflow.web.id",
    subdomain: "",
    port: 5170,
    zone: "portal",
    status: "active",
    siteDir: "sites/root",
    title: {
      id: "Oktaflow — Portal Ekosistem",
      en: "Oktaflow — Ecosystem Portal",
    },
    description: {
      id: "Portal utama, ringkasan keahlian, dan navigasi seluruh hub teknik & kreatif.",
      en: "Main portal, skill overview, and navigation across engineering & creative hubs.",
    },
    wipNote: {
      id: "Portal pusat ekosistem Oktaflow v2.0.0.",
      en: "Central hub portal for Oktaflow Ecosystem v2.0.0.",
    },
  },
  net: {
    key: "net",
    label: "net.oktaflow",
    subdomain: "net",
    port: 5171,
    zone: "engineering",
    status: "active",
    siteDir: "docs",
    title: {
      id: "Oktanetflow — Jaringan & Infrastruktur",
      en: "Oktanetflow — Networking & Infrastructure",
    },
    description: {
      id: "Jaringan komputer, VLAN, OSPF/BGP, lab Cisco/MikroTik/Juniper/Ruijie, & alat VLSM.",
      en: "Networking fundamentals, VLAN, OSPF/BGP, Cisco/MikroTik/Juniper/Ruijie labs & VLSM tools.",
    },
    wipNote: {
      id: "Dokumentasi lengkap Oktanetflow (sumber utama & fallback v2).",
      en: "Complete Oktanetflow documentation (primary reference & v2 fallback).",
    },
  },
  sys: {
    key: "sys",
    label: "sys.oktaflow",
    subdomain: "sys",
    port: 5172,
    zone: "engineering",
    status: "active",
    siteDir: "sites/sys",
    title: {
      id: "Oktaflow Sys — Sysadmin & Otomasi",
      en: "Oktaflow Sys — Sysadmin & Automation",
    },
    description: {
      id: "Administrasi Linux (RHEL/Ubuntu/Debian), playbook Ansible, Bash scripting, & hardening server.",
      en: "Linux administration (RHEL/Ubuntu/Debian), Ansible playbooks, Bash scripting & server hardening.",
    },
    wipNote: {
      id: "Struktur modul Sysadmin & Otomasi sedang disusun bertahap (soon).",
      en: "Sysadmin & Automation modules are being populated incrementally (soon).",
    },
  },
  host: {
    key: "host",
    label: "host.oktaflow",
    subdomain: "host",
    port: 5173,
    zone: "engineering",
    status: "active",
    siteDir: "sites/host",
    title: {
      id: "Oktaflow Host — Hosting & Server Ops",
      en: "Oktaflow Host — Hosting & Server Ops",
    },
    description: {
      id: "Virtualisasi Proxmox VE, storage RAID/ZFS, manajemen DNS/panel, & incident post-mortem.",
      en: "Proxmox VE virtualization, RAID/ZFS storage, DNS/panel operations & incident post-mortems.",
    },
    wipNote: {
      id: "Dokumentasi Hosting & Server Ops sedang disusun bertahap (soon).",
      en: "Hosting & Server Ops documentation is being populated incrementally (soon).",
    },
  },
  data: {
    key: "data",
    label: "data.oktaflow",
    subdomain: "data",
    port: 5174,
    zone: "engineering",
    status: "parked",
    siteDir: "sites/data",
    title: {
      id: "Oktaflow Data — Data Engineering",
      en: "Oktaflow Data — Data Engineering",
    },
    description: {
      id: "Arsitektur ETL/ELT pipeline, data modeling 3NF/Star Schema, SQL, Polars, & dbt.",
      en: "ETL/ELT pipeline architecture, 3NF/Star Schema modeling, SQL, Polars & dbt.",
    },
    wipNote: {
      id: "Jalur Data Engineering berstatus Parked hingga target sertifikasi jaringan selesai (soon).",
      en: "Data Engineering track is currently Parked until networking certification milestones finish (soon).",
    },
  },
  edit: {
    key: "edit",
    label: "edit.oktaflow",
    subdomain: "edit",
    port: 5175,
    zone: "creative",
    status: "sandbox",
    siteDir: "sites/edit",
    title: {
      id: "Oktaflow Edit — Motion & Editing Lab",
      en: "Oktaflow Edit — Motion & Editing Lab",
    },
    description: {
      id: "Catatan keyframe, pacing, color grading, & eksperimen animasi diagram teknis.",
      en: "Keyframe notes, pacing, color grading & technical diagram motion experiments.",
    },
    wipNote: {
      id: "Motion & Editing Lab berstatus Sandbox eksplorasi akhir pekan (soon).",
      en: "Motion & Editing Lab is an open weekend Sandbox (soon).",
    },
  },
  fit: {
    key: "fit",
    label: "fit.oktaflow",
    subdomain: "fit",
    port: 5176,
    zone: "creative",
    status: "active",
    siteDir: "sites/fit",
    title: {
      id: "Oktaflow Fit — Gym & Hypertrophy Log",
      en: "Oktaflow Fit — Gym & Hypertrophy Log",
    },
    description: {
      id: "Catatan progressive overload, jadwal latihan split, & ringkasan nutrisi/meal prep.",
      en: "Progressive overload logs, training splits & nutrition/meal prep summaries.",
    },
    wipNote: {
      id: "Log Latihan & Nutrisi sedang dalam pengisian terstruktur (soon).",
      en: "Training & Nutrition logs are being structured incrementally (soon).",
    },
  },
};

export const SUBDOMAIN_KEYS = Object.keys(SUBDOMAINS) as SubdomainKey[];

export function isSubdomainKey(value: unknown): value is SubdomainKey {
  return typeof value === "string" && value in SUBDOMAINS;
}

export function getSiteUrl(
  key: SubdomainKey,
  isDev = false,
  baseDomain = BASE_DOMAIN
): string {
  const site = SUBDOMAINS[key] ?? SUBDOMAINS[DEFAULT_FALLBACK_SITE];
  if (isDev) {
    return `http://localhost:${site.port}`;
  }
  return site.subdomain
    ? `https://${site.subdomain}.${baseDomain}`
    : `https://${baseDomain}`;
}

export function resolveSiteFromHost(
  hostname: string,
  baseDomain = BASE_DOMAIN
): SubdomainKey {
  const clean = hostname.trim().toLowerCase().split(":")[0];
  if (!clean) return DEFAULT_FALLBACK_SITE;

  if (clean === baseDomain || clean === `www.${baseDomain}`) {
    return "root";
  }

  const suffix = `.${baseDomain}`;
  if (clean.endsWith(suffix)) {
    const sub = clean.slice(0, -suffix.length);
    return isSubdomainKey(sub) && sub !== "root" ? sub : DEFAULT_FALLBACK_SITE;
  }

  return DEFAULT_FALLBACK_SITE;
}
