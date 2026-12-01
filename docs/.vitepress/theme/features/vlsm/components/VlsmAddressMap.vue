<script setup lang="ts">
import { computed } from "vue";
import { AlertTriangle, BarChart3 } from "lucide-vue-next";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import type {
  AllocatedSubnet,
  FreeAddressBlock,
  VlsmSummary,
} from "../types";
import type { VlsmMessages } from "../composables/useVlsmI18n";

const props = defineProps<{
  summary: VlsmSummary;
  subnets: AllocatedSubnet[];
  freeBlocks: FreeAddressBlock[];
  selectedId: string | null;
  t: VlsmMessages;
}>();

const emit = defineEmits<{
  select: [id: string];
}>();

interface SegmentSwatch {
  bg: string;
  fg: string;
}

const SEGMENT_PALETTE: SegmentSwatch[] = [
  { bg: "#2563eb", fg: "#ffffff" }, // Blue
  { bg: "#059669", fg: "#ffffff" }, // Emerald
  { bg: "#7c3aed", fg: "#ffffff" }, // Violet
  { bg: "#ea580c", fg: "#ffffff" }, // Orange
  { bg: "#0891b2", fg: "#ffffff" }, // Cyan
  { bg: "#db2777", fg: "#ffffff" }, // Pink
  { bg: "#ca8a04", fg: "#ffffff" }, // Amber
  { bg: "#4f46e5", fg: "#ffffff" }, // Indigo
];

const FREE_SPACE_BG =
  "repeating-linear-gradient(-45deg, color-mix(in oklab, var(--muted-foreground) 16%, transparent) 0 6px, transparent 6px 12px)";

const allocatedSubnets = computed(() =>
  props.subnets.filter((sub) => sub.status === "allocated")
);

function segmentWidthPercent(blockSize: number): number {
  if (props.summary.majorTotalAddresses <= 0) return 0;
  return Math.max(2, (blockSize / props.summary.majorTotalAddresses) * 100);
}

function segmentSwatch(idx: number): SegmentSwatch {
  return SEGMENT_PALETTE[idx % SEGMENT_PALETTE.length];
}

function showNameOnBar(blockSize: number): boolean {
  if (props.summary.majorTotalAddresses <= 0) return false;
  return (blockSize / props.summary.majorTotalAddresses) * 100 >= 14;
}
</script>

<template>
  <Card data-tour="vlsm-address-map" class="gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        <div class="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
          <BarChart3 class="size-4" />
        </div>
        <div>
          <h3 class="text-sm font-semibold tracking-tight text-foreground">
            {{ t.addressMap.title }}
          </h3>
          <p class="text-xs text-muted-foreground">
            {{ t.addressMap.usedPercent(summary.allocatedPercent) }}
            ({{ summary.totalAllocatedAddresses.toLocaleString() }} /
            {{ summary.majorTotalAddresses.toLocaleString() }})
          </p>
        </div>
      </div>

      <div class="flex items-center gap-3 text-xs text-muted-foreground">
        <span class="inline-flex items-center gap-1.5">
          <span class="inline-flex overflow-hidden rounded-xs border border-border/50">
            <span class="h-2.5 w-1.5" style="background-color: #2563eb" />
            <span class="h-2.5 w-1.5" style="background-color: #059669" />
            <span class="h-2.5 w-1.5" style="background-color: #7c3aed" />
          </span>
          {{ t.addressMap.allocatedLegend }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span
            class="size-2.5 rounded-xs border border-dashed border-muted-foreground/50"
            :style="{ backgroundImage: FREE_SPACE_BG }"
          />
          {{ t.addressMap.freeLegend }}
        </span>
      </div>
    </div>

    <div
      class="flex h-11 w-full overflow-hidden rounded-lg border border-border bg-background shadow-inner"
      role="group"
      :aria-label="t.addressMap.title"
    >
      <button
        v-for="(sub, idx) in allocatedSubnets"
        :key="sub.id"
        type="button"
        :style="{
          width: `${segmentWidthPercent(sub.blockSize)}%`,
          backgroundColor: segmentSwatch(idx).bg,
          color: segmentSwatch(idx).fg,
        }"
        :title="`${sub.name}: ${sub.cidr} (${sub.blockSize} IPs)`"
        :class="[
          'vlsm-map-bar-btn flex h-full items-center justify-center overflow-hidden text-[11px] font-semibold transition-all hover:brightness-110 focus-visible:outline-none',
          selectedId === sub.id ? 'ring-2 ring-inset ring-white brightness-110' : '',
        ]"
        @click="emit('select', sub.id)"
      >
        <span class="truncate font-mono drop-shadow-xs">
          {{ showNameOnBar(sub.blockSize) ? `${sub.name} /${sub.prefix}` : `/${sub.prefix}` }}
        </span>
      </button>

      <div
        v-if="summary.totalFreeAddresses > 0"
        :style="{
          width: `${Math.max(2, (summary.totalFreeAddresses / summary.majorTotalAddresses) * 100)}%`,
          backgroundImage: FREE_SPACE_BG,
        }"
        class="flex h-full items-center justify-center border-l border-dashed border-muted-foreground/40 px-2 text-[11px] font-mono font-medium text-muted-foreground"
      >
        <span class="truncate">{{ summary.totalFreeAddresses }} {{ t.addressMap.freeLegend }}</span>
      </div>
    </div>

    <div v-if="allocatedSubnets.length > 0" class="flex flex-wrap items-center gap-1.5">
      <button
        v-for="(sub, idx) in allocatedSubnets"
        :key="`legend-${sub.id}`"
        type="button"
        :class="[
          'vlsm-map-chip inline-flex items-center gap-1.5 rounded-md text-[11px] transition-colors',
          selectedId === sub.id
            ? 'vlsm-map-chip--active text-accent-foreground font-medium'
            : 'text-muted-foreground hover:text-foreground',
        ]"
        @click="emit('select', sub.id)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :style="{ backgroundColor: segmentSwatch(idx).bg }"
        />
        <span class="max-w-32 truncate text-foreground">{{ sub.name }}</span>
        <span class="font-mono text-[10px] opacity-80">/{{ sub.prefix }} ({{ sub.blockSize }})</span>
      </button>
    </div>

    <div
      v-if="summary.hasOverflow"
      role="alert"
      class="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
    >
      <AlertTriangle class="size-4 shrink-0" />
      <span>{{ t.addressMap.overflowWarning(summary.overflowCount) }}</span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5 text-xs">
      <span class="font-medium text-muted-foreground">
        {{ t.addressMap.freeCidrsLabel }}
      </span>
      <template v-if="freeBlocks.length > 0">
        <Badge
          v-for="block in freeBlocks"
          :key="block.cidr"
          variant="outline"
          class="font-mono tabular-nums"
        >
          {{ block.cidr }} ({{ block.blockSize }})
        </Badge>
      </template>
      <span v-else class="text-muted-foreground">
        {{ t.addressMap.noFreeSpace }}
      </span>
    </div>
  </Card>
</template>

<style scoped>
.vlsm-map-bar-btn {
  padding: 0 0.375rem;
  border-right: 2px solid color-mix(in oklab, var(--background) 80%, transparent);
}

.vlsm-map-chip {
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--border);
  background-color: color-mix(in oklab, var(--muted) 30%, transparent);
}

.vlsm-map-chip:hover {
  background-color: color-mix(in oklab, var(--muted) 65%, transparent);
}

.vlsm-map-chip--active {
  border-color: color-mix(in oklab, var(--foreground) 50%, transparent);
  background-color: var(--accent);
}
</style>
