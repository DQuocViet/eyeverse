<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useSimulatorStore } from '@/stores/simulator'
import type { SceneType } from '@/types/simulator'

withDefaults(
  defineProps<{
    /** `stack`: vertical full-width buttons (sidebar); `inline`: pills */
    layout?: 'stack' | 'inline'
  }>(),
  { layout: 'inline' },
)

const store = useSimulatorStore()
const { scene } = storeToRefs(store)

const items: SceneType[] = ['reading', 'street', 'night', 'gallery']

function label(key: SceneType) {
  return `scenes.${key}`
}

const btnBase =
  'min-w-0 border font-medium leading-snug transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40'
const sizeInline = 'rounded-full px-3 py-2 text-xs sm:text-sm'
const sizeStack = 'w-full rounded-xl px-3 py-2.5 text-left text-sm'
</script>

<template>
  <div>
    <p class="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
      {{ $t('simulator.scene.label') }}
    </p>
    <div
      :class="
        layout === 'inline'
          ? 'flex min-w-0 flex-wrap gap-2'
          : 'flex min-w-0 flex-col gap-2'
      "
    >
      <button
        v-for="key in items"
        :key="key"
        type="button"
        :class="[
          btnBase,
          layout === 'inline' ? sizeInline : sizeStack,
          scene === key
            ? 'border-violet-400/50 bg-violet-500/15 text-white'
            : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200',
        ]"
        @click="store.setScene(key)"
      >
        {{ $t(label(key)) }}
      </button>
    </div>
  </div>
</template>
