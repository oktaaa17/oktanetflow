<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { Check, Cable, EyeOff, Palette, RotateCcw, Type } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import CompanionSprite from "../../companion/components/CompanionSprite.vue";
import { useCompanion } from "../../companion/composables/useCompanion";
import { COMPANION_PETS } from "../../companion/data/companionPets";
import { useAppearancePrefs } from "../composables/useAppearancePrefs";
import {
  FONT_PRESETS,
  FONT_SCALE_OPTIONS,
  MONO_FONT_PRESETS,
} from "../data/fontPresets";
import { THEME_PRESETS } from "../data/themePresets";

const { lang, isDark } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const {
  prefs,
  setTheme,
  setFont,
  setMonoFont,
  setScale,
  toggleZenMode,
  resetAppearance,
} = useAppearancePrefs();

const {
  prefs: companionPrefs,
  toggleEnabled: toggleCompanion,
  setShowBubbles,
  setPet,
} = useCompanion();
</script>

<template>
  <div class="flex min-w-0 flex-col gap-3.5 text-xs">
    <!-- Theme Presets -->
    <div class="space-y-1.5">
      <div class="flex items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <Palette class="size-3.5 text-primary" />
          {{ isEn ? "Theme & Gradients" : "Tema & Gradien" }}
        </span>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          @click="resetAppearance"
        >
          <RotateCcw class="size-3" />
          <span>{{ isEn ? "Reset" : "Bawaan" }}</span>
        </button>
      </div>

      <div class="grid grid-cols-1 gap-1.5">
        <button
          v-for="preset in THEME_PRESETS"
          :key="preset.id"
          type="button"
          data-slot="okt-choice"
          :data-active="prefs.theme === preset.id"
          class="flex w-full min-w-0 items-center gap-2.5 rounded-lg text-left transition-colors"
          @click="setTheme(preset.id)"
        >
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-md border border-border shadow-2xs"
            :style="{
              background: isDark ? preset.swatches.darkBg : preset.swatches.lightBg,
            }"
          >
            <span
              class="size-2.5 rounded-full"
              :style="{
                backgroundColor: isDark
                  ? preset.swatches.darkAccent
                  : preset.swatches.lightAccent,
              }"
            />
          </span>

          <span class="min-w-0 flex-1">
            <span class="block truncate font-medium text-foreground">
              {{ isEn ? preset.name.en : preset.name.id }}
            </span>
            <span class="block truncate text-[10px] text-muted-foreground">
              {{ isEn ? preset.description.en : preset.description.id }}
            </span>
          </span>

          <Check
            v-if="prefs.theme === preset.id"
            class="size-3.5 shrink-0 text-primary"
          />
        </button>
      </div>
    </div>

    <!-- Reading Font Options -->
    <div class="space-y-1.5 border-t border-border pt-3">
      <div class="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <Type class="size-3.5 text-primary" />
        {{ isEn ? "Reading Font" : "Font Bacaan" }}
      </div>

      <div class="grid grid-cols-2 gap-1.5">
        <button
          v-for="font in FONT_PRESETS"
          :key="font.id"
          type="button"
          data-slot="okt-choice"
          :data-active="prefs.font === font.id"
          class="flex min-w-0 flex-col rounded-lg text-left transition-colors"
          @click="setFont(font.id)"
        >
          <span class="truncate font-medium text-foreground">
            {{ isEn ? font.name.en : font.name.id }}
          </span>
          <span
            class="truncate text-[10px] text-muted-foreground"
            :style="{ fontFamily: font.cssFamily }"
          >
            {{ font.sampleLabel }}
          </span>
        </button>
      </div>
    </div>

    <!-- Code Font & Text Size -->
    <div class="grid grid-cols-1 gap-2.5 border-t border-border pt-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-medium text-muted-foreground">
          {{ isEn ? "CLI Code Font" : "Font Kode CLI" }}
        </span>
        <div class="flex items-center gap-1">
          <Button
            v-for="mono in MONO_FONT_PRESETS"
            :key="mono.id"
            size="sm"
            :variant="prefs.mono === mono.id ? 'default' : 'outline'"
            type="button"
            class="h-6 px-2 text-[11px]"
            @click="setMonoFont(mono.id)"
          >
            {{ mono.id === "jetbrains-mono" ? "JetBrains" : (isEn ? "Default" : "Bawaan") }}
          </Button>
        </div>
      </div>

      <div class="space-y-1">
        <span class="block text-[11px] font-medium text-muted-foreground">
          {{ isEn ? "Reading Text Size" : "Ukuran Teks Bacaan" }}
        </span>
        <div class="grid grid-cols-4 gap-1">
          <Button
            v-for="item in FONT_SCALE_OPTIONS"
            :key="item.id"
            size="sm"
            :variant="prefs.scale === item.id ? 'default' : 'outline'"
            type="button"
            class="h-7 px-1 text-[11px]"
            @click="setScale(item.id)"
          >
            {{ item.id }}%
          </Button>
        </div>
      </div>

      <!-- Focus & Desktop Buddy Toggles -->
      <div class="space-y-1.5 border-t border-border pt-3">
        <button
          type="button"
          data-slot="okt-choice"
          :data-active="prefs.zenMode"
          :aria-pressed="prefs.zenMode"
          class="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg text-left transition-colors"
          @click="toggleZenMode"
        >
          <span class="flex min-w-0 items-center gap-2">
            <EyeOff class="size-3.5 shrink-0 text-primary" />
            <span class="truncate text-xs font-medium text-foreground">
              {{ isEn ? "Zen Reading Mode" : "Mode Baca Tenang (Zen)" }}
            </span>
          </span>
          <span class="border-l border-border/70 pl-2.5">
            <span
              class="inline-flex min-w-[2.5rem] items-center justify-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide transition-colors"
              :class="
                prefs.zenMode
                  ? 'border-primary/40 bg-primary text-primary-foreground shadow-2xs'
                  : 'border-border bg-muted text-muted-foreground'
              "
            >
              {{ prefs.zenMode ? "ON" : "OFF" }}
            </span>
          </span>
        </button>

        <button
          type="button"
          data-slot="okt-choice"
          data-testid="studio-rj45-toggle"
          :data-active="companionPrefs.enabled"
          :aria-pressed="companionPrefs.enabled"
          class="hidden min-[960px]:grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg text-left transition-colors"
          @click="toggleCompanion"
        >
          <span class="flex min-w-0 items-center gap-2">
            <Cable class="size-3.5 shrink-0 text-primary" />
            <span class="truncate text-xs font-medium text-foreground">
              {{ isEn ? "Network Desktop Buddy" : "Teman Jaringan (Desktop)" }}
            </span>
          </span>
          <span class="border-l border-border/70 pl-2.5">
            <span
              class="inline-flex min-w-[2.5rem] items-center justify-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide transition-colors"
              :class="
                companionPrefs.enabled
                  ? 'border-primary/40 bg-primary text-primary-foreground shadow-2xs'
                  : 'border-border bg-muted text-muted-foreground'
              "
            >
              {{ companionPrefs.enabled ? "ON" : "OFF" }}
            </span>
          </span>
        </button>

        <div
          v-if="companionPrefs.enabled"
          class="hidden min-[960px]:block space-y-2 pt-0.5"
        >
          <div
            role="group"
            :aria-label="isEn ? 'Choose companion pet' : 'Pilih teman layar'"
            class="grid grid-cols-2 gap-1.5"
          >
            <button
              v-for="pet in COMPANION_PETS"
              :key="pet.id"
              type="button"
              data-slot="okt-choice"
              :data-testid="`companion-pet-${pet.id}`"
              :data-active="companionPrefs.pet === pet.id"
              :aria-pressed="companionPrefs.pet === pet.id"
              class="flex min-w-0 items-center gap-2 rounded-lg text-left transition-colors"
              @click="setPet(pet.id)"
            >
              <CompanionSprite :pet="pet.id" mood="resting" preview />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-[11px] font-medium text-foreground">
                  {{ isEn ? pet.name.en : pet.name.id }}
                </span>
                <span class="block truncate text-[10px] text-muted-foreground">
                  {{ isEn ? pet.role.en : pet.role.id }}
                </span>
              </span>
            </button>
          </div>

          <label class="flex cursor-pointer items-center gap-2 px-1 text-[11px] text-muted-foreground">
            <input
              type="checkbox"
              :checked="companionPrefs.showBubbles"
              class="size-3.5 rounded border-border accent-primary"
              @change="setShowBubbles(!companionPrefs.showBubbles)"
            />
            <span>{{ isEn ? "Show buddy study quotes" : "Tampilkan pesan sapaan pet" }}</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>
