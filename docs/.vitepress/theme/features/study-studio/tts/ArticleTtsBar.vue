<script setup lang="ts">
import { computed, watch } from "vue";
import { useData, useRoute } from "vitepress";
import { Pause, Play, SkipBack, SkipForward, Square, Volume2 } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { useStudyStudioI18n } from "../composables/useStudyStudioI18n";
import { useArticleTts } from "./useArticleTts";

const { frontmatter } = useData();
const route = useRoute();
const { t } = useStudyStudioI18n();
const {
  status,
  blocks,
  currentBlockIndex,
  rate,
  isSupported,
  pauseOrResume,
  stop,
  nextBlock,
  prevBlock,
  setRate,
} = useArticleTts();

const isDocPage = computed(() => frontmatter.value.layout !== "home");

watch(
  () => route.path,
  () => {
    stop();
  }
);

function cycleSpeed() {
  const speeds = [1.0, 1.25, 1.5, 0.85];
  const idx = speeds.findIndex((s) => Math.abs(s - rate.value) < 0.05);
  const next = speeds[(idx + 1) % speeds.length];
  setRate(next);
}
</script>

<template>
  <div
    v-if="isDocPage && isSupported"
    data-tour="tts-reader-bar"
    class="vp-raw mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card/85 px-3 py-2 text-xs shadow-2xs"
  >
    <div class="flex min-w-0 items-center gap-2">
      <Volume2 class="size-3.5 shrink-0 text-primary" />
      <span class="font-medium text-foreground">{{ t.tts.heading }}</span>
      <span
        v-if="status !== 'idle' && blocks.length > 0"
        class="font-mono text-[11px] tabular-nums text-muted-foreground"
      >
        · {{ t.tts.progressLabel(currentBlockIndex + 1, blocks.length) }}
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <Button
        variant="outline"
        size="sm"
        type="button"
        class="h-7 gap-1.5 px-2.5 text-[11px]"
        @click="pauseOrResume"
      >
        <Pause v-if="status === 'speaking'" class="size-3" />
        <Play v-else class="size-3" />
        <span>
          {{
            status === "speaking"
              ? t.tts.pauseButton
              : status === "paused"
                ? t.tts.resumeButton
                : t.tts.listenButton
          }}
        </span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        type="button"
        class="h-7 px-2 font-mono text-[11px]"
        @click="cycleSpeed"
      >
        {{ rate }}x
      </Button>

      <template v-if="status !== 'idle'">
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          class="size-7"
          :aria-label="t.tts.prevPara"
          @click="prevBlock"
        >
          <SkipBack class="size-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          class="size-7"
          :aria-label="t.tts.nextPara"
          @click="nextBlock"
        >
          <SkipForward class="size-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          class="size-7"
          :aria-label="t.tts.stopButton"
          @click="stop"
        >
          <Square class="size-3" />
        </Button>
      </template>
    </div>
  </div>
</template>
