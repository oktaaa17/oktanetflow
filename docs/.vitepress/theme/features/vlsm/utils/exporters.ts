import type {
  AllocatedSubnet,
  SubnetRequirementInput,
  VlsmCalculationResult,
} from "../types";

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCsv(result: VlsmCalculationResult): string {
  const headers = [
    "Name",
    "Requested Hosts",
    "CIDR",
    "Network Address",
    "Subnet Mask",
    "Wildcard Mask",
    "First Host",
    "Last Host",
    "Broadcast",
    "Usable Hosts",
    "Wasted Hosts",
    "Status",
  ];

  const rows = result.subnets.map((sub) =>
    [
      sub.name,
      sub.requestedHosts,
      sub.cidr,
      sub.networkAddress,
      sub.subnetMask,
      sub.wildcardMask,
      sub.firstHost,
      sub.lastHost,
      sub.broadcastAddress,
      sub.usableHosts,
      sub.wastedHosts,
      sub.status,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}

export function exportToJson(result: VlsmCalculationResult): string {
  return JSON.stringify(
    {
      summary: result.summary,
      subnets: result.subnets,
      freeBlocks: result.freeBlocks,
    },
    null,
    2
  );
}

export function exportToMarkdownTable(
  result: VlsmCalculationResult,
  locale: "id" | "en" = "en"
): string {
  const headers =
    locale === "id"
      ? "| Subnet | Host | CIDR | Range Host Usable | Broadcast | Subnet Mask |"
      : "| Subnet | Hosts | CIDR | Usable Range | Broadcast | Subnet Mask |";
  const divider = "| :--- | ---: | :--- | :--- | :--- | :--- |";

  const rows = result.subnets.map((sub) => {
    const range =
      sub.status === "allocated" ? `${sub.firstHost} - ${sub.lastHost}` : "-";
    return `| ${sub.name} | ${sub.requestedHosts} | ${sub.cidr} | ${range} | ${sub.broadcastAddress} | ${sub.subnetMask} |`;
  });

  return [headers, divider, ...rows].join("\n");
}

export function buildCiscoIosSnippet(
  subnet: AllocatedSubnet,
  interfaceName = "GigabitEthernet0/0"
): string {
  if (subnet.status !== "allocated") return "";
  return [
    `interface ${interfaceName}`,
    ` description ${subnet.name} (${subnet.cidr})`,
    ` ip address ${subnet.firstHost} ${subnet.subnetMask}`,
    " no shutdown",
  ].join("\n");
}

export function buildMikrotikSnippet(
  subnet: AllocatedSubnet,
  interfaceName = "ether2"
): string {
  if (subnet.status !== "allocated") return "";
  return `/ip address add address=${subnet.firstHost}/${subnet.prefix} interface=${interfaceName} comment="${subnet.name}"`;
}

export function encodeUrlState(
  majorCidr: string,
  rfc3021PointToPoint: boolean,
  subnets: SubnetRequirementInput[]
): string {
  const params = new URLSearchParams();
  params.set("net", majorCidr.trim());
  if (rfc3021PointToPoint) {
    params.set("p2p31", "1");
  }
  const serializedSubnets = subnets
    .map((s) => `${encodeURIComponent(s.name.trim())}:${Number(s.hosts) || 0}`)
    .join(",");
  if (serializedSubnets) {
    params.set("subnets", serializedSubnets);
  }
  return params.toString();
}

export function decodeUrlState(search: string): {
  majorCidr: string;
  rfc3021PointToPoint: boolean;
  subnets: Array<{ name: string; hosts: number }>;
} | null {
  const params = new URLSearchParams(search.startsWith("?") ? search : `?${search}`);
  const net = params.get("net");
  if (!net) return null;

  const rfc3021PointToPoint = params.get("p2p31") === "1";
  const rawSubnets = params.get("subnets") ?? "";
  const subnets = rawSubnets
    .split(",")
    .filter(Boolean)
    .map((pair, idx) => {
      const sepIndex = pair.lastIndexOf(":");
      if (sepIndex === -1) {
        return { name: `Subnet-${idx + 1}`, hosts: 10 };
      }
      const rawName = pair.slice(0, sepIndex);
      const rawHosts = Number(pair.slice(sepIndex + 1));
      return {
        name: decodeURIComponent(rawName) || `Subnet-${idx + 1}`,
        hosts: Number.isFinite(rawHosts) && rawHosts > 0 ? Math.floor(rawHosts) : 1,
      };
    });

  return {
    majorCidr: net,
    rfc3021PointToPoint,
    subnets,
  };
}
