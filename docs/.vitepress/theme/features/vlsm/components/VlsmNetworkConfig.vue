<script setup lang="ts">
import { AlertCircle, Info, Network, RotateCcw } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Input } from "@/.vitepress/theme/components/ui/input";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import type { VlsmErrorCode, VlsmPreset, VlsmSummary } from "../types";
import type { VlsmMessages } from "../composables/useVlsmI18n";

const majorCidr = defineModel<string>("majorCidr", { required: true });
const rfc3021 = defineModel<boolean>("rfc3021", { required: true });

defineProps<{
  summary: VlsmSummary | null;
  errorCode?: VlsmErrorCode;
  presets: VlsmPreset[];
  t: VlsmMessages;
}>();

const emit = defineEmits<{
  applyPreset: [id: string];
  reset: [];
}>();
</script>

<template>
  <Card data-tour="vlsm-network-config" class="gap-4">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
          <Network class="size-4" />
        </div>
        <div>
          <h3 class="text-sm font-semibold tracking-tight text-foreground">
            {{ t.majorSectionTitle }}
          </h3>
          <p class="text-xs text-muted-foreground">
            {{ t.majorCidrHelp }}
          </p>
        </div>
      </div>

      <Button variant="outline" size="sm" type="button" @click="emit('reset')">
        <RotateCcw class="size-3.5" />
        {{ t.resetButton }}
      </Button>
    </div>

    <div class="grid gap-4 md:grid-cols-12 md:items-end">
      <div class="space-y-1.5 md:col-span-5">
        <label for="vlsm-major-cidr" class="block text-xs font-medium text-foreground">
          {{ t.majorCidrLabel }}
        </label>
        <Input
          id="vlsm-major-cidr"
          v-model="majorCidr"
          type="text"
          :placeholder="t.majorCidrPlaceholder"
          :aria-invalid="Boolean(errorCode)"
          class="font-mono tabular-nums"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2 md:col-span-7">
        <span class="text-xs font-medium text-muted-foreground">
          {{ t.presetsLabel }}
        </span>
        <Button
          v-for="preset in presets"
          :key="preset.id"
          variant="secondary"
          size="sm"
          type="button"
          @click="emit('applyPreset', preset.id)"
        >
          {{ t.presetNames[preset.id] ?? preset.majorCidr }}
        </Button>
      </div>
    </div>

    <div class="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
      <input
        id="vlsm-rfc3021"
        v-model="rfc3021"
        type="checkbox"
        class="mt-0.5 size-4 rounded border-input accent-primary cursor-pointer"
      />
      <label for="vlsm-rfc3021" class="cursor-pointer select-none">
        <span class="block text-xs font-medium text-foreground">
          {{ t.rfc3021Label }}
        </span>
        <span class="block text-xs text-muted-foreground">
          {{ t.rfc3021Hint }}
        </span>
      </label>
    </div>

    <div
      v-if="errorCode"
      role="alert"
      class="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
    >
      <AlertCircle class="size-4 shrink-0" />
      <span>{{ t.errors[errorCode] }}</span>
    </div>

    <div
      v-else-if="summary?.wasNormalized"
      class="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300"
    >
      <Info class="size-4 shrink-0" />
      <span>
        {{ t.normalizedNotice(summary.majorCidrInput, summary.normalizedMajorCidr) }}
      </span>
    </div>

    <div
      v-if="summary"
      class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
    >
      <div class="rounded-lg border border-border bg-muted/30 p-3">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ t.stats.majorSpace }}
        </span>
        <strong class="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
          {{ summary.majorTotalAddresses.toLocaleString() }}
        </strong>
      </div>

      <div class="rounded-lg border border-border bg-muted/30 p-3">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ t.stats.usableCapacity }}
        </span>
        <strong class="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
          {{ summary.majorUsableHosts.toLocaleString() }}
        </strong>
      </div>

      <div class="rounded-lg border border-border bg-muted/30 p-3">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ t.stats.allocatedBlocks }}
        </span>
        <strong class="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-foreground">
          {{ summary.totalAllocatedAddresses.toLocaleString() }}
        </strong>
      </div>

      <div class="rounded-lg border border-border bg-muted/30 p-3">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ t.stats.remainingFree }}
        </span>
        <div class="mt-0.5 flex items-center gap-1.5">
          <strong class="font-mono text-sm font-semibold tabular-nums text-foreground">
            {{ summary.totalFreeAddresses.toLocaleString() }}
          </strong>
          <Badge v-if="summary.hasOverflow" variant="destructive">
            !
          </Badge>
        </div>
      </div>

      <div class="rounded-lg border border-border bg-muted/30 p-3">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ t.stats.majorMask }}
        </span>
        <strong class="mt-0.5 block font-mono text-xs font-semibold tabular-nums text-foreground">
          {{ summary.majorSubnetMask }}
        </strong>
      </div>

      <div class="rounded-lg border border-border bg-muted/30 p-3">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ t.stats.wildcardMask }}
        </span>
        <strong class="mt-0.5 block font-mono text-xs font-semibold tabular-nums text-foreground">
          {{ summary.majorWildcardMask }}
        </strong>
      </div>
    </div>
  </Card>
</template>
