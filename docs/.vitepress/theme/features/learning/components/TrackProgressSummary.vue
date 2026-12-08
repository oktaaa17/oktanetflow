<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { Award } from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { useLabProgress } from "../composables/useLabProgress";
import { getLearningTracks, type LearningTrackId } from "../data/trackRegistry";

const props = defineProps<{
  track: LearningTrackId;
}>();

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const { trackSummary } = useLabProgress();
const stats = computed(() => trackSummary(props.track));
const meta = computed(() => getLearningTracks()[props.track]);
</script>

<template>
  <Card v-if="meta" class="vp-raw my-4 gap-2.5 p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Award class="size-4 text-primary" />
        <span class="text-xs font-semibold text-foreground">
          {{
            isEn
              ? `${meta.title.en} Lab Progress`
              : `Progres Praktikum ${meta.title.id}`
          }}
        </span>
      </div>
      <Badge :variant="stats.percent === 100 ? 'success' : 'secondary'" class="font-mono text-[11px]">
        {{ stats.completed }} / {{ stats.total }} ({{ stats.percent }}%)
      </Badge>
    </div>

    <div class="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        class="h-full rounded-full bg-primary transition-all duration-300"
        :style="{ width: `${stats.percent}%` }"
      />
    </div>
  </Card>
</template>
