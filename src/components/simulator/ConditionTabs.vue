<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { storeToRefs } from 'pinia'

import { useSimulatorStore } from '@/stores/simulator'
import type { VisionCondition } from '@/types/simulator'

withDefaults(
  defineProps<{
    /** `hero`: large primary control row */
    layout?: 'stack' | 'inline' | 'hero'
  }>(),
  { layout: 'stack' },
)

const store = useSimulatorStore()
const { condition } = storeToRefs(store)

const items: VisionCondition[] = ['myopia', 'hyperopia', 'astigmatism']

const tooltipKey = ref<VisionCondition | null>(null)
const tooltipPos = ref({ top: 0, left: 0 })
let hideTimer: ReturnType<typeof setTimeout> | null = null

function label(key: VisionCondition) {
  return `conditions.${key}`
}

function descriptionKey(key: VisionCondition) {
  return `simulator.description.${key}` as const
}

function clearHideTimer() {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

function openTooltip(key: VisionCondition, el: HTMLElement) {
  clearHideTimer()
  const r = el.getBoundingClientRect()
  const gap = 8
  const vw = window.innerWidth
  const panelW = Math.min(288, vw - 16)
  let left = r.right + gap
  if (left + panelW > vw - 8) {
    left = Math.max(8, r.left - gap - panelW)
  }
  tooltipPos.value = {
    top: r.top + r.height / 2,
    left,
  }
  tooltipKey.value = key
}

function scheduleClose() {
  clearHideTimer()
  hideTimer = setTimeout(() => {
    tooltipKey.value = null
    hideTimer = null
  }, 120)
}

function keepOpen() {
  clearHideTimer()
}

onUnmounted(() => {
  clearHideTimer()
})

const btnBase =
  'border transition focus-within:outline-none focus-within:ring-2 focus-within:ring-cyan-400/40'
</script>

<template>
  <div :class="layout === 'hero' ? 'w-full' : ''">
    <p
      :class="
        layout === 'hero'
          ? 'mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500'
          : 'mb-2 text-xs font-medium uppercase tracking-wide text-slate-500'
      "
    >
      {{ $t('simulator.condition.label') }}
    </p>
    <div
      :class="
        layout === 'hero'
          ? 'grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4'
          : layout === 'inline'
            ? 'flex min-w-0 flex-wrap gap-2'
            : 'grid grid-cols-1 gap-2'
      "
    >
      <div
        v-for="key in items"
        :key="key"
        :class="[
          btnBase,
          'flex min-w-0 items-stretch',
          layout === 'hero'
            ? 'w-full rounded-2xl'
            : layout === 'inline'
              ? 'shrink-0 rounded-full'
              : 'w-full rounded-2xl',
          condition === key
            ? 'border-cyan-400/60 bg-gradient-to-b from-cyan-500/20 to-cyan-600/10 text-white shadow-[0_0_24px_-4px_rgba(34,211,238,0.45)]'
            : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/25 hover:bg-white/[0.06]',
        ]"
      >
        <button
          type="button"
          :class="[
            'min-w-0 flex-1 text-left font-medium leading-snug transition',
            layout === 'hero'
              ? 'px-4 py-4 text-base sm:py-5'
              : layout === 'inline'
                ? 'px-3 py-2 text-sm whitespace-nowrap'
                : 'px-3 py-2.5 text-sm',
            layout === 'hero' ? 'text-center sm:text-center' : '',
          ]"
          @click="store.setCondition(key)"
        >
          {{ $t(label(key)) }}
        </button>

        <div
          class="relative flex shrink-0 items-center border-l border-white/10"
          :class="layout === 'inline' ? 'px-1.5' : 'px-2'"
          @click.stop
        >
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
            :aria-label="$t('simulator.condition.infoAria')"
            :aria-expanded="tooltipKey === key"
            @click.stop
            @mouseenter="openTooltip(key, $event.currentTarget as HTMLElement)"
            @mouseleave="scheduleClose"
            @focusin="openTooltip(key, $event.currentTarget as HTMLElement)"
            @focusout="scheduleClose"
          >
            <svg
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
              />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="tooltipKey"
        class="pointer-events-auto fixed z-[9999] w-[min(calc(100vw-1rem),18rem)] max-h-[min(70vh,24rem)] overflow-y-auto rounded-xl border border-white/20 bg-slate-950 p-3 text-left text-[11px] leading-relaxed text-slate-100 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.85)] ring-1 ring-white/10 sm:max-h-[min(80vh,28rem)] sm:w-72 sm:text-xs"
        role="tooltip"
        :style="{
          top: `${tooltipPos.top}px`,
          left: `${tooltipPos.left}px`,
          transform: 'translateY(-50%)',
        }"
        @mouseenter="keepOpen"
        @mouseleave="scheduleClose"
      >
        {{ $t(descriptionKey(tooltipKey)) }}
      </div>
    </Teleport>
  </div>
</template>
