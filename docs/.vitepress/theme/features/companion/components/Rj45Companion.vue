<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import { COMPANION_QUOTES } from "../data/companionQuotes";
import { useCompanion } from "../composables/useCompanion";
import {
  createInitialPatrolState,
  stepPatrolState,
} from "../utils/companionPhysics";

const DESKTOP_MIN_WIDTH = 960;

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const { prefs } = useCompanion();

const isMounted = ref(false);
const isDesktop = ref(false);
const patrol = ref(createInitialPatrolState(56));
const quoteIdx = ref(0);

let rafId: number | null = null;
let lastFrame = 0;

const activeQuote = computed(() => {
  const q = COMPANION_QUOTES[quoteIdx.value % COMPANION_QUOTES.length];
  return isEn.value ? q.en : q.id;
});

const bobOffset = computed(() =>
  patrol.value.mood === "walking"
    ? Math.abs(Math.sin(patrol.value.stridePhase)) * 3.5
    : 0
);

const leftFootOffset = computed(() =>
  patrol.value.mood === "walking"
    ? Math.sin(patrol.value.stridePhase) * 2.8
    : 0
);

const rightFootOffset = computed(() =>
  patrol.value.mood === "walking"
    ? -Math.sin(patrol.value.stridePhase) * 2.8
    : 0
);

const leftFootStrideX = computed(() =>
  patrol.value.mood === "walking"
    ? Math.cos(patrol.value.stridePhase) * 2.2
    : 0
);

const rightFootStrideX = computed(() =>
  patrol.value.mood === "walking"
    ? -Math.cos(patrol.value.stridePhase) * 2.2
    : 0
);

function updateViewportMode() {
  if (typeof window === "undefined") return;
  isDesktop.value = window.innerWidth >= DESKTOP_MIN_WIDTH;
}

function tick(now: number) {
  if (!isDesktop.value || !prefs.value.enabled) {
    rafId = null;
    return;
  }

  const dt = lastFrame > 0 ? (now - lastFrame) / 1000 : 0.016;
  lastFrame = now;

  const prevMood = patrol.value.mood;
  patrol.value = stepPatrolState(patrol.value, window.innerWidth, dt);
  if (prevMood !== "resting" && patrol.value.mood === "resting") {
    quoteIdx.value = (quoteIdx.value + 1) % COMPANION_QUOTES.length;
  }

  rafId = window.requestAnimationFrame(tick);
}

function syncLoop() {
  if (typeof window === "undefined") return;
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (
    isMounted.value &&
    isDesktop.value &&
    prefs.value.enabled &&
    !document.hidden
  ) {
    lastFrame = 0;
    rafId = window.requestAnimationFrame(tick);
  }
}

watch([isDesktop, () => prefs.value.enabled], () => {
  syncLoop();
});

function handleVisibility() {
  syncLoop();
}

onMounted(() => {
  isMounted.value = true;
  updateViewportMode();
  window.addEventListener("resize", updateViewportMode, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);
  syncLoop();
});

onBeforeUnmount(() => {
  if (rafId !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(rafId);
  }
  if (typeof window !== "undefined") {
    window.removeEventListener("resize", updateViewportMode);
  }
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", handleVisibility);
  }
});
</script>

<template>
  <Teleport v-if="isMounted && isDesktop && prefs.enabled" to="body">
    <div
      data-tour="rj45-companion"
      class="vp-raw rj45-rail pointer-events-none fixed inset-x-0 bottom-0 z-[70] h-28 select-none overflow-hidden"
      aria-hidden="true"
    >
      <div
        data-testid="rj45-sprite"
        class="absolute bottom-0 flex flex-col items-center will-change-transform"
        :style="{
          left: '0px',
          transform: `translate3d(${patrol.x.toFixed(1)}px, 0, 0)`,
        }"
      >
        <!-- Gentle Speech Bubble -->
        <div
          v-if="prefs.showBubbles && patrol.mood === 'resting'"
          class="mb-1 max-w-52 rounded-lg border border-border bg-popover/95 px-2.5 py-1 text-center text-[10px] font-medium leading-snug text-popover-foreground shadow-md backdrop-blur-xs"
        >
          {{ activeQuote }}
        </div>

        <!-- Cute Animated RJ-45 Buddy -->
        <div
          :style="{
            transform: `translateY(${(-bobOffset).toFixed(1)}px) scaleX(${patrol.direction})`,
          }"
        >
          <svg
            width="68"
            height="42"
            viewBox="0 0 68 42"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <!-- Coiled Ethernet patch tail -->
            <path
              d="M16 27 C9 27, 4 21, 7 15 C9 11, 2 10, 3 18"
              stroke="var(--vp-c-brand-1, #3451b2)"
              stroke-width="3"
              stroke-linecap="round"
              fill="none"
            />
            <!-- Strain-relief boot -->
            <rect
              x="14"
              y="18"
              width="12"
              height="14"
              rx="3"
              fill="var(--vp-c-brand-1, #3451b2)"
            />
            <!-- Translucent crystal RJ-45 body -->
            <rect
              x="24"
              y="11"
              width="32"
              height="24"
              rx="4"
              fill="var(--vp-c-bg-elv, #202127)"
              stroke="var(--vp-c-border, #3c3f44)"
              stroke-width="2"
            />
            <!-- Locking clip tab on top -->
            <path
              d="M27 11 L35 5 L41 8 L38 11"
              fill="var(--vp-c-bg-soft, #202127)"
              stroke="var(--vp-c-border, #3c3f44)"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
            <!-- Gold contacts at plug front -->
            <rect x="49" y="14" width="6" height="2" rx="0.5" fill="#fbbf24" />
            <rect x="49" y="18" width="6" height="2" rx="0.5" fill="#fbbf24" />
            <rect x="49" y="22" width="6" height="2" rx="0.5" fill="#fbbf24" />
            <rect x="49" y="26" width="6" height="2" rx="0.5" fill="#fbbf24" />
            <rect x="49" y="30" width="6" height="2" rx="0.5" fill="#fbbf24" />
            <!-- Link LED (Green) + Activity LED (Amber) -->
            <circle cx="30" cy="16" r="2.2" fill="#22c55e" />
            <circle
              cx="36"
              cy="16"
              r="2.2"
              :fill="patrol.mood === 'walking' ? '#f59e0b' : '#22c55e'"
            />
            <!-- Cute eyes -->
            <circle cx="34" cy="24" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
            <circle cx="43" cy="24" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
            <!-- Tiny smile -->
            <path
              d="M36 28 Q38.5 30.5 41 28"
              stroke="var(--vp-c-text-1, #dfdfd6)"
              stroke-width="1.6"
              stroke-linecap="round"
              fill="none"
            />
            <!-- Animated tiny walking legs touching bottom: 0 -->
            <line
              x1="31"
              y1="35"
              :x2="31 + leftFootStrideX"
              :y2="41 - Math.max(0, leftFootOffset)"
              stroke="var(--vp-c-text-1, #dfdfd6)"
              stroke-width="2.5"
              stroke-linecap="round"
            />
            <line
              x1="45"
              y1="35"
              :x2="45 + rightFootStrideX"
              :y2="41 - Math.max(0, rightFootOffset)"
              stroke="var(--vp-c-text-1, #dfdfd6)"
              stroke-width="2.5"
              stroke-linecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.rj45-rail {
  display: none;
}

@media (min-width: 960px) {
  .rj45-rail {
    display: block;
  }
}
</style>
