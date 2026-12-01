import { describe, expect, it } from "vitest";
import { allocateVlsm } from "../utils/vlsmAllocator";
import {
  buildCiscoIosSnippet,
  buildMikrotikSnippet,
  decodeUrlState,
  encodeUrlState,
  exportToCsv,
  exportToJson,
  exportToMarkdownTable,
} from "../utils/exporters";

describe("exporters", () => {
  const sample = allocateVlsm("192.168.10.0/24", [
    { id: "1", name: 'Ops, "Core"', hosts: 50 },
    { id: "2", name: "Guest-WiFi", hosts: 20 },
  ]);

  it("exports valid CSV with RFC-4180 quoting for commas and quotes", () => {
    const csv = exportToCsv(sample);
    const lines = csv.split("\n");
    expect(lines[0]).toContain("Name,Requested Hosts,CIDR");
    expect(lines[1]).toContain('"Ops, ""Core"""');
    expect(lines[1]).toContain("192.168.10.0/26");
  });

  it("exports valid JSON and Markdown table", () => {
    const parsed = JSON.parse(exportToJson(sample));
    expect(parsed.summary.normalizedMajorCidr).toBe("192.168.10.0/24");
    expect(parsed.subnets).toHaveLength(2);

    const md = exportToMarkdownTable(sample, "en");
    expect(md).toContain("| Subnet | Hosts | CIDR |");
    expect(md).toContain("192.168.10.0/26");
  });

  it("generates Cisco IOS and MikroTik RouterOS interface snippets", () => {
    const sub = sample.subnets[0];
    const cisco = buildCiscoIosSnippet(sub);
    expect(cisco).toContain("ip address 192.168.10.1 255.255.255.192");

    const mikrotik = buildMikrotikSnippet(sub);
    expect(mikrotik).toContain("/ip address add address=192.168.10.1/26");
  });

  it("roundtrips calculator state cleanly through URL query parameters", () => {
    const encoded = encodeUrlState("10.20.0.0/22", true, [
      { id: "1", name: "HQ LAN", hosts: 120 },
      { id: "2", name: "WAN P2P", hosts: 2 },
    ]);
    const decoded = decodeUrlState(`?${encoded}`);
    expect(decoded).toEqual({
      majorCidr: "10.20.0.0/22",
      rfc3021PointToPoint: true,
      subnets: [
        { name: "HQ LAN", hosts: 120 },
        { name: "WAN P2P", hosts: 2 },
      ],
    });
  });
});
