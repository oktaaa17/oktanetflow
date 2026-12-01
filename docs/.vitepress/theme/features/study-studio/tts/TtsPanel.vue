<script setup lang="ts">
import { computed } from "vue";
import { Pause, Play, SkipBack, SkipForward, Square, Volume2 } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { useStudyStudioI18n } from "../composables/useStudyStudioI18n";
import { useArticleTts } from "./useArticleTts";

const { locale, t } = useStudyStudioI18n();
const {
  status,
  blocks,
  currentBlockIndex,
  rate,
  skipCodeBlocks,
  availableVoices,
  preferredVoiceName,
  isSupported,
  pauseOrResume,
  stop,
  nextBlock,
  prevBlock,
  setRate,
  setPreferredVoice,
  toggleSkipCodeBlocks,
} = useArticleTts();

const filteredVoices = computed(() => {
  const prefix = locale.value === "id" ? "id" : "en";
  const matching = availableVoices.value.filter((v) =>
    v.lang.toLowerCase().startsWith(prefix)
  );
  return matching.length > 0 ? matching : availableVoices.value.slice(0, 10);
});

const speedPresets = [0.85, 1.0, 1.25, 1.5];
</script>

<template>
  <div class="flex min-w-0 flex-col gap-3 text-xs">
    <div v-if="!isSupported" class="rounded-lg border border-border bg-muted/30 p-3 text-muted-foreground">
      {{ t.tts.unsupported }}
    </div>

    <template v-else>
      <div class="rounded-lg border border-border bg-muted/30 p-3 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Volume2 class="size-3.5 text-primary" />
            {{ t.tts.heading }}
          </span>
          <span
            v-if="status !== 'idle' && blocks.length > 0"
            class="font-mono text-[11px] tabular-nums text-muted-foreground"
          >
            {{ t.tts.progressLabel(currentBlockIndex + 1, blocks.length) }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <Button
            variant="default"
            size="sm"
            type="button"
            class="h-8 gap-1.5"
            @click="pauseOrResume"
          >
            <Pause v-if="status === 'speaking'" class="size-3.5" />
            <Play v-else class="size-3.5" />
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
            v-if="status !== 'idle'"
            variant="outline"
            size="icon-sm"
            type="button"
            :aria-label="t.tts.prevPara"
            @click="prevBlock"
          >
            <SkipBack class="size-3.5" />
          </Button>

          <Button
            v-if="status !== 'idle'"
            variant="outline"
            size="icon-sm"
            type="button"
            :aria-label="t.tts.nextPara"
            @click="nextBlock"
          >
            <SkipForward class="size-3.5" />
          </Button>

          <Button
            v-if="status !== 'idle'"
            variant="ghost"
            size="icon-sm"
            type="button"
            :aria-label="t.tts.stopButton"
            @click="stop"
          >
            <Square class="size-3.5" />
          </Button>
        </div>
      </div>

      <!-- Speed -->
      <div class="space-y-1">
        <span class="text-[11px] font-medium text-muted-foreground">
          {{ t.tts.speedLabel }}
        </span>
        <div class="grid grid-cols-4 gap-1">
          <Button
            v-for="spd in speedPresets"
            :key="spd"
            size="sm"
            :variant="Math.abs(rate - spd) < 0.05 ? 'default' : 'outline'"
            type="button"
            class="h-7 px-1 text-[11px]"
            @click="setRate(spd)"
          >
            {{ spd }}x
          </Button>
        </div>
      </div>

      <!-- Voice selector -->
      <label class="space-y-1">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ t.tts.voiceLabel }}
        </span>
        <select
          :value="preferredVoiceName"
          class="h-8 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground"
          @change="setPreferredVoice(($event.target as HTMLSelectElement).value)"
        >
          <option value="">{{ t.tts.autoVoice }}</option>
          <option
            v-for="voice in filteredVoices"
            :key="voice.name"
            :value="voice.name"
          >
            {{ voice.name }} ({{ voice.lang }})
          </option>
        </select>
      </label>

      <!-- Skip CLI code block toggle -->
      <label class="flex cursor-pointer items-center gap-2 text-[11px] text-muted-foreground">
        <input
          type="checkbox"
          :checked="skipCodeBlocks"
          class="size-3.5 rounded border-border accent-primary"
          @change="toggleSkipCodeBlocks"
        />
        <span>{{ t.tts.skipCodeLabel }}</span>
      </label>
    </template>
  </div>
</template>
