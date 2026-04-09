<script setup lang="ts">
import { useSimulatorStore } from '@/stores/simulator'
import type { ContentSourceMode } from '@/types/simulator'

withDefaults(
  defineProps<{
    /** `inline`: pill row for top control bar */
    layout?: 'stack' | 'inline'
  }>(),
  { layout: 'stack' },
)

const store = useSimulatorStore()

const items: Array<{ id: ContentSourceMode; labelKey: string }> = [
  { id: 'preset_scene', labelKey: 'simulator.contentSource.preset' },
  { id: 'custom_text', labelKey: 'simulator.contentSource.customText' },
  { id: 'custom_image', labelKey: 'simulator.contentSource.customImage' },
]

const btnBase =
  'border px-3 py-2 text-sm font-medium leading-snug transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40'
const btnStack = 'w-full rounded-2xl text-left'
const btnInline = 'shrink-0 rounded-full text-center whitespace-nowrap'
</script>

<template>
  <div class="min-w-0">
    <p
      class="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500"
      :class="layout === 'inline' ? 'mb-2.5' : ''"
    >
      {{ $t('simulator.contentSource.label') }}
    </p>
    <div
      :class="
        layout === 'inline'
          ? 'flex min-w-0 flex-wrap gap-2'
          : 'grid grid-cols-1 gap-2'
      "
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        :class="[
          btnBase,
          layout === 'inline' ? btnInline : btnStack,
          store.contentMode === item.id
            ? 'border-cyan-400/50 bg-cyan-500/10 text-white shadow-glow'
            : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20',
        ]"
        @click="store.setContentMode(item.id)"
      >
        {{ $t(item.labelKey) }}
      </button>
    </div>
  </div>
</template>
