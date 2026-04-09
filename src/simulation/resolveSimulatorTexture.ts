import type { Texture } from 'three'

import type { AppLocale } from '@/i18n/translateLocale'
import { buildImageEmptyPlaceholderTexture, loadImageTextureFromObjectUrl } from '@/simulation/customImageTexture'
import { buildCustomTextTexture } from '@/simulation/customTextTexture'
import { buildPresetSceneTexture } from '@/simulation/sceneTextures'
import type { ContentSourceMode, SceneType } from '@/types/simulator'

export interface ResolveTextureParams {
  mode: ContentSourceMode
  scene: SceneType
  locale: AppLocale
  customText: string
  customTextScale: number
  customTextEmptyLabel: string
  customImageObjectUrl: string | null
  customImageEmptyLabel: string
}

/**
 * Resolve any content source (preset scene, custom text, or image) to a single `THREE.Texture` for the shader.
 */
export async function resolveSimulatorTexture(
  params: ResolveTextureParams,
): Promise<Texture> {
  if (params.mode === 'preset_scene') {
    return await buildPresetSceneTexture(params.scene, params.locale)
  }

  if (params.mode === 'custom_text') {
    return buildCustomTextTexture(params.customText, {
      textScale: params.customTextScale,
      emptyPlaceholder: params.customTextEmptyLabel,
    })
  }

  if (params.mode === 'custom_image') {
    if (params.customImageObjectUrl) {
      return loadImageTextureFromObjectUrl(params.customImageObjectUrl)
    }
    return buildImageEmptyPlaceholderTexture(params.customImageEmptyLabel)
  }

  return await buildPresetSceneTexture(params.scene, params.locale)
}
