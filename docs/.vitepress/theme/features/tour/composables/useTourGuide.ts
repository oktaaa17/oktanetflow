import { computed, nextTick, ref } from "vue";
import { useRoute, useRouter } from "vitepress";
import { TOUR_STEPS } from "../data/tourTracks";
import type { ResolvedTourStep, TourTrackId } from "../types";
import {
  getAutoLaunchContext,
  getVlsmRouteForLocale,
  isVlsmRoute,
  resolveStepsForContext,
} from "../utils/tourPlanner";
import {
  markTourSeen,
  readTourSeenMap,
  resetTourStorage,
} from "../utils/tourStorage";
import { useTourI18n } from "./useTourI18n";

// Shared singleton reactive state across Layout slots (navbar, mobile menu, overlay)
const isOpen = ref(false);
const activeTrack = ref<TourTrackId>("site");
const resolvedSteps = ref<ResolvedTourStep[]>([]);
const currentIndex = ref(0);
const menuOpen = ref(false);
const pendingAutoStartTrack = ref<TourTrackId | null>(null);

function isDomElementVisible(selector: string): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  const el = document.querySelector(selector);
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

export function useTourGuide() {
  const route = useRoute();
  const router = useRouter();
  const { locale, ui } = useTourI18n();

  const onVlsmPage = computed(() => isVlsmRoute(route.path));

  const currentStep = computed<ResolvedTourStep | null>(
    () => resolvedSteps.value[currentIndex.value] ?? null
  );

  const currentCopy = computed(() => {
    const step = currentStep.value;
    if (!step) return null;
    return step.copy[locale.value];
  });

  const isFirstStep = computed(() => currentIndex.value === 0);
  const isLastStep = computed(
    () =>
      resolvedSteps.value.length > 0 &&
      currentIndex.value >= resolvedSteps.value.length - 1
  );

  function refreshStepsForTrack(track: TourTrackId, routePath = route.path) {
    const steps = resolveStepsForContext(
      TOUR_STEPS,
      track,
      routePath,
      isDomElementVisible
    );
    resolvedSteps.value = steps;
    return steps;
  }

  function startTour(track: TourTrackId, routePath = route.path) {
    menuOpen.value = false;
    const steps = refreshStepsForTrack(track, routePath);
    if (steps.length === 0) return;
    activeTrack.value = track;
    currentIndex.value = 0;
    isOpen.value = true;
  }

  function persistCurrentTrackSeen() {
    if (activeTrack.value === "site") {
      markTourSeen("site");
    } else if (isVlsmRoute(route.path)) {
      markTourSeen("vlsm");
    }
  }

  function closeTour(markSeen = true) {
    if (markSeen) {
      persistCurrentTrackSeen();
    }
    isOpen.value = false;
    menuOpen.value = false;
  }

  function nextStep() {
    if (isLastStep.value) {
      closeTour(true);
      return;
    }
    currentIndex.value += 1;
  }

  function prevStep() {
    if (currentIndex.value > 0) {
      currentIndex.value -= 1;
    }
  }

  async function jumpToVlsmTour() {
    persistCurrentTrackSeen();
    isOpen.value = false;
    menuOpen.value = false;

    const target = getVlsmRouteForLocale(locale.value);
    if (isVlsmRoute(route.path)) {
      await nextTick();
      startTour("page", route.path);
      return;
    }

    pendingAutoStartTrack.value = "page";
    await router.go(target);
  }

  function evaluateRouteAutoLaunch(routePath: string) {
    if (pendingAutoStartTrack.value) {
      const queued = pendingAutoStartTrack.value;
      pendingAutoStartTrack.value = null;
      startTour(queued, routePath);
      return;
    }

    if (isOpen.value) {
      // Keep tour clean across unexpected route transitions
      isOpen.value = false;
    }

    const seenMap = readTourSeenMap();
    const autoTrack = getAutoLaunchContext(routePath, seenMap);
    if (!autoTrack) return;

    startTour(autoTrack === "vlsm" ? "page" : "site", routePath);
  }

  function resetVisitedPrompts() {
    resetTourStorage();
    menuOpen.value = false;
    startTour(isVlsmRoute(route.path) ? "page" : "site", route.path);
  }

  return {
    isOpen,
    menuOpen,
    activeTrack,
    resolvedSteps,
    currentIndex,
    currentStep,
    currentCopy,
    isFirstStep,
    isLastStep,
    onVlsmPage,
    locale,
    ui,
    startTour,
    closeTour,
    nextStep,
    prevStep,
    jumpToVlsmTour,
    evaluateRouteAutoLaunch,
    resetVisitedPrompts,
  };
}
