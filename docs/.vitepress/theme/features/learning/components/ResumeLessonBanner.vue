<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { ArrowRight, BookOpen, BookmarkCheck, Heart } from "lucide-vue-next";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { useBeginnerSpace } from "../composables/useBeginnerSpace";

const { lang, frontmatter } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const { isMounted, lastLesson } = useBeginnerSpace();

const isHomePage = computed(() => frontmatter.value.layout === "home");

function localizedPath(raw: string): string {
  return isEn.value ? `/en${raw}` : raw;
}
</script>

<template>
  <div
    v-if="isMounted && isHomePage"
    class="vp-raw mx-auto mt-8 max-w-[1152px] px-6 sm:px-12"
  >
    <Card class="flex flex-col gap-3 rounded-xl border border-border bg-card/85 p-4 md:flex-row md:items-center md:justify-between">
      <div v-if="lastLesson" class="flex min-w-0 items-center gap-3">
        <div class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-primary/10 text-primary">
          <BookmarkCheck class="size-4" />
        </div>
        <div class="min-w-0">
          <p class="text-[11px] font-medium text-muted-foreground">
            {{ isEn ? "Continue Where You Left Off" : "Lanjutkan Pelajaran Terakhir" }}
          </p>
          <a
            :href="localizedPath(lastLesson.route)"
            class="inline-flex max-w-full items-center gap-1.5 truncate text-xs font-semibold text-foreground hover:text-primary hover:underline"
          >
            <span class="truncate">{{ lastLesson.title }}</span>
            <ArrowRight class="size-3.5 shrink-0 text-primary" />
          </a>
        </div>
      </div>

      <div v-else class="flex min-w-0 items-center gap-3">
        <div class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-primary/10 text-primary">
          <BookOpen class="size-4" />
        </div>
        <div class="min-w-0">
          <p class="text-xs font-semibold text-foreground">
            {{
              isEn
                ? "New to Networking? Start Gently Here"
                : "Baru Mulai Belajar Jaringan? Mulai Pelan-Pelan di Sini"
            }}
          </p>
          <p class="text-[11px] text-muted-foreground">
            {{
              isEn
                ? "Follow our calm beginner roadmap or open the plain-language glossary anytime."
                : "Ikuti jalur pemula bebas stres atau buka kamus istilah ringan kapan saja."
            }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 shrink-0 text-xs">
        <a
          :href="localizedPath('/guide/introduction')"
          class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 font-medium text-foreground transition-colors hover:border-primary/50"
        >
          <span>{{ isEn ? "Beginner Path" : "Jalur Pemula" }}</span>
        </a>
        <a
          :href="localizedPath('/tools/glossary')"
          class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 font-medium text-foreground transition-colors hover:border-primary/50"
        >
          <span>{{ isEn ? "Glossary" : "Kamus Pemula" }}</span>
        </a>
        <a
          :href="localizedPath('/about/support')"
          class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          <Heart class="size-3.5 text-rose-500" />
          <span>{{ isEn ? "Support / QRIS" : "Dukung / QRIS" }}</span>
        </a>
      </div>
    </Card>
  </div>
</template>
