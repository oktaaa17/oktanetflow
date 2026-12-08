<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { ArrowRight, Construction, PauseCircle, Sparkles } from "lucide-vue-next";
import {
  SUBDOMAINS,
  getSiteUrl,
  type SubdomainKey,
} from "@/.vitepress/shared/subdomains";
import { getCurrentSubdomain } from "@/.vitepress/shared/contentResolver";

const props = defineProps<{
  field?: SubdomainKey;
  topic?: string;
}>();

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const siteKey = computed(() => props.field ?? getCurrentSubdomain());
const meta = computed(() => SUBDOMAINS[siteKey.value]);

const netFallbackHref = computed(() => {
  const isDev =
    import.meta.env.DEV ||
    (typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"));
  const base = getSiteUrl("net", isDev);
  return isEn.value ? `${base}/en/` : `${base}/`;
});

const statusLabel = computed(() => {
  if (meta.value.status === "parked") {
    return isEn.value ? "Parked · Soon" : "Parkir · Segera";
  }
  if (meta.value.status === "sandbox") {
    return isEn.value ? "Sandbox · Soon" : "Sandbox · Segera";
  }
  return isEn.value ? "WIP · Coming Soon" : "WIP · Segera Hadir";
});
</script>

<template>
  <div class="vp-raw my-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex items-start gap-2.5">
        <PauseCircle
          v-if="meta.status === 'parked'"
          class="mt-0.5 size-5 shrink-0 text-amber-500"
        />
        <Sparkles
          v-else-if="meta.status === 'sandbox'"
          class="mt-0.5 size-5 shrink-0 text-sky-500"
        />
        <Construction
          v-else
          class="mt-0.5 size-5 shrink-0 text-amber-500"
        />
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-semibold text-foreground">
              {{ props.topic || (isEn ? meta.title.en : meta.title.id) }}
            </span>
            <span class="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
              {{ statusLabel }}
            </span>
          </div>
          <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
            {{ isEn ? meta.wipNote.en : meta.wipNote.id }}
          </p>
        </div>
      </div>

      <a
        :href="netFallbackHref"
        class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/60 hover:text-primary"
      >
        <span>{{ isEn ? "Open Oktanetflow (net)" : "Buka Oktanetflow (net)" }}</span>
        <ArrowRight class="size-3.5" />
      </a>
    </div>
  </div>
</template>
