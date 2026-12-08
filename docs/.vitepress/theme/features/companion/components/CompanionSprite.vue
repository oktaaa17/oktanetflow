<script setup lang="ts">
import { computed } from "vue";
import type { CompanionMood, CompanionPetId } from "../types";

const props = withDefaults(
  defineProps<{
    pet: CompanionPetId;
    mood?: CompanionMood;
    leftFootStrideX?: number;
    rightFootStrideX?: number;
    leftFootOffset?: number;
    rightFootOffset?: number;
    preview?: boolean;
  }>(),
  {
    mood: "resting",
    leftFootStrideX: 0,
    rightFootStrideX: 0,
    leftFootOffset: 0,
    rightFootOffset: 0,
    preview: false,
  }
);

const LEG_POSITIONS: Partial<Record<CompanionPetId, { left: number; right: number }>> = {
  rj45: { left: 31, right: 45 },
  router: { left: 24, right: 44 },
  packet: { left: 27, right: 41 },
  switch: { left: 22, right: 46 },
  compass: { left: 27, right: 41 },
  terminal: { left: 24, right: 44 },
  tux: { left: 27, right: 41 },
  ansible: { left: 27, right: 41 },
  daemon: { left: 26, right: 42 },
  rack: { left: 22, right: 46 },
  hypervisor: { left: 24, right: 44 },
  disk: { left: 24, right: 44 },
  shield: { left: 27, right: 41 },
  pipeline: { left: 22, right: 46 },
  cube: { left: 26, right: 42 },
  sql: { left: 27, right: 41 },
  spark: { left: 26, right: 42 },
  keyframe: { left: 27, right: 41 },
  timeline: { left: 22, right: 46 },
  lens: { left: 27, right: 41 },
  palette: { left: 26, right: 42 },
  dumbbell: { left: 24, right: 44 },
  kettlebell: { left: 27, right: 41 },
  timer: { left: 27, right: 41 },
  shaker: { left: 27, right: 41 },
};

const legs = computed(() => LEG_POSITIONS[props.pet] ?? { left: 27, right: 41 });
const activityColor = computed(() =>
  props.mood === "walking" ? "#f59e0b" : "#22c55e"
);
</script>

