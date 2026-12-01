<script setup lang="ts">
import {
  CloudRain,
  Disc3,
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Timer,
  Volume2,
} from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { useStudyStudioI18n } from "../composables/useStudyStudioI18n";
import { useLofiPlayer } from "./useLofiPlayer";

const { locale, t } = useStudyStudioI18n();
const {
  tracks,
  currentTrackIndex,
  currentTrack,
  isPlaying,
  isShuffle,
  isLoop,
  mix,
  timerMinutes,
  timerRunning,
  timerFinished,
  formattedTimer,
  togglePlay,
  selectTrack,
  nextTrack,
  prevTrack,
  updateMix,
  toggleShuffle,
  toggleLoop,
  startTimer,
  pauseTimer,
  resetTimer,
  selectTimerMinutes,
  dismissBreakNotice,
} = useLofiPlayer();
</script>

<template>
  <div class="flex min-w-0 flex-col gap-3 text-xs">
    <!-- Now Playing Box -->
    <div class="rounded-lg border border-border bg-muted/30 p-3">
      <div class="flex items-start justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2.5">
          <div
            :class="[
              'flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary',
              isPlaying ? 'animate-pulse' : '',
            ]"
          >
            <Disc3 class="size-4" />
          </div>
          <div class="min-w-0">
            <p class="truncate font-semibold text-foreground">
              {{ currentTrack.title }}
            </p>
            <p class="truncate text-[11px] text-muted-foreground">
              {{ currentTrack.artist }} · {{ currentTrack.bpm }} BPM
            </p>
          </div>
        </div>
        <Badge variant="secondary" class="shrink-0 text-[10px]">
          {{ locale === "en" ? currentTrack.tag.en : currentTrack.tag.id }}
        </Badge>
      </div>

      <div class="mt-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            :class="isShuffle ? 'text-primary' : 'text-muted-foreground'"
            :aria-label="t.lofi.shuffle"
            @click="toggleShuffle"
          >
            <Shuffle class="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            :aria-label="t.lofi.prev"
            @click="prevTrack"
          >
            <SkipBack class="size-3.5" />
          </Button>
          <Button
            variant="default"
            size="sm"
            type="button"
            class="h-8 gap-1.5 px-3"
            @click="togglePlay"
          >
            <Pause v-if="isPlaying" class="size-3.5" />
            <Play v-else class="size-3.5" />
            <span>{{ isPlaying ? t.lofi.pause : t.lofi.play }}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            :aria-label="t.lofi.next"
            @click="nextTrack"
          >
            <SkipForward class="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            :class="isLoop ? 'text-primary' : 'text-muted-foreground'"
            :aria-label="t.lofi.loop"
            @click="toggleLoop"
          >
            <Repeat class="size-3.5" />
          </Button>
        </div>
      </div>
    </div>

    <!-- Ambient Mix Sliders -->
    <div class="space-y-2 rounded-lg border border-border bg-background/60 p-2.5">
      <label class="flex items-center gap-2 text-[11px] text-muted-foreground">
        <Volume2 class="size-3.5 shrink-0 text-primary" />
        <span class="w-20 shrink-0 truncate">{{ t.lofi.volume }}</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          :value="mix.masterVolume"
          class="h-1.5 flex-1 accent-primary"
          @input="updateMix({ masterVolume: Number(($event.target as HTMLInputElement).value) })"
        />
      </label>

      <label class="flex items-center gap-2 text-[11px] text-muted-foreground">
        <CloudRain class="size-3.5 shrink-0 text-sky-500" />
        <span class="w-20 shrink-0 truncate">{{ t.lofi.rain }}</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          :value="mix.rainLevel"
          class="h-1.5 flex-1 accent-primary"
          @input="updateMix({ rainLevel: Number(($event.target as HTMLInputElement).value) })"
        />
      </label>

      <label class="flex items-center gap-2 text-[11px] text-muted-foreground">
        <Disc3 class="size-3.5 shrink-0 text-amber-500" />
        <span class="w-20 shrink-0 truncate">{{ t.lofi.vinyl }}</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          :value="mix.vinylLevel"
          class="h-1.5 flex-1 accent-primary"
          @input="updateMix({ vinylLevel: Number(($event.target as HTMLInputElement).value) })"
        />
      </label>
    </div>

    <!-- Song List -->
    <div class="space-y-1">
      <div class="flex items-center gap-1.5 px-0.5 text-[11px] font-semibold text-muted-foreground">
        <Music class="size-3 text-primary" />
        <span>{{ t.lofi.playlistTitle }}</span>
      </div>

      <div class="flex max-h-36 flex-col gap-1 overflow-y-auto pr-0.5">
        <button
          v-for="(track, idx) in tracks"
          :key="track.id"
          type="button"
          data-slot="okt-choice"
          :data-active="idx === currentTrackIndex"
          class="flex w-full min-w-0 items-center justify-between gap-2 rounded-md text-left transition-colors"
          @click="selectTrack(idx)"
        >
          <span class="min-w-0 flex-1 truncate font-medium">{{ track.title }}</span>
          <span class="shrink-0 font-mono text-[10px]">{{ track.bpm }} BPM</span>
        </button>
      </div>
    </div>

    <!-- Pomodoro Focus Timer (Gentle 15m / 25m Pace) -->
    <div class="space-y-2 rounded-lg border border-border bg-muted/30 p-2.5">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <Timer class="size-3.5 text-primary" />
          <span class="text-[11px] text-muted-foreground">{{ t.lofi.pomodoro }}</span>
          <span class="font-mono text-xs font-semibold tabular-nums text-foreground">
            {{ formattedTimer }}
          </span>
        </div>
        <div class="flex items-center gap-1">
          <Button
            size="sm"
            :variant="timerMinutes === 15 ? 'default' : 'ghost'"
            type="button"
            class="h-5 px-1.5 font-mono text-[10px]"
            @click="selectTimerMinutes(15)"
          >
            15m
          </Button>
          <Button
            size="sm"
            :variant="timerMinutes === 25 ? 'default' : 'ghost'"
            type="button"
            class="h-5 px-1.5 font-mono text-[10px]"
            @click="selectTimerMinutes(25)"
          >
            25m
          </Button>
        </div>
      </div>

      <div class="flex items-center justify-between gap-1.5">
        <Button
          size="sm"
          variant="outline"
          type="button"
          class="h-7 flex-1 text-[11px]"
          @click="timerRunning ? pauseTimer() : startTimer()"
        >
          {{
            timerRunning
              ? t.lofi.pauseTimer
              : (locale === "en" ? `Start ${timerMinutes}m` : `Mulai ${timerMinutes}m`)
          }}
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          type="button"
          class="size-7"
          :aria-label="t.lofi.resetTimer"
          @click="resetTimer"
        >
          <RotateCcw class="size-3" />
        </Button>
      </div>

      <div
        v-if="timerFinished"
        class="flex items-center justify-between gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1.5 text-[10px] text-emerald-700 dark:text-emerald-300"
      >
        <span>
          {{
            locale === "en"
              ? "Calm break: stretch, hydrate & rest your eyes."
              : "Waktunya jeda santai: tarik napas & minum air."
          }}
        </span>
        <button
          type="button"
          class="shrink-0 font-semibold underline"
          @click="dismissBreakNotice"
        >
          OK
        </button>
      </div>
    </div>

    <p class="text-[10px] leading-snug text-muted-foreground">
      {{ t.lofi.synthNote }}
    </p>
  </div>
</template>
