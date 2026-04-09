import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { apiFetch } from '@/api/client'
import { getOrCreateSessionId } from '@/utils/session'
import type {
  ContentSourceMode,
  SceneType,
  SeverityPreset,
  SimulatorStateSerializable,
  VisionCondition,
} from '@/types/simulator'

export const MAX_CUSTOM_IMAGE_BYTES = 8 * 1024 * 1024
export const ALLOWED_CUSTOM_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export const SEVERITY_PRESET_VALUES: Record<SeverityPreset, number> = {
  mild: 0.28,
  moderate: 0.55,
  severe: 0.88,
}

export const useSimulatorStore = defineStore('simulator', () => {
  const condition = ref<VisionCondition>('myopia')
  const severity = ref(0.45)
  const scene = ref<SceneType>('reading')
  const compareEnabled = ref(true)
  /** 0–1: boundary between before (left) and after (right) in compare mode */
  const compareSplit = ref(0.5)
  const locale = ref('vi')
  const sessionId = ref(getOrCreateSessionId())

  const contentMode = ref<ContentSourceMode>('preset_scene')
  const customText = ref('')
  const customTextScale = ref(1)
  /** Canvas label when inputs are empty — set from the page via i18n. */
  const customTextEmptyLabel = ref('')
  const customImageObjectUrl = ref<string | null>(null)
  const customImageEmptyLabel = ref('')
  const customImageError = ref<'type' | 'size' | null>(null)

  const serializable = computed(
    (): SimulatorStateSerializable => ({
      condition: condition.value,
      severity: severity.value,
      scene: scene.value,
      compareEnabled: compareEnabled.value,
      compareSplit: compareSplit.value,
      locale: locale.value,
      contentMode: contentMode.value,
      customText: customText.value,
      customTextScale: customTextScale.value,
    }),
  )

  function setCondition(value: VisionCondition) {
    condition.value = value
  }

  function setSeverity(value: number) {
    severity.value = Math.min(1, Math.max(0, value))
  }

  function setScene(value: SceneType) {
    scene.value = value
  }

  function setCompareEnabled(value: boolean) {
    compareEnabled.value = value
  }

  function setCompareSplit(value: number) {
    compareSplit.value = Math.min(0.98, Math.max(0.02, value))
  }

  function setLocale(value: string) {
    locale.value = value
  }

  function setContentMode(mode: ContentSourceMode) {
    const prev = contentMode.value
    if (prev === mode) return

    if (mode === 'preset_scene') {
      customText.value = ''
      customTextScale.value = 1
      clearCustomImage()
    } else if (mode === 'custom_text') {
      clearCustomImage()
    } else if (mode === 'custom_image') {
      customText.value = ''
      customTextScale.value = 1
    }

    contentMode.value = mode
  }

  function setCustomText(value: string) {
    customText.value = value
  }

  function setCustomTextScale(value: number) {
    customTextScale.value = Math.min(1.35, Math.max(0.85, value))
  }

  function setCanvasI18nLabels(payload: { textEmpty: string; imageEmpty: string }) {
    customTextEmptyLabel.value = payload.textEmpty
    customImageEmptyLabel.value = payload.imageEmpty
  }

  function revokeCustomImageUrl() {
    if (customImageObjectUrl.value) {
      URL.revokeObjectURL(customImageObjectUrl.value)
      customImageObjectUrl.value = null
    }
  }

  function setCustomImageFromFile(file: File | null) {
    customImageError.value = null
    revokeCustomImageUrl()
    if (!file) return

    if (!ALLOWED_CUSTOM_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_CUSTOM_IMAGE_TYPES)[number])) {
      customImageError.value = 'type'
      return
    }
    if (file.size > MAX_CUSTOM_IMAGE_BYTES) {
      customImageError.value = 'size'
      return
    }

    customImageObjectUrl.value = URL.createObjectURL(file)
  }

  function clearCustomImage() {
    customImageError.value = null
    revokeCustomImageUrl()
  }

  function applyPreset(preset: SeverityPreset) {
    severity.value = SEVERITY_PRESET_VALUES[preset]
  }

  async function trackEvent(eventName: string, payload: Record<string, unknown> = {}) {
    try {
      await apiFetch('/api/v1/analytics/events', {
        method: 'POST',
        body: JSON.stringify({
          event_name: eventName,
          payload,
          session_id: sessionId.value,
        }),
      })
    } catch {
      /* non-blocking analytics */
    }
  }

  return {
    condition,
    severity,
    scene,
    compareEnabled,
    compareSplit,
    locale,
    sessionId,
    contentMode,
    customText,
    customTextScale,
    customTextEmptyLabel,
    customImageObjectUrl,
    customImageEmptyLabel,
    customImageError,
    serializable,
    setCondition,
    setSeverity,
    setScene,
    setCompareEnabled,
    setCompareSplit,
    setLocale,
    setContentMode,
    setCustomText,
    setCustomTextScale,
    setCanvasI18nLabels,
    setCustomImageFromFile,
    clearCustomImage,
    applyPreset,
    trackEvent,
  }
})
