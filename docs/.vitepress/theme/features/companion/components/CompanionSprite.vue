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

const LEG_POSITIONS: Record<CompanionPetId, { left: number; right: number }> = {
  rj45: { left: 31, right: 45 },
  router: { left: 24, right: 44 },
  packet: { left: 27, right: 41 },
  switch: { left: 22, right: 46 },
};

const legs = computed(() => LEG_POSITIONS[props.pet] ?? LEG_POSITIONS.rj45);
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
    <template v-else>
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
