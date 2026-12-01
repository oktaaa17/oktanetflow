<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useData, useRoute } from "vitepress";
import { BookHeart, ChevronDown, ChevronUp, NotebookPen, Sparkles } from "lucide-vue-next";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { useBeginnerSpace } from "../composables/useBeginnerSpace";
import { isTrackableLessonRoute } from "../utils/notesStorage";

const route = useRoute();
const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const { isMounted, getPageNote, savePageNote, setPagePace } = useBeginnerSpace();

const isRelevantPage = computed(
  () => isMounted.value && isTrackableLessonRoute(route.path)
);

const currentNote = computed(() => getPageNote(route.path));
const expanded = ref(false);
const draftText = ref("");

watch(
  [() => route.path, isMounted],
  () => {
    draftText.value = currentNote.value.text;
  },
  { immediate: true }
);

function handleNoteInput(value: string) {
  draftText.value = value;
  savePageNote(route.path, value, currentNote.value.pace);
}

function togglePace(target: "learning" | "comfortable") {
  const next = currentNote.value.pace === target ? null : target;
  setPagePace(route.path, next);
}
</script>

<template>
  <Card
    v-if="isRelevantPage"
    data-tour="study-notes-card"
    class="vp-raw mt-5 gap-3 p-4 text-xs"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <NotebookPen class="size-4 text-primary" />
        <span class="font-semibold text-foreground">
          {{ isEn ? "Self-Paced Check & Study Notes" : "Ritme Belajarku & Catatan Pribadi" }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-slot="okt-choice"
          :data-active="currentNote.pace === 'learning'"
          class="inline-flex items-center gap-1 rounded-md text-[11px] font-medium transition-colors"
          @click="togglePace('learning')"
        >
          <BookHeart class="size-3 text-amber-500" />
          <span>{{ isEn ? "Still Reviewing" : "Masih Dipelajari" }}</span>
        </button>

        <button
          type="button"
          data-slot="okt-choice"
          :data-active="currentNote.pace === 'comfortable'"
          class="inline-flex items-center gap-1 rounded-md text-[11px] font-medium transition-colors"
          @click="togglePace('comfortable')"
        >
          <Sparkles class="size-3 text-emerald-500" />
          <span>{{ isEn ? "Comfortable" : "Nyaman & Paham" }}</span>
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
          @click="expanded = !expanded"
        >
          <span>{{ isEn ? "Notes" : "Catatan" }}</span>
          <ChevronUp v-if="expanded" class="size-3" />
          <ChevronDown v-else class="size-3" />
        </button>
      </div>
    </div>

    <div v-if="expanded" class="space-y-1.5">
      <textarea
        :value="draftText"
        rows="3"
        :placeholder="
          isEn
            ? 'Write your private study reminder or question for later (saved locally in this browser)...'
            : 'Tulis catatan pribadi, rangkuman perintah, atau hal yang ingin diulang (tersimpan lokal di peramban)...'
        "
        class="w-full rounded-lg border border-input bg-background p-2.5 text-xs leading-relaxed text-foreground outline-none focus:border-primary"
        @input="handleNoteInput(($event.target as HTMLTextAreaElement).value)"
      />
      <p class="text-[10px] text-muted-foreground">
        {{
          isEn
            ? "Saved automatically in your browser localStorage — learn peacefully at your own pace."
            : "Tersimpan otomatis secara privat di peramban Anda — belajarlah dengan tenang sesuai kecepatan sendiri."
        }}
      </p>
    </div>
  </Card>
</template>
