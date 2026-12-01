import { describe, expect, it } from "vitest";
import {
  decomposeRangeToCidrs,
  hostCountToPrefix,
  ipToUint32,
  parseMajorCidr,
  prefixToMaskUint32,
  uint32ToBinaryDotted,
  uint32ToHex,
  uint32ToIp,
  uint32ToWildcard,
} from "../utils/ipMath";

describe("ipMath", () => {
  describe("ipToUint32 & uint32ToIp", () => {
    it("parses standard IPv4 addresses including high-bit >= 128.0.0.0 without signed negative overflow", () => {
      const n = ipToUint32("192.168.10.1");
      expect(n).toBe(3232238081);
      expect(uint32ToIp(n!)).toBe("192.168.10.1");

      const max = ipToUint32("255.255.255.255");
      expect(max).toBe(4294967295);
      expect(uint32ToIp(max!)).toBe("255.255.255.255");

      const zero = ipToUint32("0.0.0.0");
      expect(zero).toBe(0);
      expect(uint32ToIp(zero!)).toBe("0.0.0.0");
    });

    it("rejects malformed octets, out-of-range values, and leading zeros", () => {
      expect(ipToUint32("")).toBeNull();
      expect(ipToUint32("192.168.1")).toBeNull();
      expect(ipToUint32("256.0.0.1")).toBeNull();
      expect(ipToUint32("192.168.01.1")).toBeNull();
      expect(ipToUint32("192.168.-1.1")).toBeNull();
      expect(ipToUint32("abc.def.0.1")).toBeNull();
    });
  });

  describe("masks, binary & hex formatting", () => {
    it("converts prefixes to dotted masks and wildcards", () => {
      expect(uint32ToIp(prefixToMaskUint32(24))).toBe("255.255.255.0");
      expect(uint32ToWildcard(prefixToMaskUint32(24))).toBe("0.0.0.255");
      expect(uint32ToIp(prefixToMaskUint32(30))).toBe("255.255.255.252");
      expect(uint32ToWildcard(prefixToMaskUint32(30))).toBe("0.0.0.3");
      expect(uint32ToIp(prefixToMaskUint32(0))).toBe("0.0.0.0");
      expect(uint32ToIp(prefixToMaskUint32(32))).toBe("255.255.255.255");
    });

    it("formats binary dotted octets and hex representation", () => {
      const ip = ipToUint32("192.168.10.0")!;
      expect(uint32ToBinaryDotted(ip)).toBe(
        "11000000.10101000.00001010.00000000"
      );
      expect(uint32ToHex(ip)).toBe("C0.A8.0A.00");
    });
  });

  describe("parseMajorCidr", () => {
    it("normalizes non-network host bits and flags wasNormalized", () => {
      const parsed = parseMajorCidr("192.168.10.55/24");
      expect(parsed.ok).toBe(true);
      if (parsed.ok) {
        expect(parsed.value.networkString).toBe("192.168.10.0");
        expect(parsed.value.broadcastString).toBe("192.168.10.255");
        expect(parsed.value.blockSize).toBe(256);
        expect(parsed.value.usableHosts).toBe(254);
        expect(parsed.value.wasNormalized).toBe(true);
      }
    });

    it("returns structured error for invalid CIDR syntax or prefix > 30", () => {
      expect(parseMajorCidr("")).toEqual({ ok: false, errorCode: "empty_major" });
      expect(parseMajorCidr("192.168.1.0")).toEqual({
        ok: false,
        errorCode: "invalid_major_cidr",
      });
      expect(parseMajorCidr("192.168.1.0/33")).toEqual({
        ok: false,
        errorCode: "invalid_major_prefix",
      });
      expect(parseMajorCidr("192.168.1.0/32")).toEqual({
        ok: false,
        errorCode: "invalid_major_prefix",
      });
    });
  });

  describe("hostCountToPrefix", () => {
    it("maps boundary host counts accurately in standard mode", () => {
      expect(hostCountToPrefix(1)).toBe(30);
      expect(hostCountToPrefix(2)).toBe(30);
      expect(hostCountToPrefix(3)).toBe(29);
      expect(hostCountToPrefix(6)).toBe(29);
      expect(hostCountToPrefix(7)).toBe(28);
      expect(hostCountToPrefix(14)).toBe(28);
      expect(hostCountToPrefix(30)).toBe(27);
      expect(hostCountToPrefix(62)).toBe(26);
      expect(hostCountToPrefix(126)).toBe(25);
      expect(hostCountToPrefix(254)).toBe(24);
      expect(hostCountToPrefix(255)).toBe(23);
    });

    it("supports RFC 3021 /31 when enabled for 1–2 host point-to-point links", () => {
      expect(hostCountToPrefix(2, true)).toBe(31);
      expect(hostCountToPrefix(1, true)).toBe(31);
      expect(hostCountToPrefix(3, true)).toBe(29);
    });
  });

  describe("decomposeRangeToCidrs", () => {
    it("decomposes leftover aligned address ranges into minimal CIDR blocks", () => {
      const start = ipToUint32("192.168.1.192")!;
      const end = ipToUint32("192.168.1.255")!;
      const blocks = decomposeRangeToCidrs(start, end);
      expect(blocks.map((b) => b.cidr)).toEqual(["192.168.1.192/26"]);

      const start2 = ipToUint32("192.168.1.160")!;
      const blocks2 = decomposeRangeToCidrs(start2, end);
      expect(blocks2.map((b) => b.cidr)).toEqual([
        "192.168.1.160/27",
        "192.168.1.192/26",
      ]);
    });
  });
});
