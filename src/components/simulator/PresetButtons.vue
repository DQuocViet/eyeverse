<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'

import { SEVERITY_PRESET_VALUES, useSimulatorStore } from '@/stores/simulator'
import type { SeverityPreset } from '@/types/simulator'

const store = useSimulatorStore()
const { severity } = storeToRefs(store)

const presets: SeverityPreset[] = ['mild', 'moderate', 'severe']

const activePreset = computed((): SeverityPreset | null => {
  const tol = 0.04
  let best: SeverityPreset | null = null
  let bestD = Infinity
  for (const key of presets) {
    const d = Math.abs(severity.value - SEVERITY_PRESET_VALUES[key])
    if (d < bestD && d < tol) {
      bestD = d
      best = key
    }
  }
  return best
})

function label(key: SeverityPreset) {
  return `presets.${key}`
}

function isActive(key: SeverityPreset) {
  return activePreset.value === key
}
</script>

<template>
  <div>
    <p class="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
      {{ $t('simulator.presets.label') }}
    </p>
    <div class="flex min-w-0 flex-wrap gap-2">
      <button
        v-for="key in presets"
        :key="key"
        type="button"
        class="rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:border-cyan-400/45 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400/45 active:scale-[0.98]"
        :class="
          isActive(key)
            ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-100 shadow-[0_0_20px_-8px_rgba(34,211,238,0.45)]'
            : 'border-white/10 bg-white/5 text-slate-200'
        "
        @click="store.applyPreset(key)"
      >
        {{ $t(label(key)) }}
      </button>
    </div>
  </div>
</template>
