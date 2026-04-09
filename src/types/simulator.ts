export type VisionCondition = 'myopia' | 'hyperopia' | 'astigmatism'

export type SceneType = 'reading' | 'street' | 'night' | 'gallery'

export type SeverityPreset = 'mild' | 'moderate' | 'severe'

/** Content fed into the effect pipeline (rasterized to a texture before the shader runs). */
export type ContentSourceMode = 'preset_scene' | 'custom_text' | 'custom_image'

export interface SimulatorStateSerializable {
  condition: VisionCondition
  severity: number
  scene: SceneType
  compareEnabled: boolean
  compareSplit: number
  locale: string
  contentMode?: ContentSourceMode
  customText?: string
  customTextScale?: number
}
