<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import { getQuotesForPet } from "../data/companionQuotes";
import { useCompanion } from "../composables/useCompanion";
import {
  SPRITE_WIDTH,
  createInitialPatrolState,
  resolveBubbleAlign,
  stepPatrolState,
} from "../utils/companionPhysics";
import CompanionSprite from "./CompanionSprite.vue";

const DESKTOP_MIN_WIDTH = 960;

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const { prefs } = useCompanion();

const isMounted = ref(false);
const isDesktop = ref(false);
const patrol = ref(createInitialPatrolState(56));
const quoteIdx = ref(0);
const viewportWidth = ref(1280);

let rafId: number | null = null;
let lastFrame = 0;

const bubbleAlign = computed(() =>
  resolveBubbleAlign(patrol.value.x, viewportWidth.value)
);

const activeQuotes = computed(() => getQuotesForPet(prefs.value.pet));

const activeQuote = computed(() => {
  const list = activeQuotes.value;
  const q = list[quoteIdx.value % list.length];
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
  viewportWidth.value = window.innerWidth;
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
    quoteIdx.value = (quoteIdx.value + 1) % activeQuotes.value.length;
  }

  rafId = window.requestAnimationFrame(tick);
}

watch(
  () => prefs.value.pet,
  () => {
    quoteIdx.value = 0;
  }
);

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
        class="absolute bottom-0 left-0 will-change-transform"
        :style="{
          width: `${SPRITE_WIDTH}px`,
          transform: `translate3d(${patrol.x.toFixed(1)}px, 0, 0)`,
        }"
      >
        <!-- Gentle Speech Bubble: absolutely positioned so it never resizes
             the sprite box (that resize used to make the sprite jump). -->
        <Transition name="rj45-bubble">
          <div
            v-if="prefs.showBubbles && patrol.mood === 'resting'"
            :class="[
              'absolute bottom-full mb-1 w-max max-w-52 rounded-lg border border-border bg-popover/95 px-2.5 py-1 text-center text-[10px] font-medium leading-snug text-popover-foreground shadow-md backdrop-blur-xs',
              bubbleAlign === 'start' && 'left-0',
              bubbleAlign === 'center' && 'left-1/2 -translate-x-1/2',
              bubbleAlign === 'end' && 'right-0',
            ]"
          >
            {{ activeQuote }}
          </div>
        </Transition>

        <!-- Cute Animated Network Buddy -->
        <div
          :style="{
            transform: `translateY(${(-bobOffset).toFixed(1)}px) scaleX(${patrol.direction})`,
          }"
        >
          <CompanionSprite
            :pet="prefs.pet"
            :mood="patrol.mood"
            :left-foot-stride-x="leftFootStrideX"
            :right-foot-stride-x="rightFootStrideX"
            :left-foot-offset="leftFootOffset"
            :right-foot-offset="rightFootOffset"
          />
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

/* Opacity-only fade: never animate layout, so the sprite stays put. */
.rj45-bubble-enter-active,
.rj45-bubble-leave-active {
  transition: opacity 180ms ease;
}

.rj45-bubble-enter-from,
.rj45-bubble-leave-to {
  opacity: 0;
}
</style>
