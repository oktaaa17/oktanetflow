<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useData } from "vitepress";
import { Eye } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { useAppearancePrefs } from "../../appearance/composables/useAppearancePrefs";

const { lang } = useData();
const isEn = computed(() => lang.value.toLowerCase().startsWith("en"));

const isMounted = ref(false);
const { prefs, setZenMode } = useAppearancePrefs();

onMounted(() => {
  isMounted.value = true;
});
</script>

<template>
  <Teleport v-if="isMounted && prefs.zenMode" to="body">
    <div class="vp-raw fixed top-20 right-4 z-[95]">
      <Button
        variant="secondary"
        size="sm"
        type="button"
        class="gap-1.5 shadow-md"
        @click="setZenMode(false)"
      >
        <Eye class="size-3.5 text-primary" />
        <span>{{ isEn ? "Exit Zen Mode" : "Keluar Mode Tenang" }}</span>
      </Button>
    </div>
  </Teleport>
</template>
