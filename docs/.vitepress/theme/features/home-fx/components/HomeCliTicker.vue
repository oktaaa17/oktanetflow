<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useData } from "vitepress";
import { ArrowRight, Calculator, Terminal, Video } from "lucide-vue-next";

interface TickerItem {
  vendor: string;
  command: string;
  hrefId: string;
  hrefEn: string;
}

const ITEMS: TickerItem[] = [
  {
    vendor: "Cisco IOS",
    command: "show vlan brief · router ospf 1 · ip route 0.0.0.0/0",
    hrefId: "/ecosystem/cisco/index",
    hrefEn: "/en/ecosystem/cisco/index",
  },
  {
    vendor: "MikroTik",
    command: "/interface bridge vlan print · /routing ospf instance",
    hrefId: "/ecosystem/mikrotik/index",
    hrefEn: "/en/ecosystem/mikrotik/index",
  },
  {
    vendor: "VLSM Tools",
    command: "192.168.10.0/24 → /25 · /26 · /27 · /30",
    hrefId: "/tools/vlsm",
    hrefEn: "/en/tools/vlsm",
  },
  {
    vendor: "Linux & Proxmox",
    command: "ip -br addr · ss -tulnp · qm list",
    hrefId: "/infra/index",
    hrefEn: "/en/infra/index",
  },
];

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));
const activeIndex = ref(0);
let timer: ReturnType<typeof setInterval> | null = null;

const activeItem = computed(() => ITEMS[activeIndex.value] ?? ITEMS[0]);

onMounted(() => {
  timer = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % ITEMS.length;
  }, 3800);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>

<template>
  <div class="vp-raw mt-5 flex flex-col gap-2.5">
    <a
      :href="isEn ? activeItem.hrefEn : activeItem.hrefId"
      class="inline-flex max-w-full items-center gap-2.5 self-start rounded-full border border-border bg-card/85 px-3.5 py-1.5 text-xs shadow-xs backdrop-blur-xs transition-all hover:border-primary/60"
    >
      <Terminal class="size-3.5 shrink-0 text-primary" />
      <span class="shrink-0 font-semibold text-foreground">{{ activeItem.vendor }}</span>
      <span class="min-w-0 truncate font-mono text-[11px] text-muted-foreground">
        {{ activeItem.command }}
      </span>
      <ArrowRight class="size-3.5 shrink-0 text-primary" />
    </a>

    <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <a
        :href="isEn ? '/en/tools/vlsm' : '/tools/vlsm'"
        class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-2.5 py-1 transition-colors hover:border-primary/50 hover:text-foreground"
      >
        <Calculator class="size-3.5 text-primary" />
        <span>{{ isEn ? "VLSM Calculator" : "Kalkulator VLSM" }}</span>
      </a>
      <a
        :href="isEn ? '/en/tools/cli-reference' : '/tools/cli-reference'"
        class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-2.5 py-1 transition-colors hover:border-primary/50 hover:text-foreground"
      >
        <Terminal class="size-3.5 text-primary" />
        <span>{{ isEn ? "CLI Comparator" : "Komparator CLI" }}</span>
      </a>
      <a
        :href="isEn ? '/en/guide/introduction' : '/guide/introduction'"
        class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-2.5 py-1 transition-colors hover:border-primary/50 hover:text-foreground"
      >
        <Video class="size-3.5 text-primary" />
        <span>{{ isEn ? "Video Guides & Labs" : "Video Panduan & Lab" }}</span>
      </a>
    </div>
  </div>
</template>
