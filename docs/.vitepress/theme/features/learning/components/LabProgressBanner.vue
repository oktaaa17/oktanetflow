<script setup lang="ts">
import { computed } from "vue";
import { useData, useRoute } from "vitepress";
import { CheckCircle2, Circle } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { isTrackLabPath, useLabProgress } from "../composables/useLabProgress";

const route = useRoute();
const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const { isCompleted, toggleCompleted } = useLabProgress();

const isLabPage = computed(() => isTrackLabPath(route.path));
const done = computed(() => isCompleted(route.path));
</script>

<template>
  <div
    v-if="isLabPage"
    data-tour="lab-progress-banner"
    class="vp-raw mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-xs shadow-2xs"
  >
    <div class="flex min-w-0 items-center gap-2.5">
      <CheckCircle2
        v-if="done"
        class="size-5 shrink-0 text-emerald-500"
      />
      <Circle
        v-else
        class="size-5 shrink-0 text-muted-foreground"
      />
      <div class="min-w-0">
        <p class="font-semibold text-foreground">
          {{
            done
              ? (isEn ? "Lab Completed!" : "Praktikum Selesai!")
              : (isEn ? "Finished this hands-on lab?" : "Sudah menyelesaikan praktikum ini?")
          }}
        </p>
        <p class="text-[11px] text-muted-foreground">
          {{
            isEn
              ? "Your progress updates the track completion meter on category overview pages."
              : "Progres Anda tersimpan lokal dan memperbarui indikator penguasaan pada halaman ringkasan."
          }}
        </p>
      </div>
    </div>

    <Button
      :variant="done ? 'secondary' : 'default'"
      size="sm"
      type="button"
      class="gap-1.5"
      @click="toggleCompleted(route.path)"
    >
      <CheckCircle2 v-if="done" class="size-3.5" />
      <span>
        {{
          done
            ? (isEn ? "Completed (Click to Undo)" : "Selesai (Batalkan)")
            : (isEn ? "Mark Lab Complete" : "Tandai Selesai")
        }}
      </span>
    </Button>
  </div>
</template>
