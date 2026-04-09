<script setup lang="ts">
import { onMounted, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import SimulatorControlSidebar from '@/components/simulator/SimulatorControlSidebar.vue'
import SimulatorCanvas from '@/components/simulator/SimulatorCanvas.vue'
import { useSimulatorStore } from '@/stores/simulator'
import { applyShareQueryToStore } from '@/utils/simulatorShare'

const { t, locale } = useI18n()
const route = useRoute()
const store = useSimulatorStore()

onMounted(() => {
  applyShareQueryToStore(route.query, store)
  if (store.locale === 'vi' || store.locale === 'en') {
    locale.value = store.locale
  }
})

watchEffect(() => {
  locale.value
  store.setCanvasI18nLabels({
    textEmpty: t('simulator.customText.canvasPlaceholder'),
    imageEmpty: t('simulator.customImage.canvasPlaceholder'),
  })
})

watch(
  () => store.condition,
  () => {
    store.trackEvent('condition_selected', { condition: store.condition })
  },
)

watch(
  () => store.severity,
  (v) => {
    store.trackEvent('severity_changed', { severity: v })
  },
)

watch(
  () => store.compareEnabled,
  (v) => {
    store.trackEvent('compare_toggled', { enabled: v })
  },
)

watch(
  () => store.scene,
  (s) => {
    store.trackEvent('scene_changed', { scene: s })
  },
)

watch(
  () => store.contentMode,
  (mode) => {
    store.trackEvent('content_mode_changed', { mode })
  },
)
</script>

<template>
  <div
    class="mx-auto flex w-full min-w-0 max-w-[min(100%,96rem)] flex-col overflow-x-hidden px-3 py-4 sm:px-5 sm:py-6 lg:min-h-0 lg:flex-1 lg:px-8 lg:py-4"
  >
    <!--
      Mobile: no viewport-height flex chain — sidebar finishes, then preview (scroll in <main>).
      Desktop: grid + flex-1 fills the pane beside the scrollable sidebar.
    -->
    <div
      class="flex w-full min-w-0 flex-col gap-5 sm:gap-6 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(280px,0.34fr)_minmax(0,1fr)] lg:grid-rows-1 lg:items-stretch lg:gap-8 xl:gap-10"
    >
      <SimulatorControlSidebar
        class="relative z-10 w-full shrink-0 lg:z-auto lg:min-h-0 lg:overflow-y-auto"
      />

      <div
        class="relative z-0 flex w-full min-w-0 flex-col max-lg:min-h-[min(48dvh,360px)] lg:col-start-2 lg:row-start-1 lg:min-h-0 lg:h-full lg:flex-1"
      >
        <SimulatorCanvas class="w-full lg:min-h-0 lg:flex-1" />
      </div>
    </div>
  </div>
</template>
