<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Compass, Layers, Map, RotateCcw, Sparkles } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { useTourGuide } from "../composables/useTourGuide";
import type { TourTrackId } from "../types";

const props = defineProps<{
  mode: "navbar" | "mobile-menu";
}>();

const {
  menuOpen,
  onVlsmPage,
  ui,
  startTour,
  jumpToVlsmTour,
  resetVisitedPrompts,
} = useTourGuide();

const wrapperRef = ref<HTMLElement | null>(null);

function closeMobileNavIfOpen() {
  if (typeof document === "undefined") return;
  const hamburger = document.querySelector<HTMLButtonElement>(
    ".VPNavBarHamburger.active"
  );
  hamburger?.click();
}

function launchTrack(track: TourTrackId) {
  if (props.mode === "mobile-menu") {
    closeMobileNavIfOpen();
    setTimeout(() => {
      startTour(track);
    }, 180);
    return;
  }
  startTour(track);
}

function handleJumpToVlsm() {
  if (props.mode === "mobile-menu") {
    closeMobileNavIfOpen();
    setTimeout(() => {
      void jumpToVlsmTour();
    }, 180);
    return;
  }
  void jumpToVlsmTour();
}

function handleResetTours() {
  if (props.mode === "mobile-menu") {
    closeMobileNavIfOpen();
    setTimeout(() => {
      resetVisitedPrompts();
    }, 180);
    return;
  }
  resetVisitedPrompts();
}

function handleDocumentClick(event: MouseEvent) {
  if (!menuOpen.value || props.mode !== "navbar") return;
  const target = event.target as Node | null;
  if (wrapperRef.value && target && !wrapperRef.value.contains(target)) {
    menuOpen.value = false;
  }
}

onMounted(() => {
  if (props.mode === "navbar") {
    document.addEventListener("click", handleDocumentClick);
  }
});

onBeforeUnmount(() => {
  if (props.mode === "navbar" && typeof document !== "undefined") {
    document.removeEventListener("click", handleDocumentClick);
  }
});
</script>

<template>
  <!-- Desktop / Tablet Navbar Slot -->
  <div
    v-if="mode === 'navbar'"
    ref="wrapperRef"
    class="vp-raw relative hidden md:flex items-center pl-2"
  >
    <Button
      variant="outline"
      size="sm"
      type="button"
      :aria-label="ui.launcherAria"
      :aria-expanded="menuOpen"
      class="h-8 gap-1.5 text-xs"
      @click="menuOpen = !menuOpen"
    >
      <Compass class="size-3.5 text-primary" />
      <span class="hidden lg:inline">{{ ui.launcherButton }}</span>
    </Button>

    <div
      v-if="menuOpen"
      role="menu"
      class="absolute right-0 top-[calc(100%+0.5rem)] z-[60] w-[min(19rem,calc(100vw-2rem))] max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-xl box-border"
    >
      <div class="min-w-0 break-words px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {{ ui.menuTitle }}
      </div>

      <button
        type="button"
        role="menuitem"
        class="tour-menu-item flex w-full min-w-0 items-start gap-2.5 rounded-lg text-left whitespace-normal transition-colors"
        @click="launchTrack('site')"
      >
        <Map class="mt-0.5 size-4 shrink-0 text-primary" />
        <span class="min-w-0 flex-1">
          <span class="block break-words text-xs font-medium text-foreground">{{ ui.siteTourLabel }}</span>
          <span class="block break-words [overflow-wrap:anywhere] text-[11px] leading-snug text-muted-foreground">{{ ui.siteTourDesc }}</span>
        </span>
      </button>

      <button
        type="button"
        role="menuitem"
        class="tour-menu-item flex w-full min-w-0 items-start gap-2.5 rounded-lg text-left whitespace-normal transition-colors"
        @click="launchTrack('page')"
      >
        <Layers class="mt-0.5 size-4 shrink-0 text-primary" />
        <span class="min-w-0 flex-1">
          <span class="block break-words text-xs font-medium text-foreground">
            {{ onVlsmPage ? ui.vlsmTourLabel : ui.pageTourLabel }}
          </span>
          <span class="block break-words [overflow-wrap:anywhere] text-[11px] leading-snug text-muted-foreground">
            {{ onVlsmPage ? ui.vlsmTourDesc : ui.pageTourDesc }}
          </span>
        </span>
      </button>

      <button
        v-if="!onVlsmPage"
        type="button"
        role="menuitem"
        class="tour-menu-item flex w-full min-w-0 items-start gap-2.5 rounded-lg text-left whitespace-normal transition-colors"
        @click="handleJumpToVlsm"
      >
        <Sparkles class="mt-0.5 size-4 shrink-0 text-primary" />
        <span class="min-w-0 flex-1">
          <span class="block break-words text-xs font-medium text-foreground">{{ ui.jumpToVlsmLabel }}</span>
          <span class="block break-words [overflow-wrap:anywhere] text-[11px] leading-snug text-muted-foreground">{{ ui.jumpToVlsmDesc }}</span>
        </span>
      </button>

      <div class="my-1 border-t border-border" />

      <button
        type="button"
        role="menuitem"
        class="tour-menu-item flex w-full min-w-0 items-center gap-2 rounded-lg text-left text-xs whitespace-normal text-muted-foreground transition-colors hover:text-foreground"
        @click="handleResetTours"
      >
        <RotateCcw class="size-3.5 shrink-0" />
        <span class="min-w-0 flex-1 break-words">{{ ui.resetTourHint }}</span>
      </button>
    </div>
  </div>

  <!-- Mobile Navigation Screen Slot -->
  <div v-else class="vp-raw mt-4 min-w-0 space-y-2 border-t border-border pt-4">
    <div class="flex min-w-0 items-center gap-2 px-1 text-xs font-semibold text-muted-foreground">
      <Compass class="size-3.5 shrink-0 text-primary" />
      <span class="min-w-0 break-words">{{ ui.menuTitle }}</span>
    </div>

    <div class="flex min-w-0 flex-col gap-2">
      <Button
        variant="outline"
        size="sm"
        type="button"
        class="w-full min-w-0 min-h-8 justify-start text-left whitespace-normal"
        @click="launchTrack('site')"
      >
        <Map class="size-3.5 shrink-0" />
        <span class="min-w-0 flex-1 break-words leading-snug">{{ ui.siteTourLabel }}</span>
      </Button>

      <Button
        variant="secondary"
        size="sm"
        type="button"
        class="w-full min-w-0 min-h-8 justify-start text-left whitespace-normal"
        @click="launchTrack('page')"
      >
        <Layers class="size-3.5 shrink-0" />
        <span class="min-w-0 flex-1 break-words leading-snug">{{ onVlsmPage ? ui.vlsmTourLabel : ui.pageTourLabel }}</span>
      </Button>

      <Button
        v-if="!onVlsmPage"
        variant="default"
        size="sm"
        type="button"
        class="w-full min-w-0 min-h-8 justify-start text-left whitespace-normal"
        @click="handleJumpToVlsm"
      >
        <Sparkles class="size-3.5 shrink-0" />
        <span class="min-w-0 flex-1 break-words leading-snug">{{ ui.jumpToVlsmLabel }}</span>
      </Button>
    </div>
  </div>
</template>

<style scoped>
.tour-menu-item {
  box-sizing: border-box;
  max-width: 100%;
  padding: 0.5rem 0.625rem;
}

.tour-menu-item:hover {
  background-color: var(--accent);
}
</style>
