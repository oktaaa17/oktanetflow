<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useData } from "vitepress";
import {
  createTopologyGraph,
  stepTopologyGraph,
  type TopologyGraphState,
} from "../utils/topologyGraph";

const { isDark } = useData();
const canvasRef = ref<HTMLCanvasElement | null>(null);

let rafId: number | null = null;
let graph: TopologyGraphState | null = null;
let lastTime = 0;
let pointer = { x: 0.5, y: 0.5, active: false };

function drawFrame(now: number) {
  const canvas = canvasRef.value;
  if (!canvas || !graph) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dt = lastTime > 0 ? (now - lastTime) / 1000 : 0.016;
  lastTime = now;
  stepTopologyGraph(graph, dt);

  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  const computedBrand =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--vp-c-brand-1")
      .trim() || (isDark.value ? "#a8b1ff" : "#3451b2");

  const lineAlpha = isDark.value ? 0.16 : 0.12;
  const nodeAlpha = isDark.value ? 0.34 : 0.28;

  const shiftX = pointer.active ? (pointer.x - 0.5) * 14 : 0;
  const shiftY = pointer.active ? (pointer.y - 0.5) * 10 : 0;

  ctx.lineWidth = 1;
  ctx.strokeStyle = computedBrand;

  for (const edge of graph.edges) {
    const a = graph.nodes[edge.from];
    const b = graph.nodes[edge.to];
    if (!a || !b) continue;
    ctx.globalAlpha = lineAlpha;
    ctx.beginPath();
    ctx.moveTo(a.x * width + shiftX, a.y * height + shiftY);
    ctx.lineTo(b.x * width + shiftX, b.y * height + shiftY);
    ctx.stroke();
  }

  for (const node of graph.nodes) {
    ctx.globalAlpha = nodeAlpha;
    ctx.fillStyle = computedBrand;
    ctx.beginPath();
    ctx.arc(
      node.x * width + shiftX,
      node.y * height + shiftY,
      node.radius,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  for (const packet of graph.packets) {
    const edge = graph.edges[packet.edgeIndex];
    if (!edge) continue;
    const a = graph.nodes[edge.from];
    const b = graph.nodes[edge.to];
    if (!a || !b) continue;
    const t = packet.reverse ? 1 - packet.progress : packet.progress;
    const px = (a.x + (b.x - a.x) * t) * width + shiftX;
    const py = (a.y + (b.y - a.y) * t) * height + shiftY;
    ctx.globalAlpha = isDark.value ? 0.72 : 0.58;
    ctx.fillStyle = computedBrand;
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  rafId = window.requestAnimationFrame(drawFrame);
}

function resizeCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const parent = canvas.parentElement;
  const rect = parent?.getBoundingClientRect();
  canvas.width = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
  canvas.height = Math.max(260, Math.floor(rect?.height ?? 440));
  graph = createTopologyGraph(canvas.width < 640 ? 12 : 22);
}

function handlePointerMove(event: MouseEvent) {
  if (typeof window === "undefined") return;
  pointer = {
    x: event.clientX / Math.max(1, window.innerWidth),
    y: event.clientY / Math.max(1, window.innerHeight),
    active: true,
  };
}

function handleVisibility() {
  if (typeof document === "undefined") return;
  if (document.hidden && rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  } else if (!document.hidden && rafId === null && shouldAnimate()) {
    lastTime = 0;
    rafId = window.requestAnimationFrame(drawFrame);
  }
}

function shouldAnimate(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

onMounted(() => {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  window.addEventListener("mousemove", handlePointerMove, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);

  if (shouldAnimate()) {
    rafId = window.requestAnimationFrame(drawFrame);
  } else {
    drawFrame(0);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }
});

onBeforeUnmount(() => {
  if (rafId !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(rafId);
  }
  if (typeof window !== "undefined") {
    window.removeEventListener("resize", resizeCanvas);
    window.removeEventListener("mousemove", handlePointerMove);
  }
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", handleVisibility);
  }
});
</script>

<template>
  <div
    class="pointer-events-none absolute inset-x-0 top-0 h-[500px] overflow-hidden opacity-90"
    aria-hidden="true"
  >
    <canvas
      ref="canvasRef"
      class="h-full w-full [mask-image:radial-gradient(ellipse_85%_80%_at_50%_40%,#000_55%,transparent_100%)]"
    />
  </div>
</template>
