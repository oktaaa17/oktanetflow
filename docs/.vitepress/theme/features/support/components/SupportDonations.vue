<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useData } from "vitepress";
import {
  Coffee,
  ExternalLink,
  Heart,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-vue-next";
import { Badge } from "@/.vitepress/theme/components/ui/badge";
import { Card } from "@/.vitepress/theme/components/ui/card";
import { SUPPORT_CONFIG } from "../data/supportConfig";

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const qrisReady = ref(false);

onMounted(() => {
  if (typeof window === "undefined" || typeof Image === "undefined") return;
  const probe = new Image();
  probe.onload = () => {
    if (probe.naturalWidth > 0) {
      qrisReady.value = true;
    }
  };
  probe.onerror = () => {
    qrisReady.value = false;
  };
  probe.src = SUPPORT_CONFIG.qrisImagePath;
});
</script>

<template>
  <section class="vp-raw my-6 space-y-6">
    <!-- Top Comfort Banner -->
    <Card class="border-border bg-card p-5">
      <div class="flex flex-wrap items-start gap-3">
        <div class="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-primary/10 text-primary">
          <Heart class="size-5" />
        </div>
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-base font-semibold text-foreground">
              {{
                isEn
                  ? "Open Learning Forever — Voluntary Support"
                  : "Akses Belajar Gratis Selamanya — Dukungan Sukarela"
              }}
            </h3>
            <Badge variant="success" class="text-[11px]">
              {{ isEn ? "100% Ad-Free & Open" : "100% Bebas Iklan & Terbuka" }}
            </Badge>
          </div>
          <p class="text-xs leading-relaxed text-muted-foreground">
            {{
              isEn
                ? "Every guide, lab topology, VLSM calculator, CLI tool, Lo-Fi player, and voice reader on Oktanetflow is free to study at your own pace. Voluntary contributions help keep the labs growing."
                : "Seluruh materi, file praktikum, Kalkulator VLSM, Komparator CLI, musik fokus Lo-Fi, dan suara artikel di Oktanetflow gratis dipelajari sesuai ritme Anda. Dukungan sukarela membantu pengembangan lab berikutnya."
            }}
          </p>
        </div>
      </div>
    </Card>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <!-- QRIS Scan Box -->
      <Card class="lg:col-span-5 min-w-0 gap-4 p-5">
        <div class="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <QrCode class="size-4 shrink-0 text-primary" />
            <h4 class="text-sm font-semibold text-foreground">QRIS Indonesia</h4>
          </div>
          <Badge variant="outline" class="max-w-full whitespace-normal break-words font-mono text-[10px]">
            {{ SUPPORT_CONFIG.merchantName }}
          </Badge>
        </div>

        <div class="flex flex-col items-center justify-center rounded-xl border border-border bg-white p-4 text-center text-slate-800 shadow-2xs">
          <img
            v-if="qrisReady"
            :src="SUPPORT_CONFIG.qrisImagePath"
            :alt="isEn ? 'Oktanetflow QRIS Donation Code' : 'Kode QRIS Donasi Oktanetflow'"
            class="max-h-72 w-auto rounded-lg object-contain"
          />

          <div
            v-else
            class="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-slate-600"
          >
            <QrCode class="size-10 text-slate-400" />
            <p class="text-xs font-semibold text-slate-700">
              {{ isEn ? "QRIS Image Slot Ready" : "Slot Gambar QRIS Siap Dipasang" }}
            </p>
            <p class="max-w-xs text-[11px] leading-snug text-slate-500">
              {{
                isEn
                  ? "Drop your QRIS PNG image at docs/public/qris-oktanetflow.png and it will appear automatically here."
                  : "Simpan file PNG QRIS Anda di docs/public/qris-oktanetflow.png agar otomatis tampil di bingkai ini."
              }}
            </p>
          </div>
        </div>

        <p class="text-[11px] leading-relaxed text-muted-foreground">
          {{ isEn ? SUPPORT_CONFIG.qrisNote.en : SUPPORT_CONFIG.qrisNote.id }}
        </p>

        <div class="flex flex-wrap gap-1.5">
          <Badge
            v-for="app in SUPPORT_CONFIG.supportedApps"
            :key="app"
            variant="secondary"
            class="text-[10px]"
          >
            {{ app }}
          </Badge>
        </div>
      </Card>

      <!-- Alternative Platforms + Transparency -->
      <div class="lg:col-span-7 flex flex-col gap-4">
        <Card class="gap-3.5 p-5">
          <div class="flex items-center gap-2">
            <Coffee class="size-4 text-primary" />
            <h4 class="text-sm font-semibold text-foreground">
              {{ isEn ? "Other Ways to Support" : "Pilihan Dukungan Lainnya" }}
            </h4>
          </div>

          <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div
              v-for="channel in SUPPORT_CONFIG.channels"
              :key="channel.id"
              class="flex flex-col justify-between gap-2 rounded-lg border border-border bg-muted/25 p-3"
            >
              <div class="space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-foreground">{{ channel.name }}</span>
                  <Badge variant="outline" class="text-[10px]">
                    {{ isEn ? channel.badge.en : channel.badge.id }}
                  </Badge>
                </div>
                <p class="text-[11px] leading-snug text-muted-foreground">
                  {{ isEn ? channel.description.en : channel.description.id }}
                </p>
              </div>

              <a
                v-if="channel.url"
                :href="channel.url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <span>{{ isEn ? "Open Link" : "Buka Tautan" }}</span>
                <ExternalLink class="size-3" />
              </a>
              <span
                v-else
                class="font-mono text-[10px] text-muted-foreground"
              >
                {{
                  isEn
                    ? "Set URL in supportConfig.ts"
                    : "Isi URL di supportConfig.ts"
                }}
              </span>
            </div>
          </div>
        </Card>

        <Card class="gap-3 p-5">
          <div class="flex items-center gap-2">
            <ShieldCheck class="size-4 text-emerald-500" />
            <h4 class="text-sm font-semibold text-foreground">
              {{ isEn ? "Where Community Support Goes" : "Ke Mana Dukungan Disalurkan?" }}
            </h4>
          </div>

          <ul class="space-y-2 text-xs text-muted-foreground">
            <li
              v-for="(item, idx) in SUPPORT_CONFIG.transparencyItems"
              :key="idx"
              class="flex items-start gap-2"
            >
              <Sparkles class="mt-0.5 size-3.5 shrink-0 text-primary" />
              <span>{{ isEn ? item.en : item.id }}</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  </section>
</template>
