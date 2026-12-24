<script setup lang="ts">
import { computed, ref } from "vue";
import { ChevronLeft, ChevronRight, Compass, Sparkles, X } from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import type { PopoverLayout, TourStepCopy } from "../types";
import type { TourUiMessages } from "../composables/useTourI18n";

const props = defineProps<{
  copy: TourStepCopy;
  ui: TourUiMessages;
  layout: PopoverLayout;
  stepIndex: number;
  totalSteps: number;
  isFirst: boolean;
  isLast: boolean;
  hasJumpToVlsmCta?: boolean;
}>();

const emit = defineEmits<{
  prev: [];
  next: [];
  skip: [];
  jumpToVlsm: [];
}>();

const cardRef = ref<HTMLElement | null>(null);

const progressPercent = computed(() =>
  props.totalSteps > 0
    ? Math.round(((props.stepIndex + 1) / props.totalSteps) * 100)
    : 0
);

defineExpose({
  cardRef,
});
</script>

<template>
  <div
    ref="cardRef"
    role="dialog"
    aria-modal="true"
    aria-labelledby="oktanetflow-tour-title"
    aria-describedby="oktanetflow-tour-desc"
    :style="{
      transform: `translate3d(${layout.left}px, ${layout.top}px, 0)`,
    }"
    class="vp-raw fixed top-0 left-0 z-[202] w-[min(25rem,calc(100vw-2rem))] max-w-[calc(100vw-1rem)] animate-in fade-in-0 zoom-in-95 duration-150"
  >
    <Card class="min-w-0 max-h-[calc(100vh-2rem)] gap-3.5 overflow-y-auto overflow-x-hidden border-border bg-popover p-4 text-popover-foreground shadow-xl box-border">
      <div class="flex min-w-0 items-start justify-between gap-2">
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
          <Badge variant="secondary" class="max-w-full min-w-0 gap-1 whitespace-normal break-words text-left leading-tight">
            <Compass class="size-3 shrink-0" />
            <span class="min-w-0 break-words">{{ copy.badge ?? ui.menuTitle }}</span>
          </Badge>
          <span class="min-w-0 break-words font-mono text-[11px] tabular-nums text-muted-foreground">
            {{ ui.stepProgress(stepIndex + 1, totalSteps) }}
          </span>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          class="shrink-0"
          :aria-label="ui.closeAria"
          @click="emit('skip')"
        >
          <X class="size-4" />
        </Button>
      </div>

      <div class="min-w-0 space-y-1.5">
        <h3
          id="oktanetflow-tour-title"
          class="min-w-0 break-words [overflow-wrap:anywhere] text-sm font-semibold leading-snug tracking-tight text-foreground"
        >
          {{ copy.title }}
        </h3>
        <p
          id="oktanetflow-tour-desc"
          class="min-w-0 break-words [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground"
        >
          {{ copy.description }}
        </p>
      </div>

      <div class="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div
          class="h-full rounded-full bg-primary transition-all duration-200"
          :style="{ width: `${progressPercent}%` }"
        />
      </div>

      <div class="flex min-w-0 flex-wrap items-center justify-between gap-2 pt-0.5">
        <Button
          variant="ghost"
          size="sm"
          type="button"
          class="max-w-full min-h-8 whitespace-normal break-words text-center leading-tight"
          @click="emit('skip')"
        >
          {{ ui.skipButton }}
        </Button>

        <div class="flex min-w-0 flex-wrap items-center gap-1.5">
          <Button
            v-if="!isFirst"
            variant="outline"
            size="sm"
            type="button"
            class="max-w-full min-h-8 whitespace-normal break-words text-center leading-tight"
            @click="emit('prev')"
          >
            <ChevronLeft class="size-3.5 shrink-0" />
            <span>{{ ui.prevButton }}</span>
          </Button>

          <Button
            v-if="hasJumpToVlsmCta"
            variant="secondary"
            size="sm"
            type="button"
            class="max-w-full min-h-8 whitespace-normal break-words text-center leading-tight"
            @click="emit('jumpToVlsm')"
          >
            <Sparkles class="size-3.5 shrink-0" />
            <span>{{ ui.jumpAndTourButton }}</span>
          </Button>

          <Button
            variant="default"
            size="sm"
            type="button"
            class="max-w-full min-h-8 whitespace-normal break-words text-center leading-tight"
            @click="emit('next')"
          >
            <span>{{ isLast ? ui.finishButton : ui.nextButton }}</span>
            <ChevronRight v-if="!isLast" class="size-3.5 shrink-0" />
          </Button>
        </div>
      </div>
    </Card>
  </div>
</template>
