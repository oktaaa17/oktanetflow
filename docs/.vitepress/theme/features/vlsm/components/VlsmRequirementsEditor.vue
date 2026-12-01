<script setup lang="ts">
import { computed } from "vue";
import { Layers, Plus, Trash2 } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Input } from "@/.vitepress/theme/components/ui/input";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import type { SubnetRequirementInput } from "../types";
import type { VlsmMessages } from "../composables/useVlsmI18n";

const props = defineProps<{
  requirements: SubnetRequirementInput[];
  t: VlsmMessages;
}>();

const emit = defineEmits<{
  add: [];
  remove: [id: string];
}>();

const totalRequested = computed(() =>
  props.requirements.reduce((sum, item) => {
    const val = Number(item.hosts);
    return sum + (Number.isInteger(val) && val > 0 ? val : 0);
  }, 0)
);

function isRowHostValid(hosts: number | string): boolean {
  const num = Number(hosts);
  return Number.isInteger(num) && num >= 1;
}
</script>

<template>
  <Card data-tour="vlsm-requirements" class="gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
          <Layers class="size-4" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-semibold tracking-tight text-foreground">
              {{ t.requirements.title }}
            </h3>
            <Badge variant="secondary">{{ t.requirements.sortedBadge }}</Badge>
          </div>
          <p class="text-xs text-muted-foreground">
            {{ t.requirements.subtitle }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <Badge variant="outline" class="font-mono tabular-nums">
          {{ t.requirements.totalRequested }}: {{ totalRequested.toLocaleString() }}
        </Badge>
        <Button size="sm" type="button" @click="emit('add')">
          <Plus class="size-3.5" />
          {{ t.requirements.addButton }}
        </Button>
      </div>
    </div>

    <div
      v-if="requirements.length === 0"
      class="rounded-lg border border-dashed border-border p-6 text-center"
    >
      <p class="text-sm font-medium text-foreground">
        {{ t.errors.noSubnetsTitle }}
      </p>
      <p class="mt-1 text-xs text-muted-foreground">
        {{ t.errors.noSubnetsDesc }}
      </p>
    </div>

    <div v-else class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="(item, idx) in requirements"
        :key="item.id"
        class="flex flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-[11px] font-medium text-muted-foreground">
            #{{ idx + 1 }}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            :aria-label="`${t.requirements.removeAria} ${item.name || idx + 1}`"
            @click="emit('remove', item.id)"
          >
            <Trash2 class="size-3.5 text-muted-foreground hover:text-destructive" />
          </Button>
        </div>

        <div class="grid grid-cols-5 gap-2">
          <div class="col-span-3 space-y-1">
            <label
              :for="`subnet-name-${item.id}`"
              class="block text-[11px] font-medium text-muted-foreground"
            >
              {{ t.requirements.subnetNameLabel }}
            </label>
            <Input
              :id="`subnet-name-${item.id}`"
              v-model="item.name"
              type="text"
              :placeholder="t.requirements.subnetNamePlaceholder"
              class="h-8 text-xs"
            />
          </div>

          <div class="col-span-2 space-y-1">
            <label
              :for="`subnet-hosts-${item.id}`"
              class="block text-[11px] font-medium text-muted-foreground"
            >
              {{ t.requirements.hostsLabel }}
            </label>
            <Input
              :id="`subnet-hosts-${item.id}`"
              v-model.number="item.hosts"
              type="number"
              min="1"
              step="1"
              :placeholder="t.requirements.hostsPlaceholder"
              :aria-invalid="!isRowHostValid(item.hosts)"
              class="h-8 font-mono text-xs tabular-nums"
            />
          </div>
        </div>
      </div>
    </div>
  </Card>
</template>
