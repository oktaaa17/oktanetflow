<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { BookOpen, Disc3, Palette, SlidersHorizontal, Volume2 } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import AppearancePanel from "../../appearance/components/AppearancePanel.vue";
import QuickGlossaryPanel from "../../learning/components/QuickGlossaryPanel.vue";
import { useStudyStudioI18n } from "../composables/useStudyStudioI18n";
import { useLofiPlayer } from "../lofi/useLofiPlayer";
import LofiPanel from "../lofi/LofiPanel.vue";
import TtsPanel from "../tts/TtsPanel.vue";
import type { StudioTabId } from "../types";

const props = defineProps<{
  mode: "navbar" | "mobile-menu";
}>();

const { t } = useStudyStudioI18n();
const { isPlaying } = useLofiPlayer();

const open = ref(false);
const activeTab = ref<StudioTabId>("appearance");
const wrapperRef = ref<HTMLElement | null>(null);

function handleDocumentClick(event: MouseEvent) {
  if (!open.value || props.mode !== "navbar") return;
  const target = event.target as Node | null;
  if (wrapperRef.value && target && !wrapperRef.value.contains(target)) {
    open.value = false;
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
  <!-- Desktop Navbar Slot -->
  <div
    v-if="mode === 'navbar'"
    ref="wrapperRef"
    data-tour="study-studio-btn"
    class="vp-raw relative hidden md:flex items-center pl-2"
  >
    <Button
      variant="outline"
      size="sm"
      type="button"
      :aria-label="t.studioAria"
      :aria-expanded="open"
      class="h-8 gap-1.5 text-xs"
      @click="open = !open"
    >
      <SlidersHorizontal class="size-3.5 text-primary" />
      <span class="hidden xl:inline">{{ t.studioButton }}</span>
      <span
        v-if="isPlaying"
        class="size-1.5 rounded-full bg-emerald-500 animate-pulse"
      />
    </Button>

    <div
      v-if="open"
      role="dialog"
      :aria-label="t.studioAria"
      class="absolute right-0 top-[calc(100%+0.5rem)] z-[65] w-[min(22.5rem,calc(100vw-2rem))] max-h-[calc(100vh-5rem)] overflow-y-auto overflow-x-hidden whitespace-normal rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl box-border"
    >
      <!-- Tabs -->
      <div class="mb-3 grid grid-cols-4 gap-1 rounded-lg border border-border bg-muted/40 p-1">
        <button
          type="button"
          data-slot="okt-tab"
          :data-active="activeTab === 'appearance'"
          class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
          @click="activeTab = 'appearance'"
        >
          <Palette class="size-3 shrink-0" />
          <span class="truncate">{{ t.tabs.appearance }}</span>
        </button>

        <button
          type="button"
          data-slot="okt-tab"
          :data-active="activeTab === 'lofi'"
          class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
          @click="activeTab = 'lofi'"
        >
          <Disc3 class="size-3 shrink-0" />
          <span class="truncate">{{ t.tabs.lofi }}</span>
        </button>

        <button
          type="button"
          data-slot="okt-tab"
          :data-active="activeTab === 'tts'"
          class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
          @click="activeTab = 'tts'"
        >
          <Volume2 class="size-3 shrink-0" />
          <span class="truncate">{{ t.tabs.tts }}</span>
        </button>

        <button
          type="button"
          data-slot="okt-tab"
          :data-active="activeTab === 'glossary'"
          class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
          @click="activeTab = 'glossary'"
        >
          <BookOpen class="size-3 shrink-0" />
          <span class="truncate">{{ t.tabs.glossary }}</span>
        </button>
      </div>

      <AppearancePanel v-if="activeTab === 'appearance'" />
      <LofiPanel v-else-if="activeTab === 'lofi'" />
      <TtsPanel v-else-if="activeTab === 'tts'" />
      <QuickGlossaryPanel v-else />
    </div>
  </div>

  <!-- Mobile Nav Screen Section -->
  <div v-else class="vp-raw mt-4 min-w-0 space-y-3 whitespace-normal border-t border-border pt-4">
    <div class="flex items-center justify-between gap-2 px-1">
      <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <SlidersHorizontal class="size-3.5 text-primary" />
        {{ t.studioButton }}
      </span>
    </div>

    <div class="grid grid-cols-4 gap-1 rounded-lg border border-border bg-muted/40 p-1">
      <button
        type="button"
        data-slot="okt-tab"
        :data-active="activeTab === 'appearance'"
        class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
        @click="activeTab = 'appearance'"
      >
        <Palette class="size-3 shrink-0" />
        <span class="truncate">{{ t.tabs.appearance }}</span>
      </button>

      <button
        type="button"
        data-slot="okt-tab"
        :data-active="activeTab === 'lofi'"
        class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
        @click="activeTab = 'lofi'"
      >
        <Disc3 class="size-3 shrink-0" />
        <span class="truncate">{{ t.tabs.lofi }}</span>
      </button>

      <button
        type="button"
        data-slot="okt-tab"
        :data-active="activeTab === 'tts'"
        class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
        @click="activeTab = 'tts'"
      >
        <Volume2 class="size-3 shrink-0" />
        <span class="truncate">{{ t.tabs.tts }}</span>
      </button>

      <button
        type="button"
        data-slot="okt-tab"
        :data-active="activeTab === 'glossary'"
        class="inline-flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-[10px] font-medium transition-colors"
        @click="activeTab = 'glossary'"
      >
        <BookOpen class="size-3 shrink-0" />
        <span class="truncate">{{ t.tabs.glossary }}</span>
      </button>
    </div>

    <AppearancePanel v-if="activeTab === 'appearance'" />
    <LofiPanel v-else-if="activeTab === 'lofi'" />
    <TtsPanel v-else-if="activeTab === 'tts'" />
    <QuickGlossaryPanel v-else />
  </div>
</template>
