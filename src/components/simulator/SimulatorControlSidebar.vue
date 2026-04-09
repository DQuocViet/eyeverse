<script setup lang="ts">
import { storeToRefs } from 'pinia'

import CompareToggle from '@/components/simulator/CompareToggle.vue'
import ConditionTabs from '@/components/simulator/ConditionTabs.vue'
import ContentSourcePicker from '@/components/simulator/ContentSourcePicker.vue'
import CustomImagePanel from '@/components/simulator/CustomImagePanel.vue'
import CustomTextPanel from '@/components/simulator/CustomTextPanel.vue'
import PresetButtons from '@/components/simulator/PresetButtons.vue'
import SceneTabs from '@/components/simulator/SceneTabs.vue'
import SeveritySlider from '@/components/simulator/SeveritySlider.vue'
import { useSimulatorStore } from '@/stores/simulator'

const store = useSimulatorStore()
const { contentMode } = storeToRefs(store)
</script>

<template>
  <!-- Single stacked panel: condition → tuning → source → scene (preset) → compare -->
  <div
    class="flex min-h-0 min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-4 space-y-5 sm:p-5 lg:h-full"
  >
    <section>
      <ConditionTabs layout="stack" />
    </section>

    <section class="space-y-3 border-t border-white/8 pt-4">
      <p
        class="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600"
      >
        {{ $t('simulator.panel.adjust') }}
      </p>
      <SeveritySlider embedded />
      <PresetButtons />
    </section>

    <section class="space-y-3 border-t border-white/8 pt-4">
      <ContentSourcePicker layout="stack" />
      <CustomTextPanel
        v-if="contentMode === 'custom_text'"
        embedded
      />
      <CustomImagePanel
        v-if="contentMode === 'custom_image'"
        embedded
      />
    </section>

    <section
      v-if="contentMode === 'preset_scene'"
      class="border-t border-white/8 pt-4"
    >
      <SceneTabs layout="stack" />
    </section>

    <section class="border-t border-white/8 pt-4">
      <CompareToggle compact />
    </section>
  </div>
</template>
