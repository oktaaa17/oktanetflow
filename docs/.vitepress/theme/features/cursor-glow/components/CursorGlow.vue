<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { hasSettled, stepFollow, type FollowPoint } from "../utils/cursorFollow";

/**
 * Soft background "shadow" that trails the cursor.
 * Color comes purely from CSS theme tokens (--vp-c-brand-1), so it follows the
 * selected theme preset and light/dark mode without any JS color handling.
 */
const glowRef = ref<HTMLDivElement | null>(null);
const enabled = ref(false);
const visible = ref(false);

let target: FollowPoint = { x: 0, y: 0 };
let current: FollowPoint = { x: 0, y: 0 };
let rafId: number | null = null;
let lastTime = 0;
let smoothing = 0.12;

function render() {
  const el = glowRef.value;
  if (el) {
    el.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
  }
}

function tick(now: number) {
  const dt = lastTime > 0 ? (now - lastTime) / 1000 : 0.016;
  lastTime = now;
  current = stepFollow(current, target, dt, smoothing);
  render();

  if (hasSettled(current, target)) {
    current = { ...target };
    render();
    rafId = null;
    lastTime = 0;
    return;
  }
  rafId = window.requestAnimationFrame(tick);
}

function handlePointerMove(event: PointerEvent) {
  if (event.pointerType !== "mouse") return;
  target = { x: event.clientX, y: event.clientY };
  if (!visible.value) {
    // Appear at the cursor instead of sliding in from the corner.
    current = { ...target };
    render();
    visible.value = true;
  }
  if (rafId === null) rafId = window.requestAnimationFrame(tick);
}

function handlePointerLeave() {
  visible.value = false;
}

onMounted(() => {
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  if (!finePointer) return;
  enabled.value = true;

  // Reduced motion: keep the glow but drop the trailing lag.
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  smoothing = reduced ? 1 : 0.12;

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", handlePointerLeave);
  window.addEventListener("blur", handlePointerLeave);
});

onBeforeUnmount(() => {
  if (rafId !== null) window.cancelAnimationFrame(rafId);
  window.removeEventListener("pointermove", handlePointerMove);
  document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
  window.removeEventListener("blur", handlePointerLeave);
});
</script>

<template>
  <div
    v-if="enabled"
    ref="glowRef"
    class="okt-cursor-glow"
    :class="{ 'is-visible': visible }"
    aria-hidden="true"
  />
</template>

<style scoped>
.okt-cursor-glow {
  --okt-glow-strength: 16%;
  position: fixed;
  top: 0;
  left: 0;
  z-index: -1;
  width: 560px;
  height: 560px;
  border-radius: 9999px;
  pointer-events: none;
  background: radial-gradient(
    circle at center,
    color-mix(in oklab, var(--vp-c-brand-1) var(--okt-glow-strength), transparent) 0%,
    color-mix(in oklab, var(--vp-c-brand-2, var(--vp-c-brand-1)) calc(var(--okt-glow-strength) / 2), transparent) 35%,
    transparent 70%
  );
  opacity: 0;
  transition: opacity 320ms ease;
  will-change: transform;
}

:global(.dark) .okt-cursor-glow {
  --okt-glow-strength: 22%;
}

.okt-cursor-glow.is-visible {
  opacity: 1;
}

@media print {
  .okt-cursor-glow {
    display: none;
  }
}
</style>
