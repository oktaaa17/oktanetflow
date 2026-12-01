<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import {
  Disc3,
  Pause,
  Play,
  SkipForward,
  Square,
  Timer,
  Volume2,
  X,
} from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { useTourGuide } from "../../tour/composables/useTourGuide";
import { useStudyStudioI18n } from "../composables/useStudyStudioI18n";
import { useLofiPlayer } from "../lofi/useLofiPlayer";
import { useArticleTts } from "../tts/useArticleTts";

const isMounted = ref(false);
const dismissedTemporarily = ref(false);

const { locale, t } = useStudyStudioI18n();
const { isOpen: tourIsOpen } = useTourGuide();
const {
  currentTrack,
  isPlaying: lofiPlaying,
  timerRunning,
  timerFinished,
  formattedTimer,
  togglePlay,
  pause: pauseLofi,
  nextTrack,
  dismissBreakNotice,
} = useLofiPlayer();
const {
  status: ttsStatus,
  blocks: ttsBlocks,
  currentBlockIndex: ttsIdx,
  pauseOrResume: toggleTts,
  stop: stopTts,
} = useArticleTts();

const isVisible = computed(
  () =>
    isMounted.value &&
    !tourIsOpen.value &&
    !dismissedTemporarily.value &&
    (lofiPlaying.value || ttsStatus.value !== "idle" || timerRunning.value || timerFinished.value)
);

function stopAllAndHide() {
  pauseLofi();
  stopTts();
  dismissedTemporarily.value = true;
  setTimeout(() => {
    dismissedTemporarily.value = false;
  }, 400);
}

onMounted(() => {
  isMounted.value = true;
});
</script>

<template>
  <Teleport v-if="isVisible" to="body">
    <div
      class="vp-raw fixed bottom-4 right-4 z-[90] flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-xl border border-border bg-popover/95 px-3 py-2 text-xs text-popover-foreground shadow-xl backdrop-blur-md"
    >
      <template v-if="ttsStatus !== 'idle'">
        <Volume2 class="size-4 shrink-0 text-primary" />
        <div class="min-w-0 max-w-44">
          <p class="truncate font-medium text-foreground">{{ t.tts.dockLabel }}</p>
          <p class="font-mono text-[10px] text-muted-foreground">
            {{ t.tts.progressLabel(ttsIdx + 1, Math.max(1, ttsBlocks.length)) }}
          </p>
        </div>
        <Button size="icon-sm" variant="default" type="button" class="size-7" @click="toggleTts">
          <Pause v-if="ttsStatus === 'speaking'" class="size-3.5" />
          <Play v-else class="size-3.5" />
        </Button>
        <Button size="icon-sm" variant="ghost" type="button" class="size-7" @click="stopTts">
          <Square class="size-3.5" />
        </Button>
      </template>

      <template v-if="lofiPlaying || timerRunning || timerFinished">
        <div
          v-if="ttsStatus !== 'idle'"
          class="h-6 w-px bg-border"
        />
        <Disc3 :class="['size-4 shrink-0 text-primary', lofiPlaying ? 'animate-spin' : '']" />
        <div class="min-w-0 max-w-44">
          <p class="truncate font-medium text-foreground">
            {{
              timerFinished
                ? (locale === "en" ? "Break time · Hydrate!" : "Waktunya jeda · Minum air!")
                : currentTrack.title
            }}
          </p>
          <p v-if="timerRunning" class="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
            <Timer class="size-2.5" /> {{ formattedTimer }}
          </p>
        </div>
        <Button
          v-if="timerFinished"
          size="sm"
          variant="secondary"
          type="button"
          class="h-6 px-2 text-[10px]"
          @click="dismissBreakNotice"
        >
          OK
        </Button>
        <Button size="icon-sm" variant="outline" type="button" class="size-7" @click="togglePlay">
          <Pause v-if="lofiPlaying" class="size-3.5" />
          <Play v-else class="size-3.5" />
        </Button>
        <Button size="icon-sm" variant="ghost" type="button" class="size-7" @click="nextTrack">
          <SkipForward class="size-3.5" />
        </Button>
      </template>

      <Button
        size="icon-sm"
        variant="ghost"
        type="button"
        class="size-6 shrink-0 text-muted-foreground"
        :aria-label="t.tts.stopButton"
        @click="stopAllAndHide"
      >
        <X class="size-3.5" />
      </Button>
    </div>
  </Teleport>
</template>
