<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "reka-ui";
import {
  Check,
  ChevronsUpDown,
  Clapperboard,
  Compass,
  Database,
  Dumbbell,
  ExternalLink,
  Network,
  Server,
  Terminal,
} from "lucide-vue-next";
import {
  SUBDOMAINS,
  getSiteUrl,
  type SubdomainKey,
} from "@/.vitepress/shared/subdomains";
import { getCurrentSubdomain } from "@/.vitepress/shared/contentResolver";
import { cn } from "@/.vitepress/theme/utils";

const props = withDefaults(
  defineProps<{
    mode?: "navbar" | "mobile-menu";
  }>(),
  {
    mode: "navbar",
  }
);

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));
const currentKey = getCurrentSubdomain();

const iconMap: Record<SubdomainKey, typeof Compass> = {
  root: Compass,
  net: Network,
  sys: Terminal,
  host: Server,
  data: Database,
  edit: Clapperboard,
  fit: Dumbbell,
};

const engineeringSites = computed(() =>
  Object.values(SUBDOMAINS).filter((s) => s.zone === "engineering")
);
const creativeSites = computed(() =>
  Object.values(SUBDOMAINS).filter((s) => s.zone === "creative")
);

function detectLocalDev(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
}

function navigateTo(key: SubdomainKey) {
  if (key === currentKey || typeof window === "undefined") return;
  const targetBase = getSiteUrl(key, detectLocalDev());
  const suffix = isEn.value ? "/en/" : "/";
  window.location.href = `${targetBase}${suffix}`;
}

function statusBadgeLabel(status: "active" | "sandbox" | "parked"): string {
  if (status === "parked") return "parked";
  if (status === "sandbox") return "sandbox";
  return "";
}
</script>

<template>
  <!-- Desktop / Top Navbar Dropdown -->
  <div
    v-if="props.mode === 'navbar'"
    data-tour="subdomain-switcher"
    class="vp-raw mr-1.5 flex shrink-0 items-center"
  >
    <DropdownMenuRoot>
      <DropdownMenuTrigger
        type="button"
        class="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-card/80 px-2 text-xs font-medium text-foreground shadow-2xs transition hover:border-primary/60 hover:bg-accent focus:outline-none"
        :aria-label="isEn ? 'Switch ecosystem field' : 'Pindah bidang ekosistem'"
      >
        <component :is="iconMap[currentKey]" class="size-3.5 text-primary" />
        <span class="font-semibold">{{ currentKey }}</span>
        <ChevronsUpDown class="size-3 opacity-60" />
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent
          :side-offset="8"
          align="start"
          class="vp-raw z-[80] w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl animate-in fade-in-0 zoom-in-95"
        >
          <DropdownMenuItem
            @select="navigateTo('root')"
            :class="
              cn(
                'flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs outline-none transition hover:bg-accent',
                currentKey === 'root' && 'bg-primary/10 font-semibold text-primary'
              )
            "
          >
            <div class="flex items-center gap-2">
              <Compass class="size-4 text-primary" />
              <div>
                <div class="font-medium">oktaflow.web.id</div>
                <div class="text-[11px] text-muted-foreground">
                  {{ isEn ? "Main Ecosystem Portal" : "Portal Utama Ekosistem" }}
                </div>
              </div>
            </div>
            <Check v-if="currentKey === 'root'" class="size-3.5 text-primary" />
            <ExternalLink v-else class="size-3 opacity-50" />
          </DropdownMenuItem>

          <DropdownMenuSeparator class="my-1.5 h-px bg-border" />
          <DropdownMenuLabel class="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {{ isEn ? "Zone A — Engineering & Data" : "Zona A — Engineering & Data" }}
          </DropdownMenuLabel>

          <DropdownMenuItem
            v-for="site in engineeringSites"
            :key="site.key"
            @select="navigateTo(site.key)"
            :class="
              cn(
                'flex cursor-pointer items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-xs outline-none transition hover:bg-accent',
                currentKey === site.key && 'bg-primary/10 font-semibold text-primary'
              )
            "
          >
            <div class="flex min-w-0 items-start gap-2">
              <component :is="iconMap[site.key]" class="mt-0.5 size-4 shrink-0 text-primary" />
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="truncate">{{ site.label }}</span>
                  <span
                    v-if="statusBadgeLabel(site.status)"
                    class="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400"
                  >
                    {{ statusBadgeLabel(site.status) }}
                  </span>
                </div>
                <p class="line-clamp-1 text-[11px] font-normal text-muted-foreground">
                  {{ isEn ? site.description.en : site.description.id }}
                </p>
              </div>
            </div>
            <Check v-if="currentKey === site.key" class="mt-0.5 size-3.5 shrink-0 text-primary" />
          </DropdownMenuItem>

          <DropdownMenuSeparator class="my-1.5 h-px bg-border" />
          <DropdownMenuLabel class="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {{ isEn ? "Zone B — Creative & Lifestyle" : "Zona B — Kreatif & Gaya Hidup" }}
          </DropdownMenuLabel>

          <DropdownMenuItem
            v-for="site in creativeSites"
            :key="site.key"
            @select="navigateTo(site.key)"
            :class="
              cn(
                'flex cursor-pointer items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-xs outline-none transition hover:bg-accent',
                currentKey === site.key && 'bg-primary/10 font-semibold text-primary'
              )
            "
          >
            <div class="flex min-w-0 items-start gap-2">
              <component :is="iconMap[site.key]" class="mt-0.5 size-4 shrink-0 text-primary" />
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="truncate">{{ site.label }}</span>
                  <span
                    v-if="statusBadgeLabel(site.status)"
                    class="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-600 dark:text-sky-400"
                  >
                    {{ statusBadgeLabel(site.status) }}
                  </span>
                </div>
                <p class="line-clamp-1 text-[11px] font-normal text-muted-foreground">
                  {{ isEn ? site.description.en : site.description.id }}
                </p>
              </div>
            </div>
            <Check v-if="currentKey === site.key" class="mt-0.5 size-3.5 shrink-0 text-primary" />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  </div>

  <!-- Mobile Hamburger Drawer List -->
  <div v-else class="vp-raw mt-4 border-t border-border pt-4">
    <p class="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
      {{ isEn ? "Switch Field (Oktaflow v2)" : "Pindah Bidang (Oktaflow v2)" }}
    </p>
    <div class="grid grid-cols-2 gap-1.5">
      <button
        v-for="site in Object.values(SUBDOMAINS)"
        :key="site.key"
        type="button"
        @click="navigateTo(site.key)"
        :class="
          cn(
            'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition',
            currentKey === site.key
              ? 'border-primary bg-primary/10 font-semibold text-primary'
              : 'border-border bg-card/60 text-foreground hover:bg-accent'
          )
        "
      >
        <component :is="iconMap[site.key]" class="size-3.5 shrink-0 text-primary" />
        <span class="truncate">{{ site.key === 'root' ? 'portal' : site.key }}</span>
      </button>
    </div>
  </div>
</template>
