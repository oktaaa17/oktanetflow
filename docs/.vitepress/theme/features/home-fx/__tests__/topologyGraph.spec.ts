import { describe, expect, it } from "vitest";
import { createTopologyGraph, stepTopologyGraph } from "../utils/topologyGraph";

describe("home topology animation graph", () => {
  it("generates bounded normalized nodes, connected edges, and packets", () => {
    const graph = createTopologyGraph(18);
    expect(graph.nodes.length).toBe(18);
    expect(graph.edges.length).toBeGreaterThanOrEqual(18);
    expect(graph.packets.length).toBe(graph.edges.length);

    for (const node of graph.nodes) {
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.x).toBeLessThanOrEqual(1);
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.y).toBeLessThanOrEqual(1);
    }
  });

  it("advances packets and keeps nodes inside safe normalized bounds on step", () => {
    const graph = createTopologyGraph(12);
    const initialProgress = graph.packets[0].progress;
    stepTopologyGraph(graph, 0.05);

    expect(graph.packets[0].progress).not.toBe(initialProgress);
    expect(graph.packets[0].progress).toBeGreaterThanOrEqual(0);
    expect(graph.packets[0].progress).toBeLessThan(1);

    for (const node of graph.nodes) {
      expect(node.x).toBeGreaterThanOrEqual(0.04);
      expect(node.x).toBeLessThanOrEqual(0.96);
      expect(node.y).toBeGreaterThanOrEqual(0.06);
      expect(node.y).toBeLessThanOrEqual(0.94);
    }
  });
});
