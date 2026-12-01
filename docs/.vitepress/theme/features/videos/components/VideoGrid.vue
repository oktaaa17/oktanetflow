<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { Youtube } from "lucide-vue-next";
import { VIDEO_CATALOG } from "../data/videoCatalog";
import type { VideoTrackKey } from "../types";
import VideoCard from "./VideoCard.vue";

const props = defineProps<{
  track: VideoTrackKey;
}>();

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const entries = computed(() => VIDEO_CATALOG[props.track] ?? []);
</script>

<template>
  <section
    v-if="entries.length > 0"
    data-tour="video-guide-cards"
    class="vp-raw my-6 space-y-3"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="flex size-7 items-center justify-center rounded-lg border border-border bg-card text-red-500">
          <Youtube class="size-4" />
        </span>
        <div>
          <h3 class="text-sm font-semibold text-foreground">
            {{ isEn ? "Video Guide & Lab Walkthrough" : "Kartu Video Panduan & Praktikum" }}
          </h3>
          <p class="text-[11px] text-muted-foreground">
            {{
              isEn
                ? "Visual overview resources matched to this learning track."
                : "Referensi video terkurasi sesuai modul pembelajaran dan praktikum ini."
            }}
          </p>
        </div>
      </div>
    </div>

    <div
      :class="[
        'grid gap-4',
        entries.length === 1 ? 'grid-cols-1 max-w-xl' : 'grid-cols-1 md:grid-cols-2',
      ]"
    >
      <VideoCard
        v-for="item in entries"
        :key="item.id"
        :youtube-id="item.youtubeId"
        :external-url="item.externalUrl"
        :title="isEn ? item.title.en : item.title.id"
        :summary="isEn ? item.summary.en : item.summary.id"
        :level="isEn ? item.level.en : item.level.id"
        :duration-label="item.durationLabel"
      />
    </div>
  </section>
</template>
