<script setup lang="ts">
import { useVlsmCalculator } from "@/.vitepress/theme/features/vlsm/composables/useVlsmCalculator";
import { useVlsmI18n } from "@/.vitepress/theme/features/vlsm/composables/useVlsmI18n";
import VlsmNetworkConfig from "@/.vitepress/theme/features/vlsm/components/VlsmNetworkConfig.vue";
import VlsmRequirementsEditor from "@/.vitepress/theme/features/vlsm/components/VlsmRequirementsEditor.vue";
import VlsmAddressMap from "@/.vitepress/theme/features/vlsm/components/VlsmAddressMap.vue";
import VlsmAllocationTable from "@/.vitepress/theme/features/vlsm/components/VlsmAllocationTable.vue";
import VlsmSubnetInspector from "@/.vitepress/theme/features/vlsm/components/VlsmSubnetInspector.vue";
import VlsmExportBar from "@/.vitepress/theme/features/vlsm/components/VlsmExportBar.vue";

const { locale, t } = useVlsmI18n();
const {
  majorCidr,
  rfc3021PointToPoint,
  requirements,
  result,
  selectedSubnet,
  copiedKey,
  presets,
  applyPreset,
  resetToDefault,
  addRequirement,
  removeRequirement,
  selectSubnet,
  copyText,
  downloadCsv,
  downloadJson,
  copyMarkdown,
  copyShareUrl,
} = useVlsmCalculator();
</script>

<template>
  <section class="vp-raw my-6 space-y-4">
    <div class="space-y-1">
      <h2 class="text-lg font-semibold tracking-tight text-foreground">
        {{ t.title }}
      </h2>
      <p class="text-xs leading-relaxed text-muted-foreground">
        {{ t.subtitle }}
      </p>
    </div>

    <VlsmNetworkConfig
      v-model:major-cidr="majorCidr"
      v-model:rfc3021="rfc3021PointToPoint"
      :summary="result.summary"
      :error-code="result.errorCode"
      :presets="presets"
      :t="t"
      @apply-preset="applyPreset"
      @reset="resetToDefault"
    />

    <VlsmRequirementsEditor
      :requirements="requirements"
      :t="t"
      @add="addRequirement"
      @remove="removeRequirement"
    />

    <template v-if="result.valid && result.summary && result.subnets.length > 0">
      <VlsmAddressMap
        :summary="result.summary"
        :subnets="result.subnets"
        :free-blocks="result.freeBlocks"
        :selected-id="selectedSubnet?.id ?? null"
        :t="t"
        @select="selectSubnet"
      />

      <VlsmAllocationTable
        :subnets="result.subnets"
        :selected-id="selectedSubnet?.id ?? null"
        :copied-key="copiedKey"
        :t="t"
        @select="selectSubnet"
        @copy="copyText"
      />

      <VlsmSubnetInspector
        :subnet="selectedSubnet"
        :copied-key="copiedKey"
        :t="t"
        @copy="copyText"
      />

      <VlsmExportBar
        :disabled="result.subnets.length === 0"
        :copied-key="copiedKey"
        :t="t"
        @copy-markdown="copyMarkdown(locale)"
        @download-csv="downloadCsv"
        @download-json="downloadJson"
        @copy-share-url="copyShareUrl"
      />
    </template>
  </section>
</template>
