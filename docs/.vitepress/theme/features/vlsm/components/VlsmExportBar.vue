<script setup lang="ts">
import { Check, Copy, Download, FileCode2, Share2 } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import type { VlsmMessages } from "../composables/useVlsmI18n";

defineProps<{
  disabled: boolean;
  copiedKey: string | null;
  t: VlsmMessages;
}>();

const emit = defineEmits<{
  copyMarkdown: [];
  downloadCsv: [];
  downloadJson: [];
  copyShareUrl: [];
}>();
</script>

<template>
  <Card data-tour="vlsm-export" class="flex-row flex-wrap items-center justify-between gap-3 py-3.5">
    <span class="text-xs font-medium text-foreground">
      {{ t.exportBar.title }}
    </span>

    <div class="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        type="button"
        :disabled="disabled"
        @click="emit('copyMarkdown')"
      >
        <Check v-if="copiedKey === 'markdown'" class="size-3.5 text-emerald-600" />
        <Copy v-else class="size-3.5" />
        {{ copiedKey === "markdown" ? t.exportBar.copied : t.exportBar.copyMarkdown }}
      </Button>

      <Button
        variant="outline"
        size="sm"
        type="button"
        :disabled="disabled"
        @click="emit('downloadCsv')"
      >
        <Download class="size-3.5" />
        {{ t.exportBar.downloadCsv }}
      </Button>

      <Button
        variant="outline"
        size="sm"
        type="button"
        :disabled="disabled"
        @click="emit('downloadJson')"
      >
        <FileCode2 class="size-3.5" />
        {{ t.exportBar.downloadJson }}
      </Button>

      <Button
        variant="default"
        size="sm"
        type="button"
        :disabled="disabled"
        @click="emit('copyShareUrl')"
      >
        <Check v-if="copiedKey === 'share-url'" class="size-3.5" />
        <Share2 v-else class="size-3.5" />
        {{ copiedKey === "share-url" ? t.exportBar.copied : t.exportBar.copyShareUrl }}
      </Button>
    </div>
  </Card>
</template>
