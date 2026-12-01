<script setup lang="ts">
import { computed, ref } from "vue";
import { useData } from "vitepress";
import { ExternalLink, Link2, Play, Video } from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Input } from "@/.vitepress/theme/components/ui/input";
import {
  buildYoutubeEmbedUrl,
  buildYoutubeThumbUrl,
  buildYoutubeWatchUrl,
  extractYoutubeId,
} from "../utils/youtubeUrl";

const props = defineProps<{
  youtubeId?: string;
  externalUrl?: string;
  title: string;
  summary?: string;
  level?: string;
  durationLabel?: string;
}>();

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const isPlayingInline = ref(false);
const showUrlInput = ref(false);
const customInput = ref("");

const activeId = computed(() => {
  const custom = extractYoutubeId(customInput.value);
  if (custom) return custom;
  return extractYoutubeId(props.youtubeId);
});

const thumbSrc = computed(() =>
  activeId.value ? buildYoutubeThumbUrl(activeId.value) : null
);
const embedSrc = computed(() =>
  activeId.value ? buildYoutubeEmbedUrl(activeId.value) : null
);
const watchHref = computed(() =>
  activeId.value
    ? buildYoutubeWatchUrl(activeId.value)
    : (props.externalUrl ?? "https://www.youtube.com")
);

function startInlinePlay() {
  if (!activeId.value) return;
  isPlayingInline.value = true;
}
</script>

<template>
  <Card class="vp-raw min-w-0 gap-3 overflow-hidden p-3.5 transition-all hover:border-primary/50">
    <!-- 16:9 Stage -->
    <div class="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted/40">
      <iframe
        v-if="isPlayingInline && embedSrc"
        :src="embedSrc"
        :title="title"
        class="h-full w-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      />

      <button
        v-else-if="thumbSrc"
        type="button"
        class="group relative flex h-full w-full items-center justify-center overflow-hidden border-0 bg-transparent p-0"
        :aria-label="`${isEn ? 'Play video' : 'Putar video'}: ${title}`"
        @click="startInlinePlay"
      >
        <img
          :src="thumbSrc"
          :alt="title"
          loading="lazy"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span class="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" />
        <span class="relative flex size-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-110">
          <Play class="ml-0.5 size-5 fill-current" />
        </span>
      </button>

      <!-- Clean Fallback / Creator Slot View -->
      <div
        v-else
        class="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-muted/50 via-card to-muted/80 p-3 text-center"
      >
        <div class="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background/80 text-primary shadow-xs">
          <Video class="size-5" />
        </div>
        <p class="max-w-xs text-xs font-medium text-foreground">
          {{
            isEn
              ? "Curated Video Reference"
              : "Referensi Video Terkurasi"
          }}
        </p>
        <p class="max-w-xs text-[11px] leading-snug text-muted-foreground">
          {{
            isEn
              ? "Open vendor playlist below or paste a YouTube ID/URL to play inside this card."
              : "Buka referensi di YouTube atau tempel ID/URL YouTube untuk diputar langsung di kartu ini."
          }}
        </p>
      </div>
    </div>

    <!-- Card Metadata -->
    <div class="min-w-0 space-y-1.5">
      <div class="flex flex-wrap items-center gap-1.5">
        <Badge v-if="level" variant="secondary" class="text-[11px]">
          {{ level }}
        </Badge>
        <Badge v-if="durationLabel" variant="outline" class="font-mono text-[10px]">
          {{ durationLabel }}
        </Badge>
      </div>

      <h4 class="min-w-0 break-words text-sm font-semibold leading-snug text-foreground">
        {{ title }}
      </h4>

      <p v-if="summary" class="min-w-0 break-words text-xs leading-relaxed text-muted-foreground">
        {{ summary }}
      </p>
    </div>

    <!-- Custom Quick YouTube URL Loader -->
    <div v-if="showUrlInput" class="flex items-center gap-1.5">
      <Input
        v-model="customInput"
        type="text"
        :placeholder="isEn ? 'Paste YouTube URL or 11-char ID...' : 'Tempel URL atau ID YouTube...'"
        class="h-8 text-xs"
      />
      <Button
        v-if="activeId"
        size="sm"
        type="button"
        class="h-8 shrink-0 text-xs"
        @click="startInlinePlay"
      >
        <Play class="size-3.5" />
        {{ isEn ? "Play" : "Putar" }}
      </Button>
    </div>

    <!-- Actions -->
    <div class="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
      <a
        :href="watchHref"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        <ExternalLink class="size-3.5" />
        <span>{{ isEn ? "Watch on YouTube" : "Buka di YouTube" }}</span>
      </a>

      <Button
        variant="ghost"
        size="sm"
        type="button"
        class="h-7 gap-1 px-2 text-[11px] text-muted-foreground"
        @click="showUrlInput = !showUrlInput"
      >
        <Link2 class="size-3" />
        <span>{{ isEn ? "Embed URL" : "Sematkan URL" }}</span>
      </Button>
    </div>
  </Card>
</template>
