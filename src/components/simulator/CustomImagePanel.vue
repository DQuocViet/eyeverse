<script setup lang="ts">
import { computed, ref } from 'vue'

import { useSimulatorStore } from '@/stores/simulator'

withDefaults(
  defineProps<{
    embedded?: boolean
  }>(),
  { embedded: false },
)

const store = useSimulatorStore()
const fileInput = ref<HTMLInputElement | null>(null)
const dragOver = ref(false)

const errorMessage = computed(() => {
  const code = store.customImageError
  if (!code) return null
  return `simulator.customImage.error.${code}`
})

function onPickClick() {
  fileInput.value?.click()
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  store.setCustomImageFromFile(file)
  input.value = ''
}

function onDrop(e: DragEvent) {
  dragOver.value = false
  e.preventDefault()
  const file = e.dataTransfer?.files?.[0]
  if (file) store.setCustomImageFromFile(file)
}

function onDragOver(e: DragEvent) {
  e.preventDefault()
  dragOver.value = true
}

function onDragLeave() {
  dragOver.value = false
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
      {{ $t('simulator.customImage.label') }}
    </p>

    <div
      class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition"
      :class="
        dragOver
          ? 'border-cyan-400/50 bg-cyan-500/10'
          : 'border-white/15 bg-surface-950/50 hover:border-cyan-400/25'
      "
      role="button"
      tabindex="0"
      @click="onPickClick"
      @keydown.enter.prevent="onPickClick"
      @keydown.space.prevent="onPickClick"
      @drop.prevent="onDrop"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
    >
      <input
        ref="fileInput"
        type="file"
        class="sr-only"
        accept="image/jpeg,image/png,image/webp"
        @change="onFileChange"
      >
      <p class="text-sm text-slate-200">
        {{ $t('simulator.customImage.dropHint') }}
      </p>
      <button
        type="button"
        class="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/15"
        @click.stop="onPickClick"
      >
        {{ $t('simulator.customImage.pickFile') }}
      </button>
      <p class="text-xs text-slate-500">
        {{ $t('simulator.customImage.formats') }}
      </p>
    </div>

    <p
      v-if="errorMessage"
      class="text-xs text-rose-300/90"
      role="alert"
    >
      {{ $t(errorMessage) }}
    </p>

    <div
      v-if="store.customImageObjectUrl"
      class="flex flex-wrap items-center gap-2"
    >
      <div class="max-h-28 min-w-0 flex-1 overflow-hidden rounded-lg border border-white/10">
        <img
          :src="store.customImageObjectUrl"
          alt=""
          class="max-h-28 w-full object-contain object-center"
        >
      </div>
      <button
        type="button"
        class="shrink-0 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 transition hover:border-rose-400/40 hover:text-rose-200"
        @click="store.clearCustomImage()"
      >
        {{ $t('simulator.customImage.remove') }}
      </button>
    </div>
  </div>
</template>
