<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useData } from "vitepress";
import { ArrowRight, BookOpen, Calculator, Terminal, Video } from "lucide-vue-next";
import {
  getCurrentSubdomain,
  resolveFieldContent,
} from "@/.vitepress/shared/contentResolver";
import type { SubdomainKey } from "@/.vitepress/shared/subdomains";

interface TickerItem {
  vendor: string;
  command: string;
  hrefId: string;
  hrefEn: string;
}

interface QuickPill {
  icon: "calc" | "terminal" | "video" | "book";
  labelId: string;
  labelEn: string;
  hrefId: string;
  hrefEn: string;
}

interface HomeTickerPack {
  items: TickerItem[];
  pills: QuickPill[];
}

const TICKER_BY_FIELD: Partial<Record<SubdomainKey, HomeTickerPack>> & {
  net: HomeTickerPack;
} = {
  net: {
    items: [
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
    ],
    pills: [
      {
        icon: "calc",
        labelId: "Kalkulator VLSM",
        labelEn: "VLSM Calculator",
        hrefId: "/tools/vlsm",
        hrefEn: "/en/tools/vlsm",
      },
      {
        icon: "terminal",
        labelId: "Komparator CLI",
        labelEn: "CLI Comparator",
        hrefId: "/tools/cli-reference",
        hrefEn: "/en/tools/cli-reference",
      },
      {
        icon: "video",
        labelId: "Video Panduan & Lab",
        labelEn: "Video Guides & Labs",
        hrefId: "/guide/introduction",
        hrefEn: "/en/guide/introduction",
      },
    ],
  },
  root: {
    items: [
      {
        vendor: "Oktaflow v2",
        command: "net · sys · host · data · edit · fit — 1 platform",
        hrefId: "/hub/index",
        hrefEn: "/en/hub/index",
      },
      {
        vendor: "Engineering Hub",
        command: "JNCIA-Junos · CCNA · Linux Ansible · Proxmox VE",
        hrefId: "/hub/index",
        hrefEn: "/en/hub/index",
      },
    ],
    pills: [
      {
        icon: "book",
        labelId: "Jelajahi Hub",
        labelEn: "Explore Hubs",
        hrefId: "/hub/index",
        hrefEn: "/en/hub/index",
      },
      {
        icon: "terminal",
        labelId: "Tentang Ekosistem",
        labelEn: "About Ecosystem",
        hrefId: "/about/project",
        hrefEn: "/en/about/project",
      },
    ],
  },
  sys: {
    items: [
      {
        vendor: "Linux Shell",
        command: "systemctl status · journalctl -xe · ss -tulnp",
        hrefId: "/guide/introduction",
        hrefEn: "/en/guide/introduction",
      },
      {
        vendor: "Ansible",
        command: "ansible-playbook site.yml --check --diff",
        hrefId: "/automation/index",
        hrefEn: "/en/automation/index",
      },
    ],
    pills: [
      {
        icon: "terminal",
        labelId: "Komparator CLI Sysadmin",
        labelEn: "Sysadmin CLI Comparator",
        hrefId: "/tools/cli-reference",
        hrefEn: "/en/tools/cli-reference",
      },
      {
        icon: "book",
        labelId: "Kamus Sysadmin",
        labelEn: "Sysadmin Glossary",
        hrefId: "/tools/glossary",
        hrefEn: "/en/tools/glossary",
      },
    ],
  },
  host: {
    items: [
      {
        vendor: "Proxmox VE",
        command: "qm list · pct list · pvecm status · zpool status",
        hrefId: "/platforms/index",
        hrefEn: "/en/platforms/index",
      },
      {
        vendor: "DNS & Edge",
        command: "dig +short oktaflow.web.id · certbot renew --dry-run",
        hrefId: "/guide/introduction",
        hrefEn: "/en/guide/introduction",
      },
    ],
    pills: [
      {
        icon: "terminal",
        labelId: "Komparator CLI Host",
        labelEn: "Host CLI Comparator",
        hrefId: "/tools/cli-reference",
        hrefEn: "/en/tools/cli-reference",
      },
      {
        icon: "book",
        labelId: "Kamus Hosting",
        labelEn: "Hosting Glossary",
        hrefId: "/tools/glossary",
        hrefEn: "/en/tools/glossary",
      },
    ],
  },
  data: {
    items: [
      {
        vendor: "SQL & Polars",
        command: "SELECT model, count(*) FROM warehouse GROUP BY 1",
        hrefId: "/pipelines/index",
        hrefEn: "/en/pipelines/index",
      },
      {
        vendor: "dbt & Airflow",
        command: "dbt run --select +mart_metrics · dbt test",
        hrefId: "/guide/introduction",
        hrefEn: "/en/guide/introduction",
      },
    ],
    pills: [
      {
        icon: "book",
        labelId: "Kamus Data",
        labelEn: "Data Glossary",
        hrefId: "/tools/glossary",
        hrefEn: "/en/tools/glossary",
      },
      {
        icon: "terminal",
        labelId: "Referensi CLI Data",
        labelEn: "Data CLI Reference",
        hrefId: "/tools/cli-reference",
        hrefEn: "/en/tools/cli-reference",
      },
    ],
  },
  edit: {
    items: [
      {
        vendor: "Motion Lab",
        command: "cubic-bezier(0.22, 1, 0.36, 1) · 60fps keyframe pacing",
        hrefId: "/motion-lab/index",
        hrefEn: "/en/motion-lab/index",
      },
      {
        vendor: "Color & Cut",
        command: "Rec.709 · L-Cut / J-Cut · Diagram Reveal Breakdown",
        hrefId: "/guide/introduction",
        hrefEn: "/en/guide/introduction",
      },
    ],
    pills: [
      {
        icon: "book",
        labelId: "Kamus Motion & Edit",
        labelEn: "Motion & Edit Glossary",
        hrefId: "/tools/glossary",
        hrefEn: "/en/tools/glossary",
      },
      {
        icon: "video",
        labelId: "Panduan Dasar",
        labelEn: "Core Guides",
        hrefId: "/guide/introduction",
        hrefEn: "/en/guide/introduction",
      },
    ],
  },
  fit: {
    items: [
      {
        vendor: "Hypertrophy Log",
        command: "Push / Pull / Legs · RPE 8–9 · +2.5kg progressive overload",
        hrefId: "/programs/index",
        hrefEn: "/en/programs/index",
      },
      {
        vendor: "Nutrition Prep",
        command: "1.8g–2.2g protein/kg · 7–8h sleep recovery",
        hrefId: "/guide/introduction",
        hrefEn: "/en/guide/introduction",
      },
    ],
    pills: [
      {
        icon: "book",
        labelId: "Kamus Fitness",
        labelEn: "Fitness Glossary",
        hrefId: "/tools/glossary",
        hrefEn: "/en/tools/glossary",
      },
      {
        icon: "video",
        labelId: "Program & Split",
        labelEn: "Programs & Splits",
        hrefId: "/programs/index",
        hrefEn: "/en/programs/index",
      },
    ],
  },
};

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));
const pack = resolveFieldContent(TICKER_BY_FIELD, getCurrentSubdomain());

const activeIndex = ref(0);
let timer: ReturnType<typeof setInterval> | null = null;

const activeItem = computed(
  () => pack.items[activeIndex.value] ?? pack.items[0]
);

onMounted(() => {
  timer = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % pack.items.length;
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
        v-for="pill in pack.pills"
        :key="pill.hrefId + pill.labelEn"
        :href="isEn ? pill.hrefEn : pill.hrefId"
        class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-2.5 py-1 transition-colors hover:border-primary/50 hover:text-foreground"
      >
        <Calculator v-if="pill.icon === 'calc'" class="size-3.5 text-primary" />
        <Terminal v-else-if="pill.icon === 'terminal'" class="size-3.5 text-primary" />
        <Video v-else-if="pill.icon === 'video'" class="size-3.5 text-primary" />
        <BookOpen v-else class="size-3.5 text-primary" />
        <span>{{ isEn ? pill.labelEn : pill.labelId }}</span>
      </a>
    </div>
  </div>
</template>
