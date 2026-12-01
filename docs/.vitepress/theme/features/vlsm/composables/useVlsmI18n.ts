import { computed } from "vue";
import { useData } from "vitepress";

export interface VlsmMessages {
  title: string;
  subtitle: string;
  majorSectionTitle: string;
  majorCidrLabel: string;
  majorCidrPlaceholder: string;
  majorCidrHelp: string;
  normalizedNotice: (raw: string, normalized: string) => string;
  presetsLabel: string;
  presetNames: Record<string, string>;
  rfc3021Label: string;
  rfc3021Hint: string;
  resetButton: string;
  stats: {
    majorSpace: string;
    usableCapacity: string;
    allocatedBlocks: string;
    remainingFree: string;
    majorMask: string;
    wildcardMask: string;
  };
  errors: {
    empty_major: string;
    invalid_major_cidr: string;
    invalid_major_prefix: string;
    invalid_hosts: string;
    exceeds_major_network: string;
    insufficient_space: string;
    noSubnetsTitle: string;
    noSubnetsDesc: string;
  };
  requirements: {
    title: string;
    subtitle: string;
    addButton: string;
    subnetNameLabel: string;
    subnetNamePlaceholder: string;
    hostsLabel: string;
    hostsPlaceholder: string;
    removeAria: string;
    sortedBadge: string;
    totalRequested: string;
  };
  addressMap: {
    title: string;
    allocatedLegend: string;
    freeLegend: string;
    usedPercent: (pct: number) => string;
    freeCidrsLabel: string;
    noFreeSpace: string;
    overflowWarning: (count: number) => string;
  };
  table: {
    title: string;
    subtitle: string;
    columns: {
      subnet: string;
      requested: string;
      cidr: string;
      network: string;
      range: string;
      broadcast: string;
      mask: string;
      wildcard: string;
      efficiency: string;
      actions: string;
    };
    usableBadge: (usable: number, wasted: number) => string;
    overflowBadge: string;
    invalidBadge: string;
    inspectButton: string;
    copyCidrButton: string;
    copied: string;
  };
  inspector: {
    title: string;
    emptyHint: string;
    close: string;
    binaryTitle: string;
    networkBitsLabel: string;
    hostBitsLabel: string;
    networkBinary: string;
    maskBinary: string;
    hexAddress: string;
    detailsGrid: {
      networkId: string;
      firstHost: string;
      lastHost: string;
      broadcast: string;
      subnetMask: string;
      wildcardMask: string;
      blockSize: string;
      usableHosts: string;
    };
    cliTitle: string;
    ciscoTab: string;
    mikrotikTab: string;
    copyCli: string;
    copiedCli: string;
  };
  exportBar: {
    title: string;
    copyMarkdown: string;
    downloadCsv: string;
    downloadJson: string;
    copyShareUrl: string;
    copied: string;
  };
}

