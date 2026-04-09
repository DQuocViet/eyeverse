import * as THREE from 'three'

import type { AppLocale } from '@/i18n/translateLocale'
import { translateForLocale } from '@/i18n/translateLocale'
import { loadImageTextureFromUrl } from '@/simulation/customImageTexture'
import { fillTextBlockWrapped } from '@/simulation/canvasTextDraw'
import { makeCanvasTexture } from '@/simulation/canvasTextureUtils'
import type { SceneType } from '@/types/simulator'

const PRESET_W = 1024
const PRESET_H = 640

/** Public-folder assets — see `public/presets/ATTRIBUTION.txt`. */
function presetImageUrl(file: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return `${base}/presets/${file}`
}

const PRESET_IMAGE_BY_LOCALE: Record<AppLocale, string> = {
  vi: presetImageUrl('street-vi.jpg'),
  en: presetImageUrl('street-en.jpg'),
}

const NIGHT_IMAGE_BY_LOCALE: Record<AppLocale, string> = {
  vi: presetImageUrl('night.jpg'),
  en: presetImageUrl('night-en.jpg'),
}

const PRESET_IMAGE_STATIC: Record<Exclude<SceneType, 'reading' | 'street' | 'night'>, string> = {
  gallery: presetImageUrl('gallery.jpg'),
}

/**
 * Reading scene only: dark canvas + text card (unchanged style — no photo).
 * Synchronous; used as error fallback too.
 */
export function buildReadingPresetSceneTexture(locale: AppLocale): THREE.CanvasTexture {
  const t = (key: string) => translateForLocale(key, locale)
  return makeCanvasTexture(PRESET_W, PRESET_H, (ctx, width, height) => {
    const g = ctx.createLinearGradient(0, 0, 0, height)
    g.addColorStop(0, '#0f172a')
    g.addColorStop(1, '#020617')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = 'rgba(148, 163, 184, 0.15)'
    ctx.fillRect(width * 0.08, height * 0.08, width * 0.84, height * 0.72)

    const marginX = width * 0.12
    const maxW = width * 0.76
    let y = height * 0.16

    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 50px DM Sans, "Noto Sans", system-ui, sans-serif'
    y = fillTextBlockWrapped(ctx, t('simulator.presetScenes.reading.title'), marginX, y, maxW, 58)
    y += 18

    ctx.fillStyle = '#e2e8f0'
    ctx.font = '400 28px DM Sans, "Noto Sans", system-ui, sans-serif'
    y = fillTextBlockWrapped(ctx, t('simulator.presetScenes.reading.body'), marginX, y, maxW, 38)
    y += 16

    ctx.fillStyle = '#cbd5e1'
    ctx.font = '400 22px DM Sans, "Noto Sans", system-ui, sans-serif'
    y = fillTextBlockWrapped(ctx, t('simulator.presetScenes.reading.small'), marginX, y, maxW, 30)
    y += 14

    ctx.fillStyle = '#94a3b8'
    ctx.font = '400 16px DM Sans, "Noto Sans", system-ui, sans-serif'
    fillTextBlockWrapped(ctx, t('simulator.presetScenes.reading.tiny'), marginX, y, maxW, 22)
  })
}

/**
 * Built-in preset: reading = canvas text; street / night / landscape = bundled JPEGs.
 */
export async function buildPresetSceneTexture(
  scene: SceneType,
  locale: AppLocale,
): Promise<THREE.Texture> {
  if (scene === 'reading') {
    return buildReadingPresetSceneTexture(locale)
  }
  if (scene === 'street') {
    return loadImageTextureFromUrl(PRESET_IMAGE_BY_LOCALE[locale])
  }
  if (scene === 'night') {
    return loadImageTextureFromUrl(NIGHT_IMAGE_BY_LOCALE[locale])
  }
  return loadImageTextureFromUrl(PRESET_IMAGE_STATIC[scene])
}

/** @deprecated Use `buildPresetSceneTexture` (async) or `buildReadingPresetSceneTexture`. */
export const buildSceneTexture = buildPresetSceneTexture
