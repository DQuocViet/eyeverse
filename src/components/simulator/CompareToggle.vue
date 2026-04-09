<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useSimulatorStore } from '@/stores/simulator'

withDefaults(
  defineProps<{
    /** Compact row for top control bar */
    compact?: boolean
  }>(),
  { compact: false },
)

const store = useSimulatorStore()
const { compareEnabled } = storeToRefs(store)
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="compareEnabled"
    :class="[
      'group w-full min-w-0 rounded-2xl border border-white/10 bg-white/5 text-left transition hover:border-cyan-400/30',
      compact
        ? 'flex items-center gap-3 px-3 py-2.5 sm:py-3'
        : 'flex flex-col gap-3 px-4 py-3',
    ]"
    @click="store.setCompareEnabled(!store.compareEnabled)"
  >
    <div
      :class="[
        'min-w-0',
        compact ? 'flex-1 space-y-0' : 'space-y-0.5',
      ]"
    >
      <p
        :class="[
          'font-medium leading-snug text-slate-100',
          compact ? 'text-xs sm:text-sm' : 'text-sm',
        ]"
      >
        {{ $t('simulator.compare.label') }}
      </p>
      <p
        v-if="!compact"
        class="text-xs leading-relaxed text-slate-500"
      >
        {{ $t('simulator.compare.hint') }}
      </p>
      <p
        v-else
        class="mt-0.5 text-[11px] leading-snug text-slate-500 line-clamp-2 sm:line-clamp-none sm:text-xs"
      >
        {{ $t('simulator.compare.hint') }}
      </p>
    </div>
    <span
      class="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-white/10 bg-surface-950 transition-colors"
      :class="[
        compareEnabled ? 'border-cyan-400/40 bg-cyan-500/20' : '',
        compact ? '' : 'self-end',
      ]"
    >
      <span
        class="inline-block h-5 w-5 translate-x-1 rounded-full bg-white shadow transition-transform duration-200"
        :class="compareEnabled ? 'translate-x-6 bg-cyan-200' : ''"
      />
    </span>
  </button>
</template>
