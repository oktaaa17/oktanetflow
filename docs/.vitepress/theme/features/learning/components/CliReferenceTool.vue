<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useData } from "vitepress";
import { Check, Copy, RotateCcw, Search, Terminal } from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Input } from "@/.vitepress/theme/components/ui/input";
import {
  CLI_MATRIX_TASKS,
  CLI_VENDORS,
  DEFAULT_CLI_PARAMS,
  renderCliCommand,
  type CliVendorId,
} from "../data/cliMatrix";

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const searchQuery = ref("");
const activeCategory = ref<"all" | "vlan" | "routing" | "ops">("all");
const enabledVendors = ref<CliVendorId[]>(["cisco", "mikrotik", "juniper", "ruijie", "linux"]);
const params = reactive({ ...DEFAULT_CLI_PARAMS });
const copiedKey = ref<string | null>(null);

const filteredTasks = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return CLI_MATRIX_TASKS.filter((task) => {
    if (activeCategory.value !== "all" && task.category !== activeCategory.value) {
      return false;
    }
    if (!q) return true;
    const title = (isEn.value ? task.title.en : task.title.id).toLowerCase();
    const summary = (isEn.value ? task.summary.en : task.summary.id).toLowerCase();
    const cmdText = Object.values(task.commands).join(" ").toLowerCase();
    return title.includes(q) || summary.includes(q) || cmdText.includes(q);
  });
});

function toggleVendor(vendor: CliVendorId) {
  if (enabledVendors.value.includes(vendor)) {
    if (enabledVendors.value.length > 1) {
      enabledVendors.value = enabledVendors.value.filter((v) => v !== vendor);
    }
  } else {
    enabledVendors.value = [...enabledVendors.value, vendor];
  }
}

function resetParams() {
  Object.assign(params, DEFAULT_CLI_PARAMS);
}

async function copySnippet(key: string, text: string) {
  if (typeof navigator === "undefined" || !navigator.clipboard) return;
  try {
    await navigator.clipboard.writeText(text);
    copiedKey.value = key;
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = null;
    }, 1500);
  } catch {
    // Ignore clipboard rejection
  }
}
</script>

<template>
  <section class="vp-raw my-6 space-y-5">
    <!-- Controls Card -->
    <Card class="gap-4 p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div class="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-primary">
            <Terminal class="size-4" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-foreground">
              {{
                isEn
                  ? "Multi-Vendor CLI Parameterizer & Comparator"
                  : "Komparator & Parameter CLI Lintas Vendor"
              }}
            </h3>
            <p class="text-xs text-muted-foreground">
              {{
                isEn
                  ? "Edit VLAN, IP, prefix, or gateway once and copy ready-to-paste commands for any platform."
                  : "Ubah ID VLAN, IP, prefix, atau gateway sekali lalu salin perintah siap pakai untuk vendor pilihan."
              }}
            </p>
          </div>
        </div>

        <Button variant="outline" size="sm" type="button" class="gap-1.5" @click="resetParams">
          <RotateCcw class="size-3.5" />
          {{ isEn ? "Reset Params" : "Reset Parameter" }}
        </Button>
      </div>

      <!-- Parameters Grid -->
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <label class="space-y-1 text-xs">
          <span class="font-medium text-muted-foreground">VLAN ID</span>
          <Input v-model="params.vlanId" type="text" />
        </label>
        <label class="space-y-1 text-xs">
          <span class="font-medium text-muted-foreground">{{ isEn ? "VLAN Name" : "Nama VLAN" }}</span>
          <Input v-model="params.vlanName" type="text" />
        </label>
        <label class="space-y-1 text-xs">
          <span class="font-medium text-muted-foreground">IPv4 Address</span>
          <Input v-model="params.ipAddress" type="text" class="font-mono" />
        </label>
        <label class="space-y-1 text-xs">
          <span class="font-medium text-muted-foreground">CIDR Prefix</span>
          <Input v-model="params.prefix" type="text" class="font-mono" />
        </label>
        <label class="space-y-1 text-xs">
          <span class="font-medium text-muted-foreground">Gateway</span>
          <Input v-model="params.gateway" type="text" class="font-mono" />
        </label>
        <label class="space-y-1 text-xs">
          <span class="font-medium text-muted-foreground">OSPF Area</span>
          <Input v-model="params.ospfArea" type="text" class="font-mono" />
        </label>
      </div>

      <!-- Filter Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <div class="relative min-w-52 flex-1">
          <Search class="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            v-model="searchQuery"
            type="text"
            :placeholder="isEn ? 'Search command (vlan, ospf, trunk, ip)...' : 'Cari perintah (vlan, ospf, trunk, ip)...'"
            class="pl-8"
          />
        </div>

        <div class="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
          <button
            v-for="cat in (['all', 'vlan', 'routing', 'ops'] as const)"
            :key="cat"
            type="button"
            data-slot="okt-tab"
            :data-active="activeCategory === cat"
            class="rounded-md text-xs font-medium"
            @click="activeCategory = cat"
          >
            {{
              cat === "all"
                ? (isEn ? "All" : "Semua")
                : cat === "vlan"
                  ? "VLAN / L2"
                  : cat === "routing"
                    ? "Routing / L3"
                    : (isEn ? "Verify" : "Verifikasi")
            }}
          </button>
        </div>
      </div>

      <!-- Vendor Pills -->
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="vendor in CLI_VENDORS"
          :key="vendor.id"
          type="button"
          data-slot="okt-choice"
          :data-active="enabledVendors.includes(vendor.id)"
          class="rounded-md text-xs font-medium transition-colors"
          @click="toggleVendor(vendor.id)"
        >
          {{ vendor.label }}
        </button>
      </div>
    </Card>

    <!-- Results -->
    <div class="space-y-4">
      <Card
        v-for="task in filteredTasks"
        :key="task.id"
        class="gap-3 p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 class="text-sm font-semibold text-foreground">
              {{ isEn ? task.title.en : task.title.id }}
            </h4>
            <p class="text-xs text-muted-foreground">
              {{ isEn ? task.summary.en : task.summary.id }}
            </p>
          </div>
          <Badge variant="outline" class="uppercase text-[10px]">
            {{ task.category }}
          </Badge>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div
            v-for="vendor in CLI_VENDORS.filter((v) => enabledVendors.includes(v.id))"
            :key="vendor.id"
            class="flex flex-col rounded-lg border border-border bg-muted/25 p-3"
          >
            <div class="mb-2 flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-foreground">{{ vendor.label }}</span>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                class="h-6 gap-1 px-2 text-[11px]"
                @click="copySnippet(`${task.id}-${vendor.id}`, renderCliCommand(task.commands[vendor.id], params))"
              >
                <Check v-if="copiedKey === `${task.id}-${vendor.id}`" class="size-3 text-emerald-500" />
                <Copy v-else class="size-3" />
                <span>
                  {{
                    copiedKey === `${task.id}-${vendor.id}`
                      ? (isEn ? "Copied" : "Disalin")
                      : (isEn ? "Copy" : "Salin")
                  }}
                </span>
              </Button>
            </div>

            <pre class="overflow-x-auto rounded-md border border-border bg-background px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground"><code>{{ renderCliCommand(task.commands[vendor.id], params) }}</code></pre>
          </div>
        </div>
      </Card>
    </div>
  </section>
</template>
