import { computed, type Ref } from 'vue'

import type { VisionCondition } from '@/types/simulator'

export type SeverityBand = 'mild' | 'moderate' | 'severe'

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

/** Severity 0–1 → percent 0–100 */
export function severityToPercent(severity: number): number {
  return severity * 100
}

/**
 * Maps UI severity (0–1) to a representative diopter value by condition.
 * Myopia: negative sphere up to −10 D; hyperopia: up to +6 D; astigmatism: up to 3 D cylinder.
 */
export function diopterFromSeverity(condition: VisionCondition, severity: number): number {
  const p = Math.min(1, Math.max(0, severity)) * 100
  switch (condition) {
    case 'myopia':
      return round1(-(p / 100) * 10)
    case 'hyperopia':
      return round1((p / 100) * 6)
    case 'astigmatism':
      return round1((p / 100) * 3)
    default: {
      const _x: never = condition
      return _x
    }
  }
}

export function severityBandForDiopter(
  condition: VisionCondition,
  diopter: number,
): SeverityBand {
  switch (condition) {
    case 'myopia': {
      const d = diopter
      if (d > -2) return 'mild'
      if (d > -5) return 'moderate'
      return 'severe'
    }
    case 'hyperopia': {
      const d = diopter
      if (d <= 2) return 'mild'
      if (d <= 4) return 'moderate'
      return 'severe'
    }
    case 'astigmatism': {
      const d = diopter
      if (d <= 1) return 'mild'
      if (d <= 2) return 'moderate'
      return 'severe'
    }
    default: {
      const _x: never = condition
      return _x
    }
  }
}

const UNICODE_MINUS = '\u2212'

/** Display string for the diopter magnitude in parentheses, e.g. "−4.5D", "+2.0D", "1.2D" */
export function formatDiopterSymbol(condition: VisionCondition, diopter: number): string {
  const d = round1(diopter)
  if (condition === 'myopia') {
    if (d === 0) return `0.0D`
    return `${UNICODE_MINUS}${Math.abs(d).toFixed(1)}D`
  }
  if (condition === 'hyperopia') {
    if (d === 0) return `0.0D`
    return `+${d.toFixed(1)}D`
  }
  return `${d.toFixed(1)}D`
}

export function useDiopterMapping(
  condition: Ref<VisionCondition>,
  severity: Ref<number>,
) {
  const percent = computed(() => severityToPercent(severity.value))
  const diopter = computed(() => diopterFromSeverity(condition.value, severity.value))
  const band = computed(() => severityBandForDiopter(condition.value, diopter.value))
  const diopterFormatted = computed(() => formatDiopterSymbol(condition.value, diopter.value))

  return {
    percent,
    diopter,
    band,
    diopterFormatted,
    severityToPercent,
    diopterFromSeverity,
    severityBandForDiopter,
    formatDiopterSymbol,
  }
}