<template>
  <svg
    :class="preview ? 'block h-[22px] w-9 shrink-0' : 'block'"
    :width="preview ? undefined : 68"
    :height="preview ? undefined : 42"
    viewBox="0 0 68 42"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <!-- 1. RJ-45 Plug -->
    <template v-if="pet === 'rj45'">
      <path
        d="M16 27 C9 27, 4 21, 7 15 C9 11, 2 10, 3 18"
        stroke="var(--vp-c-brand-1, #3451b2)"
        stroke-width="3"
        stroke-linecap="round"
        fill="none"
      />
      <rect
        x="14"
        y="18"
        width="12"
        height="14"
        rx="3"
        fill="var(--vp-c-brand-1, #3451b2)"
      />
      <rect
        x="24"
        y="11"
        width="32"
        height="24"
        rx="4"
        fill="var(--vp-c-bg-elv, #202127)"
        stroke="var(--vp-c-border, #3c3f44)"
        stroke-width="2"
      />
      <path
        d="M27 11 L35 5 L41 8 L38 11"
        fill="var(--vp-c-bg-soft, #202127)"
        stroke="var(--vp-c-border, #3c3f44)"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
      <rect x="49" y="14" width="6" height="2" rx="0.5" fill="#fbbf24" />
      <rect x="49" y="18" width="6" height="2" rx="0.5" fill="#fbbf24" />
      <rect x="49" y="22" width="6" height="2" rx="0.5" fill="#fbbf24" />
      <rect x="49" y="26" width="6" height="2" rx="0.5" fill="#fbbf24" />
      <rect x="49" y="30" width="6" height="2" rx="0.5" fill="#fbbf24" />
      <circle cx="30" cy="16" r="2.2" fill="#22c55e" />
      <circle cx="36" cy="16" r="2.2" :fill="activityColor" />
      <circle cx="34" cy="24" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="43" cy="24" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
      <path
        d="M36 28 Q38.5 30.5 41 28"
        stroke="var(--vp-c-text-1, #dfdfd6)"
        stroke-width="1.6"
        stroke-linecap="round"
        fill="none"
      />
    </template>

    <!-- 2. Mini Router -->
    <template v-else-if="pet === 'router'">
      <!-- Dual Antennas -->
      <line
        x1="21"
        y1="15"
        x2="17"
        y2="4"
        stroke="var(--vp-c-border, #3c3f44)"
        stroke-width="2.5"
        stroke-linecap="round"
      />
      <circle cx="17" cy="4" r="2.1" fill="var(--vp-c-brand-1, #3451b2)" />
      <line
        x1="47"
        y1="15"
        x2="51"
        y2="4"
        stroke="var(--vp-c-border, #3c3f44)"
        stroke-width="2.5"
        stroke-linecap="round"
      />
      <circle cx="51" cy="4" r="2.1" fill="var(--vp-c-brand-1, #3451b2)" />
      <!-- Signal arcs -->
      <path
        d="M29 9 Q34 5 39 9"
        stroke="var(--vp-c-brand-1, #3451b2)"
        stroke-width="1.6"
        stroke-linecap="round"
        fill="none"
      />
      <path
        d="M31.5 12 Q34 9.5 36.5 12"
        stroke="var(--vp-c-brand-1, #3451b2)"
        stroke-width="1.6"
        stroke-linecap="round"
        fill="none"
      />
      <!-- Router chassis -->
      <rect
        x="12"
        y="15"
        width="44"
        height="20"
        rx="5"
        fill="var(--vp-c-bg-elv, #202127)"
        stroke="var(--vp-c-border, #3c3f44)"
        stroke-width="2"
      />
      <rect
        x="13"
        y="16"
        width="42"
        height="4.5"
        rx="2.5"
        fill="var(--vp-c-brand-1, #3451b2)"
        opacity="0.85"
      />
      <!-- Status LEDs -->
      <circle cx="19" cy="24" r="1.8" fill="#22c55e" />
      <circle cx="19" cy="29.5" r="1.8" :fill="activityColor" />
      <!-- Cute eyes & smile -->
      <circle cx="32" cy="25.5" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="43" cy="25.5" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
      <path
        d="M35 29.5 Q37.5 32 40 29.5"
        stroke="var(--vp-c-text-1, #dfdfd6)"
        stroke-width="1.6"
        stroke-linecap="round"
        fill="none"
      />
      <!-- Tiny WAN port badge on right -->
      <rect x="49" y="24" width="4" height="5" rx="1" fill="#fbbf24" opacity="0.9" />
    </template>

    <!-- 3. Data Packet (IP Datagram) -->
    <template v-else-if="pet === 'packet'">
      <!-- Motion data-bit trail -->
      <line
        x1="5"
        y1="17"
        x2="12"
        y2="17"
        stroke="var(--vp-c-brand-1, #3451b2)"
        stroke-width="2.2"
        stroke-linecap="round"
      />
      <line
        x1="3"
        y1="23"
        x2="11"
        y2="23"
        stroke="var(--vp-c-brand-1, #3451b2)"
        stroke-width="2.2"
        stroke-linecap="round"
        opacity="0.7"
      />
      <line
        x1="7"
        y1="29"
        x2="12"
        y2="29"
        stroke="var(--vp-c-brand-1, #3451b2)"
        stroke-width="2.2"
        stroke-linecap="round"
        opacity="0.45"
      />
      <!-- Packet body -->
      <rect
        x="15"
        y="10"
        width="38"
        height="25"
        rx="5"
        fill="var(--vp-c-bg-elv, #202127)"
        stroke="var(--vp-c-border, #3c3f44)"
        stroke-width="2"
      />
      <!-- IP/TCP Header strip -->
      <rect
        x="16"
        y="11"
        width="36"
        height="7"
        rx="3"
        fill="var(--vp-c-brand-1, #3451b2)"
      />
      <!-- Header bit indicators -->
      <circle cx="22" cy="14.5" r="1.4" fill="#ffffff" opacity="0.9" />
      <circle cx="27" cy="14.5" r="1.4" fill="#ffffff" opacity="0.65" />
      <circle cx="46" cy="14.5" r="1.8" :fill="activityColor" />
      <!-- Checksum gold tab on front -->
      <rect x="46" y="21" width="5" height="9" rx="1.5" fill="#fbbf24" />
      <!-- Cute eyes & smile -->
      <circle cx="28" cy="24" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="38" cy="24" r="2.1" fill="var(--vp-c-text-1, #dfdfd6)" />
      <path
        d="M30.5 28.5 Q33 31 35.5 28.5"
        stroke="var(--vp-c-text-1, #dfdfd6)"
        stroke-width="1.6"
        stroke-linecap="round"
        fill="none"
      />
    </template>

    <!-- 4. Core Switch L2 -->
    <template v-else-if="pet === 'switch'">
      <!-- Rack mount ears -->
      <rect
        x="6"
        y="18"
        width="4"
        height="13"
        rx="1.5"
        fill="var(--vp-c-brand-1, #3451b2)"
      />
      <rect
        x="58"
        y="18"
        width="4"
        height="13"
        rx="1.5"
        fill="var(--vp-c-brand-1, #3451b2)"
      />
      <!-- Switch chassis -->
      <rect
        x="10"
        y="14"
        width="48"
        height="21"
        rx="4"
        fill="var(--vp-c-bg-elv, #202127)"
        stroke="var(--vp-c-border, #3c3f44)"
        stroke-width="2"
      />
      <!-- Top accent bar -->
      <rect
        x="11"
        y="15"
        width="46"
        height="3.5"
        rx="1.5"
        fill="var(--vp-c-brand-1, #3451b2)"
      />
      <!-- 4 Mini RJ-45 Ports + Port LEDs -->
      <circle cx="16.5" cy="21.5" r="1.3" fill="#22c55e" />
      <circle cx="22.5" cy="21.5" r="1.3" :fill="activityColor" />
      <circle cx="28.5" cy="21.5" r="1.3" fill="#22c55e" />
      <circle cx="34.5" cy="21.5" r="1.3" :fill="activityColor" />
      <rect x="14.5" y="24.5" width="4" height="5" rx="0.8" fill="#fbbf24" />
      <rect x="20.5" y="24.5" width="4" height="5" rx="0.8" fill="#fbbf24" />
      <rect x="26.5" y="24.5" width="4" height="5" rx="0.8" fill="#fbbf24" />
      <rect x="32.5" y="24.5" width="4" height="5" rx="0.8" fill="#fbbf24" />
      <!-- Cute eyes & smile -->
      <circle cx="43" cy="23.5" r="2" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="51" cy="23.5" r="2" fill="var(--vp-c-text-1, #dfdfd6)" />
      <path
        d="M44.5 28 Q47 30.2 49.5 28"
        stroke="var(--vp-c-text-1, #dfdfd6)"
        stroke-width="1.6"
        stroke-linecap="round"
        fill="none"
      />
    </template>

    <!-- 5. Sysadmin / Terminal / Linux Pets -->
    <template v-else-if="pet === 'terminal' || pet === 'ansible' || pet === 'daemon'">
      <rect x="14" y="9" width="40" height="26" rx="5" fill="var(--vp-c-bg-elv, #202127)" stroke="var(--vp-c-border, #3c3f44)" stroke-width="2" />
      <rect x="15" y="10" width="38" height="5" rx="2" fill="var(--vp-c-brand-1, #3451b2)" />
      <circle cx="19" cy="12.5" r="1" fill="#ef4444" />
      <circle cx="23" cy="12.5" r="1" fill="#f59e0b" />
      <circle cx="27" cy="12.5" r="1" fill="#22c55e" />
      <path d="M21 21 L26 24 L21 27" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <line x1="29" y1="27" x2="36" y2="27" :stroke="activityColor" stroke-width="2" stroke-linecap="round" />
      <circle cx="42" cy="22" r="1.8" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="48" cy="22" r="1.8" fill="var(--vp-c-text-1, #dfdfd6)" />
      <path d="M43 27 Q45 29 47 27" stroke="var(--vp-c-text-1, #dfdfd6)" stroke-width="1.5" stroke-linecap="round" fill="none" />
    </template>

    <template v-else-if="pet === 'tux'">
      <ellipse cx="34" cy="22" rx="13" ry="14" fill="var(--vp-c-bg-elv, #202127)" stroke="var(--vp-c-border, #3c3f44)" stroke-width="2" />
      <ellipse cx="34" cy="25" rx="8.5" ry="9.5" fill="var(--vp-c-bg-soft, #f6f6f7)" />
      <circle cx="30" cy="18" r="1.8" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="38" cy="18" r="1.8" fill="var(--vp-c-text-1, #dfdfd6)" />
      <polygon points="31,21 37,21 34,24.5" fill="#f59e0b" />
      <circle cx="44" cy="12" r="2.2" :fill="activityColor" />
    </template>

    <!-- 6. Hosting / Server Rack / Storage Pets -->
    <template v-else-if="pet === 'rack' || pet === 'hypervisor' || pet === 'disk'">
      <rect x="14" y="10" width="40" height="25" rx="4" fill="var(--vp-c-bg-elv, #202127)" stroke="var(--vp-c-border, #3c3f44)" stroke-width="2" />
      <line x1="18" y1="17" x2="50" y2="17" stroke="var(--vp-c-border, #3c3f44)" stroke-width="1.5" />
      <line x1="18" y1="25" x2="50" y2="25" stroke="var(--vp-c-border, #3c3f44)" stroke-width="1.5" />
      <circle cx="20" cy="13.5" r="1.5" fill="#22c55e" />
      <circle cx="25" cy="13.5" r="1.5" :fill="activityColor" />
      <circle cx="20" cy="21" r="1.5" fill="#22c55e" />
      <circle cx="40" cy="21" r="1.8" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="47" cy="21" r="1.8" fill="var(--vp-c-text-1, #dfdfd6)" />
      <path d="M41.5 29 Q43.5 31 45.5 29" stroke="var(--vp-c-text-1, #dfdfd6)" stroke-width="1.5" stroke-linecap="round" fill="none" />
    </template>

    <!-- 7. Fitness / Dumbbell / Kettlebell / Timer / Shaker -->
    <template v-else-if="pet === 'dumbbell' || pet === 'kettlebell'">
      <rect x="10" y="13" width="8" height="19" rx="2.5" fill="var(--vp-c-brand-1, #3451b2)" />
      <rect x="50" y="13" width="8" height="19" rx="2.5" fill="var(--vp-c-brand-1, #3451b2)" />
      <rect x="18" y="19" width="32" height="7" rx="3" fill="var(--vp-c-bg-elv, #202127)" stroke="var(--vp-c-border, #3c3f44)" stroke-width="2" />
      <circle cx="30" cy="22.5" r="1.6" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="38" cy="22.5" r="1.6" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="34" cy="14" r="2.1" :fill="activityColor" />
    </template>

    <!-- 8. Portal / Data / Edit / Timer / Shield Generic Cute Core -->
    <template v-else>
      <rect x="17" y="10" width="34" height="25" rx="7" fill="var(--vp-c-bg-elv, #202127)" stroke="var(--vp-c-brand-1, #3451b2)" stroke-width="2" />
      <circle cx="24" cy="16" r="2" :fill="activityColor" />
      <circle cx="44" cy="16" r="2" fill="#22c55e" />
      <circle cx="29" cy="23" r="2" fill="var(--vp-c-text-1, #dfdfd6)" />
      <circle cx="39" cy="23" r="2" fill="var(--vp-c-text-1, #dfdfd6)" />
      <path d="M31 28 Q34 30.5 37 28" stroke="var(--vp-c-text-1, #dfdfd6)" stroke-width="1.6" stroke-linecap="round" fill="none" />
    </template>

    <!-- Shared Animated Walking Legs touching bottom: 0 -->
    <line
      :x1="legs.left"
      y1="35"
      :x2="legs.left + leftFootStrideX"
      :y2="41 - Math.max(0, leftFootOffset)"
      stroke="var(--vp-c-text-1, #dfdfd6)"
      stroke-width="2.5"
      stroke-linecap="round"
    />
    <line
      :x1="legs.right"
      y1="35"
      :x2="legs.right + rightFootStrideX"
      :y2="41 - Math.max(0, rightFootOffset)"
      stroke="var(--vp-c-text-1, #dfdfd6)"
      stroke-width="2.5"
      stroke-linecap="round"
    />
  </svg>
</template>
