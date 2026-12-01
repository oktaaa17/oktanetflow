export type VlsmErrorCode =
  | "empty_major"
  | "invalid_major_cidr"
  | "invalid_major_prefix";

export type SubnetErrorReason =
  | "invalid_hosts"
  | "exceeds_major_network"
  | "insufficient_space";

export interface SubnetRequirementInput {
  id: string;
  name: string;
  hosts: number | string;
}

export interface VlsmOptions {
  rfc3021PointToPoint?: boolean;
}

export interface ParsedCidr {
  rawInput: string;
  ipUint32: number;
  ipString: string;
  prefix: number;
  networkUint32: number;
  networkString: string;
  broadcastUint32: number;
  broadcastString: string;
  subnetMask: string;
  wildcardMask: string;
  blockSize: number;
  usableHosts: number;
  wasNormalized: boolean;
}

export interface AllocatedSubnet {
  id: string;
  name: string;
  order: number;
  requestedHosts: number;
  status: "allocated" | "overflow" | "invalid";
  prefix: number;
  cidr: string;
  blockSize: number;
  usableHosts: number;
  wastedHosts: number;
  utilizationPercent: number;
  isRfc3021: boolean;
  networkUint32: number;
  networkAddress: string;
  subnetMask: string;
  wildcardMask: string;
  firstHost: string;
  lastHost: string;
  broadcastAddress: string;
  binaryNetwork: string;
  binarySubnetMask: string;
  hexNetwork: string;
  errorReason?: SubnetErrorReason;
  overflowShortfall?: number;
}

export interface FreeAddressBlock {
  startUint32: number;
  endUint32: number;
  networkAddress: string;
  prefix: number;
  cidr: string;
  blockSize: number;
}

export interface VlsmSummary {
  majorCidrInput: string;
  normalizedMajorCidr: string;
  majorNetworkAddress: string;
  majorBroadcastAddress: string;
  majorSubnetMask: string;
  majorWildcardMask: string;
  majorPrefix: number;
  majorTotalAddresses: number;
  majorUsableHosts: number;
  wasNormalized: boolean;
  totalRequestedHosts: number;
  totalAllocatedAddresses: number;
  totalAllocatedUsableHosts: number;
  totalFreeAddresses: number;
  allocatedPercent: number;
  hasOverflow: boolean;
  overflowCount: number;
}

export interface VlsmCalculationResult {
  valid: boolean;
  errorCode?: VlsmErrorCode;
  summary: VlsmSummary | null;
  subnets: AllocatedSubnet[];
  freeBlocks: FreeAddressBlock[];
}

export interface VlsmPreset {
  id: string;
  majorCidr: string;
  rfc3021PointToPoint?: boolean;
  subnets: Array<{ name: string; hosts: number }>;
}
