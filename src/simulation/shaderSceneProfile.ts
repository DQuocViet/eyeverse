import type { ContentSourceMode, SceneType } from '@/types/simulator'

/** Shader `uScene` index (0–3): preset scenes map 1:1; custom modes pick the closest profile. */
const sceneIndex: Record<SceneType, number> = {
  reading: 0,
  street: 1,
  night: 2,
  gallery: 3,
}

/**
 * Map UI content to a blur profile (reading / distance / night / photo).
 * Custom text uses reading; custom image uses gallery (general photo view).
 */
export function getShaderSceneIndex(
  mode: ContentSourceMode,
  presetScene: SceneType,
): number {
  if (mode === 'preset_scene') return sceneIndex[presetScene]
  if (mode === 'custom_text') return sceneIndex.reading
  return sceneIndex.gallery
}
