<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

import { useDiopterMapping } from '@/composables/useDiopterMapping'
import { useSimulatorStore } from '@/stores/simulator'

withDefaults(
  defineProps<{
    /** Lighter chrome when nested in a grouped sidebar */
    embedded?: boolean
  }>(),
  { embedded: false },
)

const store = useSimulatorStore()
const { severity, condition } = storeToRefs(store)
const { t, locale } = useI18n()

const { percent, band, diopterFormatted } = useDiopterMapping(condition, severity)

const dragging = ref(false)

const fillPercent = computed(() => `${severity.value * 100}%`)

const levelLabel = computed(() => {
  locale.value
  return t(`presets.${band.value}`)
})

const ariaValueText = computed(() => {
  locale.value
  return t('simulator.severity.valueAria', {
    percent: Math.round(percent.value),
    diopter: diopterFormatted.value,
    level: t(`presets.${band.value}`),
  })
})

function onInput(e: Event) {
  const v = Number((e.target as HTMLInputElement).value)
  store.setSeverity(v)
}

function setDragging(v: boolean) {
  dragging.value = v
}

function onPointerDown() {
  setDragging(true)
}

function onPointerUp() {
  setDragging(false)
}

onMounted(() => {
  window.addEventListener('pointerup', onPointerUp)
})

onUnmounted(() => {
  window.removeEventListener('pointerup', onPointerUp)
})
</script>

<template>
  <div
    :class="[
      'severity-slider-module',
      embedded
        ? '!rounded-none border-0 bg-transparent p-0 shadow-none ring-0'
        : 'rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-transparent p-4 sm:p-5',
      { 'severity-slider-module--drag': dragging },
    ]"
  >
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div class="min-w-0 space-y-1">
        <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1 mt-2">
          <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {{ $t('simulator.severity.label') }}
          </span>
          <span class="sr-only">{{ $t('simulator.severity.diopter') }}</span>
        </div>
        <p
          class="text-sm leading-snug text-slate-400 transition-opacity duration-300 ease-out"
          :class="dragging ? 'opacity-100' : 'opacity-90'"
          aria-live="polite"
        >
          <span class="font-mono tabular-nums text-slate-300">{{ Math.round(percent) }}%</span>
          <span class="mx-1 text-slate-600">(</span>
          <span
            class="font-mono text-base font-semibold tabular-nums text-cyan-300 transition-all duration-200 ease-out"
            :class="dragging ? 'text-cyan-200 drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]' : ''"
          >
            {{ diopterFormatted }}
          </span>
          <span class="text-slate-600">)</span>
          <span class="mx-1.5 text-slate-600">—</span>
          <span class="font-medium text-slate-200">{{ levelLabel }}</span>
        </p>
      </div>
    </div>

    <div class="relative pt-1">
      <div
        class="pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-slate-800/90 shadow-inner ring-1 ring-white/[0.06]"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-full"
        aria-hidden="true"
      >
        <div
          class="h-full rounded-full bg-gradient-to-r from-slate-600/80 via-cyan-500/70 to-cyan-400 transition-[width] duration-150 ease-out"
          :class="{ '!duration-75': dragging }"
          :style="{ width: fillPercent }"
        />
      </div>
      <input
        class="severity-range-input relative z-10 block h-8 w-full cursor-pointer"
        type="range"
        min="0"
        max="1"
        step="0.01"
        :value="severity"
        :aria-label="$t('simulator.severity.label')"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="Math.round(percent)"
        :aria-valuetext="ariaValueText"
        @input="onInput"
        @pointerdown="onPointerDown"
      />
    </div>
  </div>
</template>

<style scoped>
.severity-slider-module {
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.04) inset,
    0 12px 40px -20px rgba(0, 0, 0, 0.5);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.severity-slider-module--drag {
  border-color: rgba(34, 211, 238, 0.22);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.06) inset,
    0 0 0 1px rgba(34, 211, 238, 0.12),
    0 16px 48px -24px rgba(34, 211, 238, 0.25);
}

.severity-range-input {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
}

.severity-range-input:focus {
  outline: none;
}

.severity-range-input:focus-visible::-webkit-slider-thumb {
  box-shadow:
    0 0 0 3px rgba(34, 211, 238, 0.35),
    0 0 14px rgba(0, 200, 255, 0.65);
}

.severity-range-input::-webkit-slider-runnable-track {
  height: 10px;
  background: transparent;
  border-radius: 9999px;
}

.severity-range-input::-moz-range-track {
  height: 10px;
  background: transparent;
  border-radius: 9999px;
}

.severity-range-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 22px;
  height: 22px;
  margin-top: -6px;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  background: linear-gradient(145deg, #22d3ee 0%, #06b6d4 55%, #0891b2 100%);
  box-shadow: 0 0 10px rgba(0, 200, 255, 0.6);
  cursor: grab;
  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.severity-range-input:hover::-webkit-slider-thumb {
  transform: scale(1.05);
  box-shadow:
    0 0 12px rgba(0, 210, 255, 0.72),
    0 0 20px rgba(34, 211, 238, 0.35);
}

.severity-range-input:active::-webkit-slider-thumb {
  cursor: grabbing;
  transform: scale(1.08);
  box-shadow:
    0 0 16px rgba(0, 220, 255, 0.85),
    0 0 28px rgba(34, 211, 238, 0.45);
}

.severity-slider-module--drag .severity-range-input::-webkit-slider-thumb {
  transform: scale(1.06);
  box-shadow:
    0 0 14px rgba(0, 220, 255, 0.75),
    0 0 24px rgba(34, 211, 238, 0.4);
}

.severity-range-input::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  background: linear-gradient(145deg, #22d3ee 0%, #06b6d4 55%, #0891b2 100%);
  box-shadow: 0 0 10px rgba(0, 200, 255, 0.6);
  cursor: grab;
  transition:
    transform 0.15s ease,
    box-shadow 0.2s ease;
}

.severity-range-input:hover::-moz-range-thumb {
  transform: scale(1.05);
  box-shadow:
    0 0 12px rgba(0, 210, 255, 0.72),
    0 0 20px rgba(34, 211, 238, 0.35);
}

.severity-range-input:active::-moz-range-thumb {
  cursor: grabbing;
  transform: scale(1.08);
  box-shadow:
    0 0 16px rgba(0, 220, 255, 0.85),
    0 0 28px rgba(34, 211, 238, 0.45);
}

.severity-slider-module--drag .severity-range-input::-moz-range-thumb {
  transform: scale(1.06);
  box-shadow:
    0 0 14px rgba(0, 220, 255, 0.75),
    0 0 24px rgba(34, 211, 238, 0.4);
}

@media (prefers-reduced-motion: reduce) {
  .severity-range-input::-webkit-slider-thumb,
  .severity-range-input::-moz-range-thumb {
    transition: none;
  }
}
</style>
