<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useRoute } from "vitepress";
import { useTourGuide } from "../composables/useTourGuide";
import type { PopoverLayout, RectBox } from "../types";
import {
  computePopoverLayout,
  computeSpotlightRect,
} from "../utils/spotlightGeometry";
import TourPopover from "./TourPopover.vue";

const route = useRoute();
const {
  isOpen,
  resolvedSteps,
  currentIndex,
  currentStep,
  currentCopy,
  isFirstStep,
  isLastStep,
  ui,
  closeTour,
  nextStep,
  prevStep,
  jumpToVlsmTour,
  evaluateRouteAutoLaunch,
} = useTourGuide();

const isMounted = ref(false);
const targetRect = ref<RectBox | null>(null);
const popoverRef = ref<InstanceType<typeof TourPopover> | null>(null);
const viewport = ref({ width: 1280, height: 800 });
const popoverSize = ref({ width: 384, height: 240 });

let settleTimer: ReturnType<typeof setTimeout> | null = null;
let routeTimer: ReturnType<typeof setTimeout> | null = null;

const spotlightRect = computed<RectBox | null>(() => {
  if (!targetRect.value) return null;
  return computeSpotlightRect(targetRect.value, 8);
});

const popoverLayout = computed<PopoverLayout>(() => {
  return computePopoverLayout(
    spotlightRect.value,
    viewport.value,
    popoverSize.value,
    16
  );
});

function measurePopoverCard() {
  const cardEl = popoverRef.value?.cardRef;
  if (cardEl && cardEl.offsetWidth > 0 && cardEl.offsetHeight > 0) {
    popoverSize.value = {
      width: cardEl.offsetWidth,
      height: cardEl.offsetHeight,
    };
  } else {
    popoverSize.value = {
      width: Math.min(400, Math.max(280, viewport.value.width - 32)),
      height: 240,
    };
  }
}

function measureActiveTarget() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  viewport.value = {
    width: window.innerWidth,
    height: window.innerHeight,
  };
  measurePopoverCard();

  if (!isOpen.value || !currentStep.value?.activeSelector) {
    targetRect.value = null;
    return;
  }

  const el = document.querySelector(currentStep.value.activeSelector);
  if (!el) {
    targetRect.value = null;
    return;
  }

  const rect = el.getBoundingClientRect();
  targetRect.value =
    rect.width > 0 && rect.height > 0
      ? {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        }
      : null;
}

async function scrollAndMeasureTarget() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!isOpen.value) return;

  await nextTick();
  const step = currentStep.value;
  if (step?.activeSelector && !step.fixedHeader) {
    const el = document.querySelector(step.activeSelector);
    if (el && !el.closest(".VPNavBar")) {
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    }
  }

  measureActiveTarget();
  await nextTick();
  measurePopoverCard();
  if (settleTimer) clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    measureActiveTarget();
  }, 280);
}

function handleKeydown(event: KeyboardEvent) {
  if (!isOpen.value) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeTour(true);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    nextStep();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    prevStep();
  }
}

watch(
  [isOpen, currentIndex, currentStep],
  () => {
    if (isOpen.value) {
      void scrollAndMeasureTarget();
    } else {
      targetRect.value = null;
    }
  },
  { flush: "post" }
);

watch(
  () => route.path,
  (newPath) => {
    if (!isMounted.value) return;
    if (routeTimer) clearTimeout(routeTimer);
    routeTimer = setTimeout(() => {
      evaluateRouteAutoLaunch(newPath);
    }, 380);
  }
);

onMounted(() => {
  isMounted.value = true;
  measureActiveTarget();

  window.addEventListener("resize", measureActiveTarget, { passive: true });
  window.addEventListener("scroll", measureActiveTarget, {
    passive: true,
    capture: true,
  });
  window.addEventListener("keydown", handleKeydown);

  routeTimer = setTimeout(() => {
    evaluateRouteAutoLaunch(route.path);
  }, 450);
});

onBeforeUnmount(() => {
  if (settleTimer) clearTimeout(settleTimer);
  if (routeTimer) clearTimeout(routeTimer);
  if (typeof window !== "undefined") {
    window.removeEventListener("resize", measureActiveTarget);
    window.removeEventListener("scroll", measureActiveTarget, { capture: true });
    window.removeEventListener("keydown", handleKeydown);
  }
});
</script>

<template>
  <Teleport v-if="isMounted && isOpen && currentStep && currentCopy" to="body">
    <div class="vp-raw fixed inset-0 z-[200]" aria-hidden="false">
      <!-- Click-blocking backdrop -->
      <div
        :class="[
          'fixed inset-0 z-[200] transition-colors duration-200',
          spotlightRect ? 'bg-transparent' : 'bg-zinc-950/42 backdrop-blur-[1.5px]',
        ]"
      />

      <!-- Cutout spotlight ring -->
      <div
        v-if="spotlightRect"
        class="tour-spotlight fixed z-[201] pointer-events-none rounded-xl border-2 border-primary"
        :style="{
          top: `${spotlightRect.top}px`,
          left: `${spotlightRect.left}px`,
          width: `${spotlightRect.width}px`,
          height: `${spotlightRect.height}px`,
        }"
      />

      <TourPopover
        ref="popoverRef"
        :copy="currentCopy"
        :ui="ui"
        :layout="popoverLayout"
        :step-index="currentIndex"
        :total-steps="resolvedSteps.length"
        :is-first="isFirstStep"
        :is-last="isLastStep"
        :has-jump-to-vlsm-cta="currentStep.hasJumpToVlsmCta"
        @prev="prevStep"
        @next="nextStep"
        @skip="closeTour(true)"
        @jump-to-vlsm="jumpToVlsmTour"
      />
    </div>
  </Teleport>
</template>

<style scoped>
.tour-spotlight {
  box-shadow: 0 0 0 9999px rgba(15, 17, 23, 0.45);
  transition:
    top 220ms cubic-bezier(0.22, 1, 0.36, 1),
    left 220ms cubic-bezier(0.22, 1, 0.36, 1),
    width 220ms cubic-bezier(0.22, 1, 0.36, 1),
    height 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
</style>
