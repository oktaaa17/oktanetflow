<script setup lang="ts">
import { computed, ref } from "vue";
import { useData } from "vitepress";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { QUIZ_BANK, type QuizTopicKey } from "../data/quizBank";

const props = defineProps<{
  topic: QuizTopicKey;
}>();

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const entry = computed(() => QUIZ_BANK[props.topic]);
const selected = ref<Record<number, number>>({});

const answeredCount = computed(() => Object.keys(selected.value).length);
const score = computed(() => {
  if (!entry.value) return 0;
  return entry.value.questions.reduce(
    (sum, q, idx) => (selected.value[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );
});

function pickOption(qIdx: number, optIdx: number) {
  selected.value = {
    ...selected.value,
    [qIdx]: optIdx,
  };
}

function resetQuiz() {
  selected.value = {};
}
</script>

<template>
  <Card v-if="entry" class="vp-raw my-6 gap-4 p-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <HelpCircle class="size-4 text-primary" />
        <h3 class="text-sm font-semibold text-foreground">
          {{ isEn ? entry.title.en : entry.title.id }}
        </h3>
      </div>

      <div class="flex items-center gap-2">
        <Badge variant="secondary" class="font-mono text-[11px]">
          {{ score }} / {{ entry.questions.length }}
        </Badge>
        <Button
          v-if="answeredCount > 0"
          variant="ghost"
          size="sm"
          type="button"
          class="h-7 gap-1 px-2 text-[11px]"
          @click="resetQuiz"
        >
          <RotateCcw class="size-3" />
          {{ isEn ? "Retry" : "Ulangi" }}
        </Button>
      </div>
    </div>

    <div class="space-y-4">
      <div
        v-for="(q, qIdx) in entry.questions"
        :key="qIdx"
        class="space-y-2 rounded-lg border border-border bg-muted/25 p-3.5"
      >
        <p class="text-xs font-semibold text-foreground">
          {{ qIdx + 1 }}. {{ isEn ? q.prompt.en : q.prompt.id }}
        </p>

        <div class="flex flex-col gap-1.5">
          <button
            v-for="(opt, optIdx) in isEn ? q.options.en : q.options.id"
            :key="optIdx"
            type="button"
            data-slot="okt-choice"
            :data-active="selected[qIdx] === optIdx"
            class="flex w-full min-w-0 items-center justify-between gap-2 rounded-md text-left text-xs transition-colors"
            @click="pickOption(qIdx, optIdx)"
          >
            <span class="min-w-0 flex-1 break-words">{{ opt }}</span>
            <CheckCircle2
              v-if="selected[qIdx] !== undefined && optIdx === q.correctIndex"
              class="size-4 shrink-0 text-emerald-500"
            />
            <XCircle
              v-else-if="selected[qIdx] === optIdx && optIdx !== q.correctIndex"
              class="size-4 shrink-0 text-destructive"
            />
          </button>
        </div>

        <p
          v-if="selected[qIdx] !== undefined"
          class="rounded-md bg-background/80 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground"
        >
          {{ isEn ? q.explanation.en : q.explanation.id }}
        </p>
      </div>
    </div>
  </Card>
</template>
