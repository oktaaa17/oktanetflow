<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { ArrowRight, CheckCircle2, Compass, HeartHandshake } from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { useBeginnerSpace } from "../composables/useBeginnerSpace";
import { BEGINNER_ROADMAP } from "../data/beginnerRoadmap";

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const { getPageNote } = useBeginnerSpace();

function hrefFor(rawRoute: string): string {
  return isEn.value ? `/en${rawRoute}` : rawRoute;
}
</script>

<template>
  <Card class="vp-raw my-6 gap-4 p-5">
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div class="flex items-start gap-2.5">
        <div class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-primary/10 text-primary">
          <Compass class="size-4" />
        </div>
        <div>
          <h3 class="text-sm font-semibold text-foreground">
            {{
              isEn
                ? "Calm Beginner Starter Path (Learn at Your Own Pace)"
                : "Jalur Mulai Santai untuk Pemula (Sesuai Ritmemu)"
            }}
          </h3>
          <p class="text-xs text-muted-foreground">
            {{
              isEn
                ? "No deadlines, no rush. Follow one small step whenever you are ready."
                : "Tanpa tenggat waktu dan tanpa tekanan. Ikuti satu langkah ringan kapan pun Anda siap."
            }}
          </p>
        </div>
      </div>

      <Badge variant="outline" class="gap-1 text-[10px]">
        <HeartHandshake class="size-3 text-emerald-500" />
        <span>{{ isEn ? "Self-Paced" : "Bebas Stres" }}</span>
      </Badge>
    </div>

    <div class="grid grid-cols-1 gap-2.5">
      <a
        v-for="item in BEGINNER_ROADMAP"
        :key="item.step"
        :href="hrefFor(item.route)"
        class="group flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/25 p-3 transition-colors hover:border-primary/50 hover:bg-muted/45"
      >
        <div class="flex min-w-0 items-start gap-3">
          <Badge variant="secondary" class="mt-0.5 shrink-0 font-mono text-[10px]">
            {{ isEn ? item.tag.en : item.tag.id }}
          </Badge>
          <div class="min-w-0 space-y-0.5">
            <p class="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <span>{{ isEn ? item.title.en : item.title.id }}</span>
              <CheckCircle2
                v-if="getPageNote(item.route).pace === 'comfortable'"
                class="size-3.5 shrink-0 text-emerald-500"
              />
            </p>
            <p class="text-[11px] leading-snug text-muted-foreground">
              {{ isEn ? item.summary.en : item.summary.id }}
            </p>
          </div>
        </div>
        <ArrowRight class="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </a>
    </div>
  </Card>
</template>
