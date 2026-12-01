import { describe, expect, it } from "vitest";
import { allocateVlsm } from "../utils/vlsmAllocator";

describe("vlsmAllocator", () => {
  it("allocates standard textbook VLSM example largest-first with zero overlap", () => {
    const result = allocateVlsm("192.168.10.0/24", [
      { id: "1", name: "WAN-Link", hosts: 2 },
      { id: "2", name: "Finance", hosts: 25 },
      { id: "3", name: "Engineering", hosts: 100 },
      { id: "4", name: "Sales", hosts: 50 },
      { id: "5", name: "IT-Ops", hosts: 10 },
    ]);

    expect(result.valid).toBe(true);
    expect(result.summary?.hasOverflow).toBe(false);
    expect(result.subnets.map((s) => `${s.name}:${s.cidr}`)).toEqual([
      "Engineering:192.168.10.0/25",
      "Sales:192.168.10.128/26",
      "Finance:192.168.10.192/27",
      "IT-Ops:192.168.10.224/28",
      "WAN-Link:192.168.10.240/30",
    ]);

    const eng = result.subnets[0];
    expect(eng.firstHost).toBe("192.168.10.1");
    expect(eng.lastHost).toBe("192.168.10.126");
    expect(eng.broadcastAddress).toBe("192.168.10.127");
    expect(eng.subnetMask).toBe("255.255.255.128");
    expect(eng.wildcardMask).toBe("0.0.0.127");
    expect(eng.usableHosts).toBe(126);
    expect(eng.wastedHosts).toBe(26);

    // 128 + 64 + 32 + 16 + 4 = 244 allocated -> 12 free addresses (.244..255 => /30 + /29)
    expect(result.summary?.totalAllocatedAddresses).toBe(244);
    expect(result.summary?.totalFreeAddresses).toBe(12);
    expect(result.freeBlocks.map((b) => b.cidr)).toEqual([
      "192.168.10.244/30",
      "192.168.10.248/29",
    ]);
  });

  it("preserves insertion order for equal host requirements", () => {
    const result = allocateVlsm("10.0.0.0/24", [
      { id: "a", name: "Branch-Alpha", hosts: 30 },
      { id: "b", name: "Branch-Beta", hosts: 30 },
    ]);

    expect(result.subnets.map((s) => s.name)).toEqual([
      "Branch-Alpha",
      "Branch-Beta",
    ]);
    expect(result.subnets.map((s) => s.cidr)).toEqual([
      "10.0.0.0/27",
      "10.0.0.32/27",
    ]);
  });

  it("allocates RFC 3021 /31 point-to-point subnet when option is enabled", () => {
    const result = allocateVlsm(
      "172.16.0.0/29",
      [
        { id: "1", name: "Core-Link-1", hosts: 2 },
        { id: "2", name: "Core-Link-2", hosts: 2 },
      ],
      { rfc3021PointToPoint: true }
    );

    expect(result.summary?.hasOverflow).toBe(false);
    expect(result.subnets[0].cidr).toBe("172.16.0.0/31");
    expect(result.subnets[0].isRfc3021).toBe(true);
    expect(result.subnets[0].firstHost).toBe("172.16.0.0");
    expect(result.subnets[0].lastHost).toBe("172.16.0.1");
    expect(result.subnets[0].usableHosts).toBe(2);
    expect(result.subnets[1].cidr).toBe("172.16.0.2/31");
  });

  it("detects insufficient space and exceeds-major-network overflow cleanly", () => {
    const result = allocateVlsm("192.168.1.0/25", [
      { id: "1", name: "LAN-Main", hosts: 100 },
      { id: "2", name: "LAN-Guest", hosts: 50 },
    ]);

    expect(result.valid).toBe(true);
    expect(result.summary?.hasOverflow).toBe(true);
    expect(result.summary?.overflowCount).toBe(1);
    expect(result.subnets[0].status).toBe("allocated");
    expect(result.subnets[1].status).toBe("overflow");
    expect(result.subnets[1].errorReason).toBe("insufficient_space");

    const tooBig = allocateVlsm("192.168.1.0/25", [
      { id: "1", name: "Too-Large", hosts: 200 },
    ]);
    expect(tooBig.subnets[0].status).toBe("overflow");
    expect(tooBig.subnets[0].errorReason).toBe("exceeds_major_network");
  });

  it("flags invalid host counts (<= 0 or non-integer) per row", () => {
    const result = allocateVlsm("192.168.1.0/24", [
      { id: "1", name: "Bad-Zero", hosts: 0 },
      { id: "2", name: "Valid", hosts: 10 },
    ]);

    expect(result.subnets[0].status).toBe("allocated");
    expect(result.subnets[1].status).toBe("invalid");
    expect(result.subnets[1].errorReason).toBe("invalid_hosts");
  });
});
