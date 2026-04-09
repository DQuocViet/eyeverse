<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

import { useSimulatorStore } from '@/stores/simulator'

const { t } = useI18n()

const store = useSimulatorStore()
const { compareEnabled, compareSplit } = storeToRefs(store)

const dragging = ref(false)
const hostRef = ref<HTMLElement | null>(null)

const leftPct = computed(() => `${compareSplit.value * 100}%`)

function setSplitFromClientX(clientX: number) {
  const el = hostRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  if (r.width <= 0) return
  const t = (clientX - r.left) / r.width
  store.setCompareSplit(t)
}

function onPointerDown(e: PointerEvent) {
  if (!compareEnabled.value) return
  dragging.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  setSplitFromClientX(e.clientX)
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return
  setSplitFromClientX(e.clientX)
}

function onPointerUp(e: PointerEvent) {
  dragging.value = false
  try {
    ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
  } catch {
    /* ignore */
  }
}

onUnmounted(() => {
  dragging.value = false
})
</script>

<template>
  <div
    v-show="compareEnabled"
    ref="hostRef"
    class="compare-divider-host pointer-events-none absolute inset-0 z-20"
    aria-hidden="true"
  >
    <!-- Hit strip follows divider — draggable before/after comparison -->
    <div
      class="pointer-events-auto absolute inset-y-0 w-12 min-w-[48px] -translate-x-1/2 touch-none select-none"
      :class="dragging ? 'cursor-grabbing' : 'cursor-ew-resize'"
      :style="{ left: leftPct }"
      role="slider"
      :aria-label="t('simulator.compare.dividerAria')"
      :aria-valuenow="Math.round(compareSplit * 100)"
      aria-valuemin="2"
      aria-valuemax="98"
      aria-orientation="vertical"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    />
    <div
      class="pointer-events-none absolute inset-y-0 top-0 w-px bg-cyan-400/90 shadow-[0_0_12px_rgba(34,211,238,0.55)] transition-[left] duration-75 ease-out"
      :class="{ '!duration-0': dragging }"
      :style="{ left: leftPct, transform: 'translateX(-50%)' }"
    />
    <div
      class="pointer-events-none absolute top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/50 bg-slate-950/85 shadow-[0_0_20px_rgba(34,211,238,0.35)] ring-1 ring-white/10 transition-[left] duration-75 ease-out"
      :class="{ '!duration-0': dragging, 'scale-105': dragging }"
      :style="{ left: leftPct }"
    >
      <span
        class="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 gap-0.5"
        aria-hidden="true"
      >
        <span class="h-3 w-px rounded-full bg-cyan-200/80" />
        <span class="h-3 w-px rounded-full bg-cyan-200/80" />
      </span>
    </div>
  </div>
</template>
