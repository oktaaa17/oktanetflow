<script setup lang="ts">
import { Check, Copy, Search, Table2 } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import type { AllocatedSubnet } from "../types";
import type { VlsmMessages } from "../composables/useVlsmI18n";

defineProps<{
  subnets: AllocatedSubnet[];
  selectedId: string | null;
  copiedKey: string | null;
  t: VlsmMessages;
}>();

const emit = defineEmits<{
  select: [id: string];
  copy: [key: string, text: string];
}>();
</script>

<template>
  <Card data-tour="vlsm-allocation-table" class="gap-4">
    <div class="flex items-center gap-2.5">
      <div class="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
        <Table2 class="size-4" />
      </div>
      <div>
        <h3 class="text-sm font-semibold tracking-tight text-foreground">
          {{ t.table.title }}
        </h3>
        <p class="text-xs text-muted-foreground">
          {{ t.table.subtitle }}
        </p>
      </div>
    </div>

    <div class="overflow-x-auto rounded-lg border border-border">
      <table class="w-full border-collapse text-left text-xs">
        <thead class="bg-muted/50 text-muted-foreground">
          <tr class="border-b border-border">
            <th class="px-3 py-2.5 font-medium whitespace-nowrap">{{ t.table.columns.subnet }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap text-right">{{ t.table.columns.requested }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap">{{ t.table.columns.cidr }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap">{{ t.table.columns.range }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap">{{ t.table.columns.broadcast }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap">{{ t.table.columns.mask }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap">{{ t.table.columns.wildcard }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap">{{ t.table.columns.efficiency }}</th>
            <th class="px-3 py-2.5 font-medium whitespace-nowrap text-right">{{ t.table.columns.actions }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border">
          <tr
            v-for="sub in subnets"
            :key="sub.id"
            :class="[
              'transition-colors',
              sub.status === 'allocated'
                ? 'cursor-pointer hover:bg-muted/40'
                : 'bg-destructive/5',
              selectedId === sub.id ? 'bg-accent/70' : '',
            ]"
            @click="sub.status === 'allocated' && emit('select', sub.id)"
          >
            <td class="px-3 py-2.5 font-medium whitespace-nowrap text-foreground">
              <div class="flex items-center gap-1.5">
                <span>{{ sub.name }}</span>
                <Badge v-if="sub.isRfc3021" variant="secondary">RFC 3021</Badge>
              </div>
            </td>

            <td class="px-3 py-2.5 font-mono tabular-nums text-right text-foreground">
              {{ sub.status === "invalid" ? "-" : sub.requestedHosts.toLocaleString() }}
            </td>

            <td class="px-3 py-2.5 font-mono tabular-nums whitespace-nowrap">
              <span v-if="sub.status === 'allocated'" class="font-semibold text-foreground">
                {{ sub.cidr }}
              </span>
              <Badge v-else-if="sub.status === 'overflow'" variant="destructive">
                {{ t.table.overflowBadge }} ({{ sub.cidr }})
              </Badge>
              <Badge v-else variant="warning">
                {{ t.table.invalidBadge }}
              </Badge>
            </td>

            <td class="px-3 py-2.5 font-mono tabular-nums whitespace-nowrap text-foreground">
              <span v-if="sub.status === 'allocated'">
                {{ sub.firstHost }} – {{ sub.lastHost }}
              </span>
              <span v-else class="text-destructive">
                {{ sub.errorReason ? t.errors[sub.errorReason] : "-" }}
              </span>
            </td>

            <td class="px-3 py-2.5 font-mono tabular-nums whitespace-nowrap text-muted-foreground">
              {{ sub.broadcastAddress }}
            </td>

            <td class="px-3 py-2.5 font-mono tabular-nums whitespace-nowrap text-muted-foreground">
              {{ sub.subnetMask }}
            </td>

            <td class="px-3 py-2.5 font-mono tabular-nums whitespace-nowrap text-muted-foreground">
              {{ sub.wildcardMask }}
            </td>

            <td class="px-3 py-2.5 whitespace-nowrap">
              <div v-if="sub.status === 'allocated'" class="flex items-center gap-2">
                <div class="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
                  <div
                    class="h-full bg-primary"
                    :style="{ width: `${sub.utilizationPercent}%` }"
                  />
                </div>
                <span class="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {{ sub.utilizationPercent }}% · {{ t.table.usableBadge(sub.usableHosts, sub.wastedHosts) }}
                </span>
              </div>
              <span v-else class="text-muted-foreground">-</span>
            </td>

            <td class="px-3 py-2.5 whitespace-nowrap text-right" @click.stop>
              <div v-if="sub.status === 'allocated'" class="inline-flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  @click="emit('select', sub.id)"
                >
                  <Search class="size-3.5" />
                  {{ t.table.inspectButton }}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  @click="emit('copy', `cidr-${sub.id}`, sub.cidr)"
                >
                  <Check v-if="copiedKey === `cidr-${sub.id}`" class="size-3.5 text-emerald-600" />
                  <Copy v-else class="size-3.5" />
                  {{ copiedKey === `cidr-${sub.id}` ? t.table.copied : t.table.copyCidrButton }}
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </Card>
</template>
