import type { FreeAddressBlock, ParsedCidr, VlsmErrorCode } from "../types";

export function ipToUint32(ip: string): number | null {
  const trimmed = ip.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(".");
  if (parts.length !== 4) return null;

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith("0")) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    result = ((result << 8) | octet) >>> 0;
  }

  return result;
}

export function uint32ToIp(value: number): string {
  const unsigned = value >>> 0;
  return [
    (unsigned >>> 24) & 0xff,
    (unsigned >>> 16) & 0xff,
    (unsigned >>> 8) & 0xff,
    unsigned & 0xff,
  ].join(".");
}

export function prefixToMaskUint32(prefix: number): number {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new RangeError(`Invalid CIDR prefix: ${prefix}`);
  }
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function uint32ToWildcard(maskUint32: number): string {
  return uint32ToIp((~maskUint32) >>> 0);
}

export function uint32ToBinaryDotted(value: number): string {
  const unsigned = value >>> 0;
  return [
    ((unsigned >>> 24) & 0xff).toString(2).padStart(8, "0"),
    ((unsigned >>> 16) & 0xff).toString(2).padStart(8, "0"),
    ((unsigned >>> 8) & 0xff).toString(2).padStart(8, "0"),
    (unsigned & 0xff).toString(2).padStart(8, "0"),
  ].join(".");
}

export function uint32ToHex(value: number): string {
  const unsigned = value >>> 0;
  return [
    ((unsigned >>> 24) & 0xff).toString(16).toUpperCase().padStart(2, "0"),
    ((unsigned >>> 16) & 0xff).toString(16).toUpperCase().padStart(2, "0"),
    ((unsigned >>> 8) & 0xff).toString(16).toUpperCase().padStart(2, "0"),
    (unsigned & 0xff).toString(16).toUpperCase().padStart(2, "0"),
  ].join(".");
}

export function parseMajorCidr(
  rawInput: string
): { ok: true; value: ParsedCidr } | { ok: false; errorCode: VlsmErrorCode } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, errorCode: "empty_major" };
  }

  const slashParts = trimmed.split("/");
  if (slashParts.length !== 2) {
    return { ok: false, errorCode: "invalid_major_cidr" };
  }

  const [ipPart, prefixPart] = slashParts;
  const ipUint32 = ipToUint32(ipPart);
  if (ipUint32 === null) {
    return { ok: false, errorCode: "invalid_major_cidr" };
  }

  if (!/^\d{1,2}$/.test(prefixPart.trim())) {
    return { ok: false, errorCode: "invalid_major_cidr" };
  }

  const prefix = Number(prefixPart.trim());
  if (prefix < 0 || prefix > 30) {
    return { ok: false, errorCode: "invalid_major_prefix" };
  }

  const maskUint32 = prefixToMaskUint32(prefix);
  const networkUint32 = (ipUint32 & maskUint32) >>> 0;
  const blockSize = 2 ** (32 - prefix);
  const broadcastUint32 = networkUint32 + blockSize - 1;
  const usableHosts = Math.max(0, blockSize - 2);

  return {
    ok: true,
    value: {
      rawInput: trimmed,
      ipUint32,
      ipString: uint32ToIp(ipUint32),
      prefix,
      networkUint32,
      networkString: uint32ToIp(networkUint32),
      broadcastUint32,
      broadcastString: uint32ToIp(broadcastUint32),
      subnetMask: uint32ToIp(maskUint32),
      wildcardMask: uint32ToWildcard(maskUint32),
      blockSize,
      usableHosts,
      wasNormalized: ipUint32 !== networkUint32,
    },
  };
}

export function hostCountToPrefix(
  requiredHosts: number,
  rfc3021PointToPoint = false
): number {
  if (!Number.isInteger(requiredHosts) || requiredHosts < 1) {
    throw new RangeError(`Invalid host requirement: ${requiredHosts}`);
  }
  if (rfc3021PointToPoint && requiredHosts <= 2) {
    return 31;
  }
  const hostBits = Math.max(2, Math.ceil(Math.log2(requiredHosts + 2)));
  return Math.max(0, 32 - hostBits);
}

export function decomposeRangeToCidrs(
  startUint32: number,
  endUint32: number
): FreeAddressBlock[] {
  if (startUint32 > endUint32) return [];

  const blocks: FreeAddressBlock[] = [];
  let cursor = startUint32;

  while (cursor <= endUint32) {
    const remaining = endUint32 - cursor + 1;
    let maxSize = 1;

    while (maxSize * 2 <= remaining && cursor % (maxSize * 2) === 0) {
      maxSize *= 2;
    }

    const prefix = 32 - Math.log2(maxSize);
    const networkAddress = uint32ToIp(cursor);

    blocks.push({
      startUint32: cursor,
      endUint32: cursor + maxSize - 1,
      networkAddress,
      prefix,
      cidr: `${networkAddress}/${prefix}`,
      blockSize: maxSize,
    });

    cursor += maxSize;
  }

  return blocks;
}
