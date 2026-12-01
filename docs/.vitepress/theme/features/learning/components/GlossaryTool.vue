<script setup lang="ts">
import { computed, ref } from "vue";
import { useData } from "vitepress";
import { ArrowRight, BookOpen, Lightbulb, Search } from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { Input } from "@/.vitepress/theme/components/ui/input";
import { GLOSSARY_TERMS, type GlossaryLevel } from "../data/glossaryTerms";
import { filterGlossaryTerms } from "../utils/glossarySearch";

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const query = ref("");
const level = ref<"all" | GlossaryLevel>("all");

const results = computed(() =>
  filterGlossaryTerms(GLOSSARY_TERMS, query.value, level.value)
);

function localizedPath(raw: string): string {
  return isEn.value ? `/en${raw}` : raw;
}
</script>

<template>
  <section class="vp-raw my-6 space-y-5">
    <Card class="gap-4 p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div class="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-primary">
            <BookOpen class="size-4" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-foreground">
              {{
                isEn
                  ? "Calm Networking Glossary (Beginner-Friendly)"
                  : "Kamus Jaringan Ramah Pemula"
              }}
            </h3>
            <p class="text-xs text-muted-foreground">
              {{
                isEn
                  ? "Plain-language explanations and real-world analogies — explore at your own pace."
                  : "Penjelasan ringan dengan analogi sehari-hari — pahami istilah jaringan tanpa stres."
              }}
            </p>
          </div>
        </div>

        <Badge variant="secondary" class="font-mono text-[11px]">
          {{ results.length }} / {{ GLOSSARY_TERMS.length }}
        </Badge>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="relative min-w-52 flex-1">
          <Search class="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            v-model="query"
            type="text"
            :placeholder="isEn ? 'Search term (VLAN, CIDR, ARP, OSPF)...' : 'Cari istilah (VLAN, CIDR, ARP, OSPF)...'"
            class="pl-8"
          />
        </div>

        <div class="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
          <button
            v-for="lvl in (['all', 'beginner', 'intermediate'] as const)"
            :key="lvl"
            type="button"
            data-slot="okt-tab"
            :data-active="level === lvl"
            class="rounded-md text-xs font-medium"
            @click="level = lvl"
          >
            {{
              lvl === "all"
                ? (isEn ? "All" : "Semua")
                : lvl === "beginner"
                  ? (isEn ? "Beginner" : "Dasar")
                  : (isEn ? "Intermediate" : "Menengah")
            }}
          </button>
        </div>
      </div>
    </Card>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card
        v-for="item in results"
        :key="item.id"
        class="min-w-0 justify-between gap-3 p-4"
      >
        <div class="min-w-0 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="text-sm font-semibold text-foreground">{{ item.term }}</h4>
            <Badge
              :variant="item.level === 'beginner' ? 'success' : 'secondary'"
              class="text-[10px]"
            >
              {{
                item.level === "beginner"
                  ? (isEn ? "Beginner" : "Dasar")
                  : (isEn ? "Intermediate" : "Menengah")
              }}
            </Badge>
          </div>

          <p class="text-xs leading-relaxed text-foreground/90">
            {{ isEn ? item.meaning.en : item.meaning.id }}
          </p>

          <div class="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-2.5 text-[11px] text-muted-foreground">
            <Lightbulb class="mt-0.5 size-3.5 shrink-0 text-amber-500" />
            <span>{{ isEn ? item.analogy.en : item.analogy.id }}</span>
          </div>
        </div>

        <div class="pt-1">
          <a
            :href="localizedPath(item.relatedPath)"
            class="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <span>{{ isEn ? "Read full guide" : "Baca materi terkait" }}</span>
            <ArrowRight class="size-3.5" />
          </a>
        </div>
      </Card>
    </div>
  </section>
</template>
