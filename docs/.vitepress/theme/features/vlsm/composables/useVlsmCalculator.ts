import { computed, onMounted, ref } from "vue";
import type {
  AllocatedSubnet,
  SubnetRequirementInput,
  VlsmPreset,
} from "../types";
import { allocateVlsm } from "../utils/vlsmAllocator";
import {
  decodeUrlState,
  encodeUrlState,
  exportToCsv,
  exportToJson,
  exportToMarkdownTable,
} from "../utils/exporters";

export const VLSM_PRESETS: VlsmPreset[] = [
  {
    id: "enterprise-campus",
    majorCidr: "192.168.10.0/24",
    rfc3021PointToPoint: false,
    subnets: [
      { name: "Engineering-VLAN10", hosts: 100 },
      { name: "Staff-VLAN20", hosts: 50 },
      { name: "Finance-VLAN30", hosts: 25 },
      { name: "Servers-VLAN40", hosts: 10 },
      { name: "WAN-Uplink", hosts: 2 },
    ],
  },
  {
    id: "branch-wan",
    majorCidr: "10.20.0.0/23",
    rfc3021PointToPoint: true,
    subnets: [
      { name: "WiFi-Guest", hosts: 180 },
      { name: "Office-Workstations", hosts: 110 },
      { name: "VoIP-Phones", hosts: 45 },
      { name: "Mgmt-Infra", hosts: 14 },
      { name: "Core-P2P-A", hosts: 2 },
      { name: "Core-P2P-B", hosts: 2 },
    ],
  },
  {
    id: "isp-block",
    majorCidr: "172.16.64.0/22",
    rfc3021PointToPoint: false,
    subnets: [
      { name: "Customer-Pool-A", hosts: 400 },
      { name: "Customer-Pool-B", hosts: 200 },
      { name: "DMZ-Services", hosts: 60 },
      { name: "Monitoring", hosts: 24 },
    ],
  },
];

let rowCounter = 1;
function nextRowId(): string {
  rowCounter += 1;
  return `subnet-${rowCounter}`;
}

export function useVlsmCalculator() {
  const defaultPreset = VLSM_PRESETS[0];

  const majorCidr = ref<string>(defaultPreset.majorCidr);
  const rfc3021PointToPoint = ref<boolean>(
    Boolean(defaultPreset.rfc3021PointToPoint)
  );
  const requirements = ref<SubnetRequirementInput[]>(
    defaultPreset.subnets.map((item, idx) => ({
      id: `init-${idx + 1}`,
      name: item.name,
      hosts: item.hosts,
    }))
  );
  const selectedSubnetId = ref<string | null>(null);
  const copiedKey = ref<string | null>(null);

  const result = computed(() =>
    allocateVlsm(majorCidr.value, requirements.value, {
      rfc3021PointToPoint: rfc3021PointToPoint.value,
    })
  );

  const selectedSubnet = computed<AllocatedSubnet | null>(() => {
    if (!selectedSubnetId.value) {
      return (
        result.value.subnets.find((sub) => sub.status === "allocated") ?? null
      );
    }
    return (
      result.value.subnets.find((sub) => sub.id === selectedSubnetId.value) ??
      result.value.subnets.find((sub) => sub.status === "allocated") ??
      null
    );
  });

  function applyPreset(presetId: string) {
    const preset = VLSM_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    majorCidr.value = preset.majorCidr;
    rfc3021PointToPoint.value = Boolean(preset.rfc3021PointToPoint);
    requirements.value = preset.subnets.map((sub) => ({
      id: nextRowId(),
      name: sub.name,
      hosts: sub.hosts,
    }));
    selectedSubnetId.value = null;
  }

  function resetToDefault() {
    applyPreset(VLSM_PRESETS[0].id);
  }

  function addRequirement() {
    requirements.value.push({
      id: nextRowId(),
      name: `Subnet-${requirements.value.length + 1}`,
      hosts: 14,
    });
  }

  function removeRequirement(id: string) {
    requirements.value = requirements.value.filter((row) => row.id !== id);
    if (selectedSubnetId.value === id) {
      selectedSubnetId.value = null;
    }
  }

  function selectSubnet(id: string) {
    selectedSubnetId.value = id;
  }

  async function copyText(key: string, text: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      copiedKey.value = key;
      setTimeout(() => {
        if (copiedKey.value === key) copiedKey.value = null;
      }, 1800);
    } catch {
      // Clipboard blocked or unavailable
    }
  }

  function triggerDownload(filename: string, content: string, mimeType: string) {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function downloadCsv() {
    triggerDownload(
      "vlsm-allocation.csv",
      exportToCsv(result.value),
      "text/csv;charset=utf-8;"
    );
  }

  function downloadJson() {
    triggerDownload(
      "vlsm-allocation.json",
      exportToJson(result.value),
      "application/json;charset=utf-8;"
    );
  }

  async function copyMarkdown(locale: "id" | "en") {
    await copyText("markdown", exportToMarkdownTable(result.value, locale));
  }

  async function copyShareUrl() {
    if (typeof window === "undefined") return;
    const query = encodeUrlState(
      majorCidr.value,
      rfc3021PointToPoint.value,
      requirements.value
    );
    const shareUrl = `${window.location.origin}${window.location.pathname}?${query}`;
    window.history.replaceState({}, "", `?${query}`);
    await copyText("share-url", shareUrl);
  }

  onMounted(() => {
    if (typeof window === "undefined") return;
    const decoded = decodeUrlState(window.location.search);
    if (!decoded) return;
    majorCidr.value = decoded.majorCidr;
    rfc3021PointToPoint.value = decoded.rfc3021PointToPoint;
    if (decoded.subnets.length > 0) {
      requirements.value = decoded.subnets.map((sub) => ({
        id: nextRowId(),
        name: sub.name,
        hosts: sub.hosts,
      }));
    }
  });

  return {
    majorCidr,
    rfc3021PointToPoint,
    requirements,
    result,
    selectedSubnet,
    selectedSubnetId,
    copiedKey,
    presets: VLSM_PRESETS,
    applyPreset,
    resetToDefault,
    addRequirement,
    removeRequirement,
    selectSubnet,
    copyText,
    downloadCsv,
    downloadJson,
    copyMarkdown,
    copyShareUrl,
  };
}