const MESSAGES: Record<"id" | "en", VlsmMessages> = {
  id: {
    title: "Kalkulator Detail VLSM IPv4",
    subtitle:
      "Rancang alokasi subnet Variable Length Subnet Masking secara optimal (largest-first), pantau sisa blok CIDR, dan inspeksi biner serta konfigurasi CLI.",
    majorSectionTitle: "Jaringan Utama (Major Network)",
    majorCidrLabel: "Alamat Jaringan & Prefix (CIDR)",
    majorCidrPlaceholder: "Contoh: 192.168.10.0/24",
    majorCidrHelp: "Gunakan notasi IPv4 CIDR (/0 hingga /30).",
    normalizedNotice: (raw, normalized) =>
      `Bit host pada ${raw} dinormalisasi otomatis ke alamat jaringan ${normalized}.`,
    presetsLabel: "Contoh Cepat:",
    presetNames: {
      "enterprise-campus": "Kampus /24",
      "branch-wan": "Cabang + WAN /23",
      "isp-block": "Blok ISP /22",
    },
    rfc3021Label: "Gunakan /31 untuk link Point-to-Point (RFC 3021)",
    rfc3021Hint: "Mengizinkan tepat 2 host usable tanpa alamat broadcast pada link router-ke-router.",
    resetButton: "Atur Ulang",
    stats: {
      majorSpace: "Total Alamat Blok",
      usableCapacity: "Host Usable Blok",
      allocatedBlocks: "Terpakai (Alamat)",
      remainingFree: "Sisa Alamat Bebas",
      majorMask: "Subnet Mask Utama",
      wildcardMask: "Wildcard Mask Utama",
    },
    errors: {
      empty_major: "Masukkan alamat jaringan utama dalam format CIDR (contoh: 192.168.10.0/24).",
      invalid_major_cidr: "Format CIDR tidak valid. Gunakan format A.B.C.D/Prefix (contoh: 10.0.0.0/22).",
      invalid_major_prefix: "Prefix jaringan utama untuk VLSM harus berada di antara /0 hingga /30.",
      invalid_hosts: "Jumlah host harus berupa bilangan bulat positif (>= 1).",
      exceeds_major_network: "Kebutuhan blok subnet melebihi total kapasitas jaringan utama.",
      insufficient_space: "Sisa ruang alamat tidak mencukupi untuk blok subnet ini.",
      noSubnetsTitle: "Belum ada kebutuhan subnet",
      noSubnetsDesc: "Tambahkan minimal satu segmen subnet untuk menghitung pembagian VLSM.",
    },
    requirements: {
      title: "Kebutuhan Subnet",
      subtitle: "Pengurutan otomatis dari kebutuhan host terbesar ke terkecil (largest-first).",
      addButton: "Tambah Subnet",
      subnetNameLabel: "Nama Segmen / VLAN",
      subnetNamePlaceholder: "Contoh: Staff-LAN",
      hostsLabel: "Kebutuhan Host",
      hostsPlaceholder: "50",
      removeAria: "Hapus subnet",
      sortedBadge: "Urut Terbesar",
      totalRequested: "Total Host Diminta",
    },
    addressMap: {
      title: "Peta Ruang Alamat IPv4",
      allocatedLegend: "Teralokasi",
      freeLegend: "Ruang Bebas",
      usedPercent: (pct) => `${pct}% kapasitas terpakai`,
      freeCidrsLabel: "Blok CIDR Tersedia:",
      noFreeSpace: "Seluruh ruang alamat pada blok utama telah terpakai habis.",
      overflowWarning: (count) =>
        `${count} subnet mengalami overflow karena melebihi sisa kapasitas jaringan utama.`,
    },
    table: {
      title: "Tabel Rincian Alokasi Subnet",
      subtitle: "Klik baris subnet atau tombol Inspeksi untuk melihat representasi biner dan konfigurasi CLI.",
      columns: {
        subnet: "Segmen",
        requested: "Diminta",
        cidr: "Blok CIDR",
        network: "Network ID",
        range: "Rentang Host Usable",
        broadcast: "Broadcast",
        mask: "Subnet Mask",
        wildcard: "Wildcard Mask",
        efficiency: "Kapasitas & Efisiensi",
        actions: "Aksi",
      },
      usableBadge: (usable, wasted) => `${usable} usable (${wasted} sisa)`,
      overflowBadge: "Overflow",
      invalidBadge: "Tidak Valid",
      inspectButton: "Inspeksi",
      copyCidrButton: "Salin CIDR",
      copied: "Tersalin",
    },
    inspector: {
      title: "Inspektor Detail Subnet",
      emptyHint: "Pilih salah satu subnet pada tabel untuk melihat bit biner jaringan/host serta snippet CLI.",
      close: "Tutup",
      binaryTitle: "Representasi Biner 32-Bit (Bit Jaringan vs Bit Host)",
      networkBitsLabel: "Bit Jaringan (Prefix)",
      hostBitsLabel: "Bit Host",
      networkBinary: "Network ID (Biner)",
      maskBinary: "Subnet Mask (Biner)",
      hexAddress: "Heksadesimal",
      detailsGrid: {
        networkId: "Network Address",
        firstHost: "Host Pertama",
        lastHost: "Host Terakhir",
        broadcast: "Broadcast Address",
        subnetMask: "Subnet Mask",
        wildcardMask: "Wildcard Mask",
        blockSize: "Ukuran Blok Total",
        usableHosts: "Host Usable",
      },
      cliTitle: "Contoh Konfigurasi Perangkat",
      ciscoTab: "Cisco IOS",
      mikrotikTab: "MikroTik RouterOS",
      copyCli: "Salin Perintah",
      copiedCli: "Perintah Tersalin",
    },
    exportBar: {
      title: "Ekspor & Bagikan Rancangan",
      copyMarkdown: "Salin Tabel Markdown",
      downloadCsv: "Unduh CSV",
      downloadJson: "Unduh JSON",
      copyShareUrl: "Salin Tautan",
      copied: "Berhasil Disalin",
    },
  },
  en: {
    title: "VLSM IPv4 Details Calculator",
    subtitle:
      "Design optimal Variable Length Subnet Masking (largest-first) allocations, track remaining free CIDR blocks, and inspect binary bits & CLI snippets.",
    majorSectionTitle: "Major Network Block",
    majorCidrLabel: "Network Address & Prefix (CIDR)",
    majorCidrPlaceholder: "e.g. 192.168.10.0/24",
    majorCidrHelp: "Enter an IPv4 CIDR block (/0 through /30).",
    normalizedNotice: (raw, normalized) =>
      `Host bits in ${raw} were automatically normalized to network base ${normalized}.`,
    presetsLabel: "Quick Presets:",
    presetNames: {
      "enterprise-campus": "Campus /24",
      "branch-wan": "Branch + WAN /23",
      "isp-block": "ISP Block /22",
    },
    rfc3021Label: "Enable /31 for Point-to-Point links (RFC 3021)",
    rfc3021Hint: "Allows 2 usable host addresses without a broadcast address on router-to-router links.",
    resetButton: "Reset",
    stats: {
      majorSpace: "Total Block Addresses",
      usableCapacity: "Block Usable Hosts",
      allocatedBlocks: "Allocated Addresses",
      remainingFree: "Remaining Free",
      majorMask: "Major Subnet Mask",
      wildcardMask: "Major Wildcard Mask",
    },
    errors: {
      empty_major: "Enter a major network in CIDR format (e.g., 192.168.10.0/24).",
      invalid_major_cidr: "Invalid CIDR format. Expected A.B.C.D/Prefix (e.g., 10.0.0.0/22).",
      invalid_major_prefix: "Major network prefix for VLSM must be between /0 and /30.",
      invalid_hosts: "Host requirement must be a positive integer (>= 1).",
      exceeds_major_network: "Required subnet block exceeds the total major network capacity.",
      insufficient_space: "Insufficient remaining address space for this subnet block.",
      noSubnetsTitle: "No subnet requirements yet",
      noSubnetsDesc: "Add at least one subnet segment to compute VLSM allocations.",
    },
    requirements: {
      title: "Subnet Requirements",
      subtitle: "Automatically sorted largest-first by required host count.",
      addButton: "Add Subnet",
      subnetNameLabel: "Segment / VLAN Name",
      subnetNamePlaceholder: "e.g. Staff-LAN",
      hostsLabel: "Required Hosts",
      hostsPlaceholder: "50",
      removeAria: "Remove subnet",
      sortedBadge: "Largest-First",
      totalRequested: "Total Requested Hosts",
    },
    addressMap: {
      title: "IPv4 Address Space Map",
      allocatedLegend: "Allocated",
      freeLegend: "Free Space",
      usedPercent: (pct) => `${pct}% block utilized`,
      freeCidrsLabel: "Available Free CIDR Blocks:",
      noFreeSpace: "100% of the major address block has been allocated.",
      overflowWarning: (count) =>
        `${count} subnet(s) overflowed because demand exceeded remaining capacity.`,
    },
    table: {
      title: "Subnet Allocation Details",
      subtitle: "Click a row or Inspect to view 32-bit binary breakdown and device CLI snippets.",
      columns: {
        subnet: "Segment",
        requested: "Needed",
        cidr: "Allocated CIDR",
        network: "Network ID",
        range: "Usable Host Range",
        broadcast: "Broadcast",
        mask: "Subnet Mask",
        wildcard: "Wildcard Mask",
        efficiency: "Capacity & Efficiency",
        actions: "Actions",
      },
      usableBadge: (usable, wasted) => `${usable} usable (${wasted} unused)`,
      overflowBadge: "Overflow",
      invalidBadge: "Invalid",
      inspectButton: "Inspect",
      copyCidrButton: "Copy CIDR",
      copied: "Copied",
    },
    inspector: {
      title: "Subnet Detail Inspector",
      emptyHint: "Select any allocated subnet row to inspect binary network/host bits and CLI snippets.",
      close: "Close",
      binaryTitle: "32-Bit Binary Breakdown (Network Bits vs Host Bits)",
      networkBitsLabel: "Network Bits (Prefix)",
      hostBitsLabel: "Host Bits",
      networkBinary: "Network ID (Binary)",
      maskBinary: "Subnet Mask (Binary)",
      hexAddress: "Hexadecimal",
      detailsGrid: {
        networkId: "Network Address",
        firstHost: "First Usable Host",
        lastHost: "Last Usable Host",
        broadcast: "Broadcast Address",
        subnetMask: "Subnet Mask",
        wildcardMask: "Wildcard Mask",
        blockSize: "Total Block Size",
        usableHosts: "Usable Hosts",
      },
      cliTitle: "Device Configuration Snippets",
      ciscoTab: "Cisco IOS",
      mikrotikTab: "MikroTik RouterOS",
      copyCli: "Copy Command",
      copiedCli: "Command Copied",
    },
    exportBar: {
      title: "Export & Share Plan",
      copyMarkdown: "Copy Markdown Table",
      downloadCsv: "Download CSV",
      downloadJson: "Download JSON",
      copyShareUrl: "Copy Share Link",
      copied: "Copied",
    },
  },
};

export function useVlsmI18n() {
  const { lang } = useData();

  const locale = computed<"id" | "en">(() =>
    lang.value.toLowerCase().startsWith("en") ? "en" : "id"
  );

  const t = computed<VlsmMessages>(() => MESSAGES[locale.value]);

  return {
    locale,
    t,
  };
}
