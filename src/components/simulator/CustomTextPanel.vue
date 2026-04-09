<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useSimulatorStore } from '@/stores/simulator'

withDefaults(
  defineProps<{
    /** Nested under content source — no duplicate section chrome */
    embedded?: boolean
  }>(),
  { embedded: false },
)

const store = useSimulatorStore()
const { customText, customTextScale } = storeToRefs(store)

function onScaleInput(e: Event) {
  store.setCustomTextScale(Number((e.target as HTMLInputElement).value))
}

function onCustomTextInput(e: Event) {
  const el = e.target as HTMLTextAreaElement
  store.setCustomText(el.value)
}
</script>

<template>
  <div
    :class="
      embedded
        ? 'min-w-0 space-y-3 border-t border-white/8 pt-4'
        : 'min-w-0 space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4'
    "
  >
    <p
      v-if="!embedded"
      class="text-xs font-medium uppercase tracking-wide text-slate-500"
    >
      {{ $t('simulator.customText.label') }}
    </p>
    <textarea
      :value="customText"
      class="min-h-[120px] w-full resize-y rounded-xl border border-white/10 bg-surface-950/90 px-3 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-cyan-400/40 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
      :placeholder="$t('simulator.customText.placeholder')"
      spellcheck="true"
      rows="5"
      @input="onCustomTextInput"
      @compositionupdate="onCustomTextInput"
      @compositionend="onCustomTextInput"
    />
    <div class="space-y-2">
      <div class="flex min-w-0 items-center justify-between gap-2 text-xs text-slate-400">
        <span class="leading-snug">{{ $t('simulator.customText.textSize') }}</span>
        <span class="shrink-0 font-mono tabular-nums text-cyan-300/90">{{ Math.round(customTextScale * 100) }}%</span>
      </div>
      <input
        class="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400"
        type="range"
        min="0.85"
        max="1.35"
        step="0.01"
        :value="customTextScale"
        @input="onScaleInput"
      />
    </div>
    <p class="text-xs leading-relaxed text-slate-500">
      {{ $t('simulator.customText.hint') }}
    </p>
  </div>
</template>
