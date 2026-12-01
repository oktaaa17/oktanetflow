<script setup lang="ts">
import { computed, ref } from "vue";
import { useData } from "vitepress";
import { ArrowRight, BookOpen, Lightbulb, Search } from "lucide-vue-next";
import { Input } from "@/.vitepress/theme/components/ui/input";
import { GLOSSARY_TERMS } from "../data/glossaryTerms";
import { filterGlossaryTerms } from "../utils/glossarySearch";

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const query = ref("");

const matches = computed(() =>
  filterGlossaryTerms(GLOSSARY_TERMS, query.value, "all").slice(0, 6)
);

function localizedPath(raw: string): string {
  return isEn.value ? `/en${raw}` : raw;
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-2.5 text-xs">
    <div class="flex items-center justify-between gap-2">
      <span class="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <BookOpen class="size-3.5 text-primary" />
        {{ isEn ? "Quick Term Helper" : "Kamus Istilah Cepat" }}
      </span>
      <a
        :href="localizedPath('/tools/glossary')"
        class="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
      >
        <span>{{ isEn ? "Open full" : "Buka semua" }}</span>
        <ArrowRight class="size-3" />
      </a>
    </div>

    <div class="relative min-w-0">
      <Search class="pointer-events-none absolute left-2.5 top-2 size-3.5 text-muted-foreground" />
      <Input
        v-model="query"
        type="text"
        :placeholder="isEn ? 'Search (VLAN, ARP, CIDR)...' : 'Cari (VLAN, ARP, CIDR)...'"
        class="h-8 pl-8 text-xs"
      />
    </div>

    <div class="flex max-h-56 min-w-0 flex-col gap-1.5 overflow-y-auto overflow-x-hidden pr-0.5">
      <div
        v-for="item in matches"
        :key="item.id"
        class="min-w-0 rounded-lg border border-border bg-muted/25 p-2.5 space-y-1"
      >
        <p class="min-w-0 break-words font-semibold text-foreground">{{ item.term }}</p>
        <p class="min-w-0 break-words [overflow-wrap:anywhere] text-[11px] leading-snug text-muted-foreground">
          {{ isEn ? item.meaning.en : item.meaning.id }}
        </p>
        <p class="flex min-w-0 items-start gap-1.5 text-[10px] text-muted-foreground">
          <Lightbulb class="mt-0.5 size-3 shrink-0 text-amber-500" />
          <span class="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{{ isEn ? item.analogy.en : item.analogy.id }}</span>
        </p>
      </div>
    </div>
  </div>
</template>
