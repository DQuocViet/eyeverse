<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import CompareDividerOverlay from '@/components/simulator/CompareDividerOverlay.vue'
import { useSimulatorRenderer } from '@/composables/useSimulatorRenderer'
import { useSimulatorStore } from '@/stores/simulator'
import { buildShareQuery } from '@/utils/simulatorShare'

const root = ref<HTMLElement | null>(null)
const webglError = ref(false)
const shareCopied = ref(false)

const store = useSimulatorStore()
const { contentMode, compareEnabled } = storeToRefs(store)
const router = useRouter()

/** Decorative fade at bottom hides image edges in preset/text modes; disable for custom photos */
const showBottomFade = computed(() => contentMode.value !== 'custom_image')

const canvasOpacity = ref(1)
const { exportPngDataUrl } = useSimulatorRenderer(root)

let shareCopiedTimer = 0

watch(
  () => [store.scene, store.contentMode, store.condition] as const,
  () => {
    canvasOpacity.value = 0.9
    void nextTick(() => {
      requestAnimationFrame(() => {
        canvasOpacity.value = 1
      })
    })
  },
)

onMounted(() => {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (!gl) webglError.value = true
  } catch {
    webglError.value = true
  }
})

async function copyShareLink() {
  const q = buildShareQuery(store)
  const path = router.resolve({ path: '/', query: q }).href
  const full = new URL(path, window.location.origin).href
  try {
    await navigator.clipboard.writeText(full)
    shareCopied.value = true
    window.clearTimeout(shareCopiedTimer)
    shareCopiedTimer = window.setTimeout(() => {
      shareCopied.value = false
    }, 2000)
  } catch {
    shareCopied.value = false
  }
}

function downloadExport() {
  const data = exportPngDataUrl()
  if (!data) return
  const a = document.createElement('a')
  a.href = data
  a.download = 'eyeverse-simulator.png'
  a.rel = 'noopener'
  a.click()
}
</script>

<template>
  <div
    class="relative z-0 flex min-w-0 flex-col overflow-hidden rounded-[1.85rem] border border-white/12 bg-surface-950 shadow-[0_14px_40px_-20px_rgba(0,0,0,0.75)] ring-1 ring-inset ring-white/[0.08] sm:shadow-[0_28px_90px_-36px_rgba(0,0,0,0.8),0_0_100px_-30px_rgba(34,211,238,0.12)] max-lg:min-h-[min(48dvh,300px)] lg:min-h-0 lg:flex-1"
  >
    <div
      class="flex shrink-0 items-center justify-end gap-2 border-b border-white/[0.06] bg-surface-950/90 px-3 py-2 sm:px-4"
    >
      <button
        type="button"
        class="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/35 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400/50 active:scale-[0.98]"
        @click="copyShareLink"
      >
        {{ shareCopied ? $t('simulator.actions.shareDone') : $t('simulator.actions.share') }}
      </button>
      <button
        type="button"
        class="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/35 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400/50 active:scale-[0.98]"
        @click="downloadExport"
      >
        {{ $t('simulator.actions.export') }}
      </button>
    </div>

    <div
      v-if="webglError"
      class="flex min-h-[320px] flex-col items-center justify-center gap-2 p-8 text-center text-sm text-rose-300/90"
    >
      {{ $t('errors.webgl') }}
    </div>
    <div
      v-else
      class="relative min-h-[280px] w-full flex-1 transition-opacity duration-300 ease-out"
      :style="{ opacity: canvasOpacity }"
    >
      <div ref="root" class="canvas-viewport h-full min-h-[280px] w-full" />
      <CompareDividerOverlay v-if="compareEnabled" />
    </div>
    <div
      v-show="showBottomFade"
      class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface-950 via-surface-950/40 to-transparent"
    />
  </div>
</template>
