import type { SubdomainKey } from "@/.vitepress/shared/subdomains";

export type HeroMotifId =
  | "network-mesh"
  | "portal-constellation"
  | "sys-matrix"
  | "host-cluster"
  | "data-pipeline"
  | "edit-waveform"
  | "fit-pulse";

const HERO_MOTIF_BY_FIELD: Record<SubdomainKey, HeroMotifId> = {
  net: "network-mesh",
  root: "portal-constellation",
  sys: "sys-matrix",
  host: "host-cluster",
  data: "data-pipeline",
  edit: "edit-waveform",
  fit: "fit-pulse",
};

export function resolveHeroMotif(site: SubdomainKey = "net"): HeroMotifId {
  return HERO_MOTIF_BY_FIELD[site] ?? "network-mesh";
}

export interface TopologyNode {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export interface TopologyEdge {
  from: number;
  to: number;
}

export interface PacketPulse {
  edgeIndex: number;
  progress: number;
  speed: number;
  reverse: boolean;
}

export interface TopologyGraphState {
  nodes: TopologyNode[];
  edges: TopologyEdge[];
  packets: PacketPulse[];
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createTopologyGraph(nodeCount = 22): TopologyGraphState {
  const clampedCount = Math.max(6, Math.min(40, Math.floor(nodeCount)));
  const nodes: TopologyNode[] = [];

  for (let i = 0; i < clampedCount; i += 1) {
    const angle = (i / clampedCount) * Math.PI * 2;
    const x = 0.08 + 0.84 * seededUnit(i * 3 + 1);
    const y = 0.1 + 0.8 * seededUnit(i * 7 + 2);
    nodes.push({
      id: i,
      x,
      y,
      vx: Math.cos(angle) * 0.015,
      vy: Math.sin(angle) * 0.015,
      radius: 2 + Math.floor(seededUnit(i + 11) * 2.5),
    });
  }

  const edges: TopologyEdge[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    let connections = 0;
    for (let j = i + 1; j < nodes.length && connections < 2; j += 1) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.34) {
        edges.push({ from: i, to: j });
        connections += 1;
      }
    }
    if (connections === 0 && nodes.length > 1) {
      edges.push({ from: i, to: (i + 1) % nodes.length });
    }
  }

  const packets: PacketPulse[] = edges.map((_, idx) => ({
    edgeIndex: idx,
    progress: seededUnit(idx * 5 + 3),
    speed: 0.22 + seededUnit(idx * 9 + 4) * 0.25,
    reverse: idx % 2 === 1,
  }));

  return { nodes, edges, packets };
}

/** Speed multiplier for the hero canvas. Reduced motion slows it, never freezes it. */
export const REDUCED_MOTION_SCALE = 0.35;

export function resolveMotionScale(prefersReducedMotion: boolean): number {
  return prefersReducedMotion ? REDUCED_MOTION_SCALE : 1;
}

export function stepTopologyGraph(
  state: TopologyGraphState,
  dtSeconds: number
): void {
  const dt = Math.max(0, Math.min(0.1, dtSeconds));
  for (const node of state.nodes) {
    node.x += node.vx * dt;
    node.y += node.vy * dt;

    if (node.x < 0.04) {
      node.x = 0.04;
      node.vx = Math.abs(node.vx);
    } else if (node.x > 0.96) {
      node.x = 0.96;
      node.vx = -Math.abs(node.vx);
    }

    if (node.y < 0.06) {
      node.y = 0.06;
      node.vy = Math.abs(node.vy);
    } else if (node.y > 0.94) {
      node.y = 0.94;
      node.vy = -Math.abs(node.vy);
    }
  }

  for (const packet of state.packets) {
    packet.progress = (packet.progress + packet.speed * dt) % 1;
  }
}
