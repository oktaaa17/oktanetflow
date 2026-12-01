<script setup lang="ts">
import { computed, ref } from "vue";
import { Binary, Check, Copy, Terminal } from "lucide-vue-next";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "reka-ui";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import type { AllocatedSubnet } from "../types";
import type { VlsmMessages } from "../composables/useVlsmI18n";
import {
  buildCiscoIosSnippet,
  buildMikrotikSnippet,
} from "../utils/exporters";

const props = defineProps<{
  subnet: AllocatedSubnet | null;
  copiedKey: string | null;
  t: VlsmMessages;
}>();

const emit = defineEmits<{
  copy: [key: string, text: string];
}>();

const activeCliTab = ref<"cisco" | "mikrotik">("cisco");

const binaryOctets = computed(() => {
  if (!props.subnet || props.subnet.status !== "allocated") return [];
  const octets = props.subnet.binaryNetwork.split(".");
  return octets.map((bits, octetIdx) => {
    const startBit = octetIdx * 8;
    const netCount = Math.max(0, Math.min(8, props.subnet!.prefix - startBit));
    return {
      networkBits: bits.slice(0, netCount),
      hostBits: bits.slice(netCount),
    };
  });
});

const ciscoCode = computed(() =>
  props.subnet ? buildCiscoIosSnippet(props.subnet) : ""
);

const mikrotikCode = computed(() =>
  props.subnet ? buildMikrotikSnippet(props.subnet) : ""
);
</script>

<template>
  <Card data-tour="vlsm-inspector" class="gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        <div class="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground">
          <Binary class="size-4" />
        </div>
        <div>
          <h3 class="text-sm font-semibold tracking-tight text-foreground">
            {{ t.inspector.title }}
          </h3>
          <p v-if="!subnet" class="text-xs text-muted-foreground">
            {{ t.inspector.emptyHint }}
          </p>
          <p v-else class="font-mono text-xs text-muted-foreground">
            {{ subnet.name }} · {{ subnet.cidr }}
          </p>
        </div>
      </div>

      <Badge v-if="subnet && subnet.status === 'allocated'" variant="outline" class="font-mono">
        HEX: {{ subnet.hexNetwork }}
      </Badge>
    </div>

    <template v-if="subnet && subnet.status === 'allocated'">
      <div class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.networkId }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.networkAddress }}</strong>
        </div>
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.firstHost }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.firstHost }}</strong>
        </div>
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.lastHost }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.lastHost }}</strong>
        </div>
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.broadcast }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.broadcastAddress }}</strong>
        </div>
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.subnetMask }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.subnetMask }}</strong>
        </div>
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.wildcardMask }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.wildcardMask }}</strong>
        </div>
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.blockSize }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.blockSize.toLocaleString() }}</strong>
        </div>
        <div class="rounded-lg border border-border bg-muted/30 p-3">
          <span class="block text-[11px] text-muted-foreground">{{ t.inspector.detailsGrid.usableHosts }}</span>
          <strong class="font-mono text-xs tabular-nums text-foreground">{{ subnet.usableHosts.toLocaleString() }}</strong>
        </div>
      </div>

      <div class="space-y-2 rounded-lg border border-border bg-muted/20 p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-medium text-foreground">
            {{ t.inspector.binaryTitle }}
          </span>
          <div class="flex items-center gap-3 text-[11px]">
            <span class="inline-flex items-center gap-1.5">
              <span class="rounded-xs bg-primary/15 px-1.5 py-0.5 font-mono font-semibold text-primary">N</span>
              <span class="text-muted-foreground">{{ t.inspector.networkBitsLabel }} (/{{ subnet.prefix }})</span>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">H</span>
              <span class="text-muted-foreground">{{ t.inspector.hostBitsLabel }} ({{ 32 - subnet.prefix }})</span>
            </span>
          </div>
        </div>

        <div class="space-y-1.5 overflow-x-auto font-mono text-xs tabular-nums">
          <div class="flex items-center gap-2">
            <span class="w-36 shrink-0 text-[11px] text-muted-foreground">{{ t.inspector.networkBinary }}:</span>
            <div class="flex items-center gap-0.5">
              <template v-for="(octet, idx) in binaryOctets" :key="idx">
                <span v-if="idx > 0" class="text-muted-foreground">.</span>
                <span class="inline-flex rounded-xs border border-border/60 bg-background px-1 py-0.5">
                  <span v-if="octet.networkBits" class="font-semibold text-primary">{{ octet.networkBits }}</span>
                  <span v-if="octet.hostBits" class="text-muted-foreground">{{ octet.hostBits }}</span>
                </span>
              </template>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <span class="w-36 shrink-0 text-[11px] text-muted-foreground">{{ t.inspector.maskBinary }}:</span>
            <span class="text-muted-foreground">{{ subnet.binarySubnetMask }}</span>
          </div>
        </div>
      </div>

      <div class="space-y-2.5">
        <div class="flex items-center gap-2">
          <Terminal class="size-4 text-muted-foreground" />
          <span class="text-xs font-medium text-foreground">{{ t.inspector.cliTitle }}</span>
        </div>

        <TabsRoot v-model="activeCliTab" class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <TabsList class="inline-flex rounded-lg border border-border bg-muted/50 p-1">
              <TabsTrigger
                value="cisco"
                data-slot="vlsm-tab"
                class="rounded-md px-3 py-1 text-xs font-medium text-muted-foreground transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
              >
                {{ t.inspector.ciscoTab }}
              </TabsTrigger>
              <TabsTrigger
                value="mikrotik"
                data-slot="vlsm-tab"
                class="rounded-md px-3 py-1 text-xs font-medium text-muted-foreground transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
              >
                {{ t.inspector.mikrotikTab }}
              </TabsTrigger>
            </TabsList>

            <Button
              variant="outline"
              size="sm"
              type="button"
              @click="
                emit(
                  'copy',
                  `cli-${activeCliTab}`,
                  activeCliTab === 'cisco' ? ciscoCode : mikrotikCode
                )
              "
            >
              <Check v-if="copiedKey === `cli-${activeCliTab}`" class="size-3.5 text-emerald-600" />
              <Copy v-else class="size-3.5" />
              {{
                copiedKey === `cli-${activeCliTab}`
                  ? t.inspector.copiedCli
                  : t.inspector.copyCli
              }}
            </Button>
          </div>

          <TabsContent value="cisco">
            <pre class="overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs leading-relaxed text-foreground"><code>{{ ciscoCode }}</code></pre>
          </TabsContent>

          <TabsContent value="mikrotik">
            <pre class="overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs leading-relaxed text-foreground"><code>{{ mikrotikCode }}</code></pre>
          </TabsContent>
        </TabsRoot>
      </div>
    </template>
  </Card>
</template>
