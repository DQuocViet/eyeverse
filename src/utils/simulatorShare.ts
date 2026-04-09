import type { LocationQuery } from 'vue-router'

import type { useSimulatorStore } from '@/stores/simulator'
import type { ContentSourceMode, SceneType, VisionCondition } from '@/types/simulator'

const C: Record<VisionCondition, string> = {
  myopia: 'm',
  hyperopia: 'h',
  astigmatism: 'a',
}
const C_REV: Record<string, VisionCondition> = { m: 'myopia', h: 'hyperopia', a: 'astigmatism' }

const M: Record<ContentSourceMode, string> = {
  preset_scene: 'p',
  custom_text: 't',
  custom_image: 'i',
}
const M_REV: Record<string, ContentSourceMode> = {
  p: 'preset_scene',
  t: 'custom_text',
  i: 'custom_image',
}

const SC: Record<SceneType, string> = {
  reading: 'r',
  street: 's',
  night: 'n',
  gallery: 'g',
}
const SC_REV: Record<string, SceneType> = {
  r: 'reading',
  s: 'street',
  n: 'night',
  g: 'gallery',
}

export function buildShareQuery(store: ReturnType<typeof useSimulatorStore>): Record<string, string> {
  const q: Record<string, string> = {
    c: C[store.condition],
    sev: store.severity.toFixed(3),
    sc: SC[store.scene],
    m: M[store.contentMode],
    cmp: store.compareEnabled ? '1' : '0',
    spl: store.compareSplit.toFixed(3),
    loc: store.locale,
  }
  return q
}

export function applyShareQueryToStore(
  query: LocationQuery,
  store: ReturnType<typeof useSimulatorStore>,
): void {
  const g = (k: string): string | undefined => {
    const v = query[k]
    if (v == null) return undefined
    if (Array.isArray(v)) return v[0] ?? undefined
    return v
  }

  const c = g('c')
  if (c && C_REV[c]) store.setCondition(C_REV[c])

  const sev = g('sev')
  if (sev != null) {
    const n = Number.parseFloat(sev)
    if (!Number.isNaN(n)) store.setSeverity(Math.min(1, Math.max(0, n)))
  }

  const sc = g('sc')
  if (sc && SC_REV[sc]) store.setScene(SC_REV[sc])

  const m = g('m')
  if (m && M_REV[m]) store.setContentMode(M_REV[m])

  const cmp = g('cmp')
  if (cmp === '0' || cmp === '1') store.setCompareEnabled(cmp === '1')

  const spl = g('spl')
  if (spl != null) {
    const n = Number.parseFloat(spl)
    if (!Number.isNaN(n)) store.setCompareSplit(Math.min(0.98, Math.max(0.02, n)))
  }

  const loc = g('loc')
  if (loc === 'vi' || loc === 'en') store.setLocale(loc)
}
