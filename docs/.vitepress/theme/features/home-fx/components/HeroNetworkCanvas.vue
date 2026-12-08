<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useData } from "vitepress";
import { getCurrentSubdomain } from "@/.vitepress/shared/contentResolver";
import {
  createTopologyGraph,
  resolveHeroMotif,
  resolveMotionScale,
  stepTopologyGraph,
  type HeroMotifId,
  type TopologyGraphState,
} from "../utils/topologyGraph";

const { isDark } = useData();
const canvasRef = ref<HTMLCanvasElement | null>(null);
const motif: HeroMotifId = resolveHeroMotif(getCurrentSubdomain());

let rafId: number | null = null;
let graph: TopologyGraphState | null = null;
let lastTime = 0;
let elapsed = 0;
let pointer = { x: 0.5, y: 0.5, active: false };
let motionScale = 1;

function drawNetworkMesh(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dt: number,
  brand: string,
  shiftX: number,
  shiftY: number
) {
  if (!graph) return;
  stepTopologyGraph(graph, dt * motionScale);

  const lineAlpha = isDark.value ? 0.16 : 0.12;
  const nodeAlpha = isDark.value ? 0.34 : 0.28;

  ctx.lineWidth = 1;
  ctx.strokeStyle = brand;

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
    ctx.fillStyle = brand;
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
    ctx.fillStyle = brand;
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPortalConstellation(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  brand: string,
  shiftX: number,
  shiftY: number
) {
  const cx = width * 0.5 + shiftX;
  const cy = height * 0.44 + shiftY;
  const rx = Math.min(width * 0.3, 280);
  const ry = Math.min(height * 0.32, 130);

  ctx.strokeStyle = brand;
  ctx.fillStyle = brand;
  ctx.globalAlpha = isDark.value ? 0.16 : 0.12;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = isDark.value ? 0.42 : 0.32;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 6; i += 1) {
    const angle = elapsed * 0.18 + (i * Math.PI * 2) / 6;
    const nx = cx + Math.cos(angle) * rx;
    const ny = cy + Math.sin(angle) * ry;
    ctx.globalAlpha = isDark.value ? 0.18 : 0.14;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    ctx.globalAlpha = isDark.value ? 0.55 : 0.42;
    ctx.beginPath();
    ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSysMatrix(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  brand: string,
  shiftX: number,
  shiftY: number
) {
  const cols = width < 640 ? 10 : 18;
  const stepX = width / cols;
  ctx.strokeStyle = brand;
  ctx.fillStyle = brand;
  ctx.lineWidth = 1;

  for (let c = 0; c < cols; c += 1) {
    const x = c * stepX + stepX * 0.5 + shiftX * 0.6;
    ctx.globalAlpha = isDark.value ? 0.08 : 0.06;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();

    const offset = ((elapsed * (0.14 + (c % 5) * 0.03) + c * 0.23) % 1) * height;
    ctx.globalAlpha = isDark.value ? 0.48 : 0.36;
    ctx.fillRect(x - 1.5, offset + shiftY * 0.5, 3, 14);
  }
}

function drawHostCluster(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  brand: string,
  shiftX: number,
  shiftY: number
) {
  const cols = width < 640 ? 4 : 7;
  const rows = 3;
  const gapX = width / (cols + 1);
  const gapY = height / (rows + 1);
  ctx.strokeStyle = brand;
  ctx.fillStyle = brand;
  ctx.lineWidth = 1;

  for (let r = 1; r <= rows; r += 1) {
    const y = r * gapY + shiftY * 0.7;
    ctx.globalAlpha = isDark.value ? 0.12 : 0.09;
    ctx.beginPath();
    ctx.moveTo(gapX * 0.7, y);
    ctx.lineTo(width - gapX * 0.7, y);
    ctx.stroke();

    for (let c = 1; c <= cols; c += 1) {
      const x = c * gapX + shiftX * 0.7;
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.4 + c * 0.7 + r * 1.1);
      ctx.globalAlpha = (isDark.value ? 0.22 : 0.16) + pulse * 0.25;
      ctx.strokeRect(x - 12, y - 7, 24, 14);
      ctx.beginPath();
      ctx.arc(x - 5, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawDataPipeline(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  brand: string,
  shiftX: number,
  shiftY: number
) {
  const lanes = 4;
  ctx.strokeStyle = brand;
  ctx.fillStyle = brand;
  ctx.lineWidth = 1.2;
  for (let l = 1; l <= lanes; l += 1) {
    const y = (height / (lanes + 1)) * l + shiftY * 0.5;
    ctx.globalAlpha = isDark.value ? 0.13 : 0.1;
    ctx.beginPath();
    ctx.moveTo(width * 0.08, y);
    ctx.lineTo(width * 0.92, y);
    ctx.stroke();

    const p = ((elapsed * (0.16 + l * 0.03) + l * 0.21) % 1);
    const x = width * (0.08 + p * 0.84) + shiftX * 0.6;
    ctx.globalAlpha = isDark.value ? 0.52 : 0.4;
    ctx.fillRect(x - 6, y - 3, 12, 6);
  }
}

function drawWaveformOrPulse(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  brand: string,
  shiftX: number,
  shiftY: number,
  isFitness: boolean
) {
  const waves = isFitness ? 2 : 3;
  ctx.strokeStyle = brand;
  ctx.fillStyle = brand;
  ctx.lineWidth = 1.4;

  for (let w = 0; w < waves; w += 1) {
    ctx.globalAlpha = (isDark.value ? 0.24 : 0.18) - w * 0.04;
    ctx.beginPath();
    const baseY = height * (0.42 + w * 0.1) + shiftY * 0.5;
    for (let x = 0; x <= width; x += 12) {
      const phase = (x / width) * Math.PI * (isFitness ? 6 : 4) - elapsed * (1.2 + w * 0.3);
      const amp = isFitness
        ? Math.pow(Math.max(0, Math.sin(phase)), 3) * 28
        : Math.sin(phase + shiftX * 0.02) * (20 + w * 6);
      const y = baseY - amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawFrame(now: number) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dt = lastTime > 0 ? Math.min(0.1, (now - lastTime) / 1000) : 0.016;
  lastTime = now;
  elapsed += dt * motionScale;

  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  const computedBrand =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--vp-c-brand-1")
      .trim() || (isDark.value ? "#a8b1ff" : "#3451b2");

  const shiftX = pointer.active ? (pointer.x - 0.5) * 14 : 0;
  const shiftY = pointer.active ? (pointer.y - 0.5) * 10 : 0;

  if (motif === "network-mesh") {
    drawNetworkMesh(ctx, width, height, dt, computedBrand, shiftX, shiftY);
  } else if (motif === "portal-constellation") {
    drawPortalConstellation(ctx, width, height, computedBrand, shiftX, shiftY);
  } else if (motif === "sys-matrix") {
    drawSysMatrix(ctx, width, height, computedBrand, shiftX, shiftY);
  } else if (motif === "host-cluster") {
    drawHostCluster(ctx, width, height, computedBrand, shiftX, shiftY);
  } else if (motif === "data-pipeline") {
    drawDataPipeline(ctx, width, height, computedBrand, shiftX, shiftY);
  } else {
    drawWaveformOrPulse(
      ctx,
      width,
      height,
      computedBrand,
      shiftX,
      shiftY,
      motif === "fit-pulse"
    );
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
  if (motif === "network-mesh") {
    graph = createTopologyGraph(canvas.width < 640 ? 12 : 22);
  }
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
  } else if (!document.hidden && rafId === null) {
    lastTime = 0;
    rafId = window.requestAnimationFrame(drawFrame);
  }
}

onMounted(() => {
  motionScale = resolveMotionScale(
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  window.addEventListener("mousemove", handlePointerMove, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);

  rafId = window.requestAnimationFrame(drawFrame);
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
    :data-hero-motif="motif"
    class="pointer-events-none absolute inset-x-0 top-0 h-[500px] overflow-hidden opacity-90"
    aria-hidden="true"
  >
    <canvas
      ref="canvasRef"
      class="h-full w-full [mask-image:radial-gradient(ellipse_85%_80%_at_50%_40%,#000_55%,transparent_100%)]"
    />
  </div>
</template>
