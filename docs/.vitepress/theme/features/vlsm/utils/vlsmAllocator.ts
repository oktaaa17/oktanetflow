import type {
  AllocatedSubnet,
  SubnetRequirementInput,
  VlsmCalculationResult,
  VlsmOptions,
} from "../types";
import {
  decomposeRangeToCidrs,
  hostCountToPrefix,
  parseMajorCidr,
  prefixToMaskUint32,
  uint32ToBinaryDotted,
  uint32ToHex,
  uint32ToIp,
  uint32ToWildcard,
} from "./ipMath";

function parseHostCount(value: number | string): number | null {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 1 && value <= 4294967294
      ? value
      : null;
  }
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 4294967294
    ? parsed
    : null;
}

export function allocateVlsm(
  majorCidr: string,
  requirements: SubnetRequirementInput[],
  options: VlsmOptions = {}
): VlsmCalculationResult {
  const parsedMajor = parseMajorCidr(majorCidr);
  if (!parsedMajor.ok) {
    return {
      valid: false,
      errorCode: parsedMajor.errorCode,
      summary: null,
      subnets: [],
      freeBlocks: [],
    };
  }

  const major = parsedMajor.value;
  const rfc3021 = Boolean(options.rfc3021PointToPoint);

  const normalizedRows = requirements.map((req, index) => ({
    id: req.id,
    name: req.name.trim() || `Subnet-${index + 1}`,
    order: index,
    parsedHosts: parseHostCount(req.hosts),
  }));

  const validRows = normalizedRows
    .filter((row): row is typeof row & { parsedHosts: number } => row.parsedHosts !== null)
    .sort((a, b) => b.parsedHosts - a.parsedHosts || a.order - b.order);

  const invalidRows = normalizedRows.filter((row) => row.parsedHosts === null);

  const allocatedSubnets: AllocatedSubnet[] = [];
  let cursor = major.networkUint32;
  let totalAllocatedAddresses = 0;
  let totalAllocatedUsableHosts = 0;
  let totalRequestedHosts = 0;
  let overflowCount = 0;

  for (const row of validRows) {
    totalRequestedHosts += row.parsedHosts;

    const prefix = hostCountToPrefix(row.parsedHosts, rfc3021);
    const isRfc3021 = rfc3021 && prefix === 31;
    const blockSize = 2 ** (32 - prefix);
    const usableHosts = isRfc3021 ? 2 : Math.max(0, blockSize - 2);
    const maskUint32 = prefixToMaskUint32(prefix);
    const subnetMask = uint32ToIp(maskUint32);
    const wildcardMask = uint32ToWildcard(maskUint32);
    const binarySubnetMask = uint32ToBinaryDotted(maskUint32);
    const remaining = major.broadcastUint32 - cursor + 1;

    if (blockSize > major.blockSize || blockSize > remaining) {
      overflowCount += 1;
      allocatedSubnets.push({
        id: row.id,
        name: row.name,
        order: row.order,
        requestedHosts: row.parsedHosts,
        status: "overflow",
        prefix,
        cidr: `/${prefix}`,
        blockSize,
        usableHosts,
        wastedHosts: 0,
        utilizationPercent: 0,
        isRfc3021,
        networkUint32: 0,
        networkAddress: "-",
        subnetMask,
        wildcardMask,
        firstHost: "-",
        lastHost: "-",
        broadcastAddress: "-",
        binaryNetwork: "-",
        binarySubnetMask,
        hexNetwork: "-",
        errorReason:
          blockSize > major.blockSize
            ? "exceeds_major_network"
            : "insufficient_space",
        overflowShortfall: Math.max(0, blockSize - Math.max(0, remaining)),
      });
      continue;
    }

    const networkUint32 = cursor;
    const broadcastUint32 = networkUint32 + blockSize - 1;
    const networkAddress = uint32ToIp(networkUint32);
    const firstHost = isRfc3021
      ? networkAddress
      : uint32ToIp(networkUint32 + 1);
    const lastHost = isRfc3021
      ? uint32ToIp(broadcastUint32)
      : uint32ToIp(broadcastUint32 - 1);
    const broadcastAddress = isRfc3021
      ? "N/A (RFC 3021)"
      : uint32ToIp(broadcastUint32);
    const wastedHosts = Math.max(0, usableHosts - row.parsedHosts);
    const utilizationPercent =
      usableHosts > 0
        ? Math.min(100, Math.round((row.parsedHosts / usableHosts) * 1000) / 10)
        : 0;

    allocatedSubnets.push({
      id: row.id,
      name: row.name,
      order: row.order,
      requestedHosts: row.parsedHosts,
      status: "allocated",
      prefix,
      cidr: `${networkAddress}/${prefix}`,
      blockSize,
      usableHosts,
      wastedHosts,
      utilizationPercent,
      isRfc3021,
      networkUint32,
      networkAddress,
      subnetMask,
      wildcardMask,
      firstHost,
      lastHost,
      broadcastAddress,
      binaryNetwork: uint32ToBinaryDotted(networkUint32),
      binarySubnetMask,
      hexNetwork: uint32ToHex(networkUint32),
    });

    cursor += blockSize;
    totalAllocatedAddresses += blockSize;
    totalAllocatedUsableHosts += usableHosts;
  }

  for (const row of invalidRows) {
    allocatedSubnets.push({
      id: row.id,
      name: row.name,
      order: row.order,
      requestedHosts: 0,
      status: "invalid",
      prefix: 0,
      cidr: "-",
      blockSize: 0,
      usableHosts: 0,
      wastedHosts: 0,
      utilizationPercent: 0,
      isRfc3021: false,
      networkUint32: 0,
      networkAddress: "-",
      subnetMask: "-",
      wildcardMask: "-",
      firstHost: "-",
      lastHost: "-",
      broadcastAddress: "-",
      binaryNetwork: "-",
      binarySubnetMask: "-",
      hexNetwork: "-",
      errorReason: "invalid_hosts",
    });
  }

  const totalFreeAddresses = Math.max(
    0,
    major.blockSize - totalAllocatedAddresses
  );
  const freeBlocks =
    cursor <= major.broadcastUint32
      ? decomposeRangeToCidrs(cursor, major.broadcastUint32)
      : [];

  return {
    valid: true,
    summary: {
      majorCidrInput: major.rawInput,
      normalizedMajorCidr: `${major.networkString}/${major.prefix}`,
      majorNetworkAddress: major.networkString,
      majorBroadcastAddress: major.broadcastString,
      majorSubnetMask: major.subnetMask,
      majorWildcardMask: major.wildcardMask,
      majorPrefix: major.prefix,
      majorTotalAddresses: major.blockSize,
      majorUsableHosts: major.usableHosts,
      wasNormalized: major.wasNormalized,
      totalRequestedHosts,
      totalAllocatedAddresses,
      totalAllocatedUsableHosts,
      totalFreeAddresses,
      allocatedPercent:
        major.blockSize > 0
          ? Math.round((totalAllocatedAddresses / major.blockSize) * 1000) / 10
          : 0,
      hasOverflow: overflowCount > 0,
      overflowCount,
    },
    subnets: allocatedSubnets,
    freeBlocks,
  };
}
