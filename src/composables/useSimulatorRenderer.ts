import { storeToRefs } from 'pinia'
import * as THREE from 'three'
import { onMounted, onUnmounted, watch } from 'vue'

import { normalizeAppLocale } from '@/i18n/translateLocale'
import { useSimulatorStore } from '@/stores/simulator'
import { resolveSimulatorTexture } from '@/simulation/resolveSimulatorTexture'
import { getShaderSceneIndex } from '@/simulation/shaderSceneProfile'
import { applyTextureAnisotropy } from '@/simulation/customImageTexture'
import { buildReadingPresetSceneTexture } from '@/simulation/sceneTextures'
import {
  visionFragmentShader,
  visionVertexShader,
} from '@/simulation/shaders/visionSimulation'
import type { VisionCondition } from '@/types/simulator'

const conditionIndex: Record<VisionCondition, number> = {
  myopia: 0,
  hyperopia: 1,
  astigmatism: 2,
}

const DEFAULT_TEXTURE_ASPECT = 1024 / 640

function getTextureAspectRatio(tex: THREE.Texture | null): number {
  if (!tex?.image) return DEFAULT_TEXTURE_ASPECT
  const img = tex.image as HTMLCanvasElement & HTMLImageElement
  const iw = img.width || img.naturalWidth || 0
  const ih = img.height || img.naturalHeight || 0
  if (iw <= 0 || ih <= 0) return DEFAULT_TEXTURE_ASPECT
  return iw / ih
}

/** Like CSS object-fit: contain — full texture visible (letterbox/pillarbox); required for uploaded photos. */
function fitContainSize(w: number, h: number, ta: number): { mw: number; mh: number } {
  const va = w / h
  if (va > ta) {
    return { mw: h * ta, mh: h }
  }
  return { mw: w, mh: w / ta }
}

/**
 * Compare UI + Pinia store use split along the full canvas width (0–1).
 * The fragment shader branches in vUv space (0–1 across the drawn quad only). With
 * object-fit:contain, the quad can be pillarboxed/letterboxed, so we map canvas → UV x.
 */
function compareSplitCanvasToUv(
  canvasSplit: number,
  el: HTMLElement,
  tex: THREE.Texture | null,
): number {
  const w = Math.max(2, Math.floor(el.clientWidth))
  const h = Math.max(320, Math.floor(el.clientHeight))
  const ta = getTextureAspectRatio(tex)
  const { mw } = fitContainSize(w, h, ta)
  if (mw <= 1e-6) return 0.5
  const leftPx = (w - mw) / 2
  const splitPx = canvasSplit * w
  const spUv = (splitPx - leftPx) / mw
  return Math.min(0.98, Math.max(0.02, spUv))
}

export function useSimulatorRenderer(containerRef: { value: HTMLElement | null }) {
  const store = useSimulatorStore()
  const {
    condition,
    severity,
    scene,
    compareEnabled,
    compareSplit,
    contentMode,
    customText,
    customTextScale,
    customTextEmptyLabel,
    customImageObjectUrl,
    customImageEmptyLabel,
    locale,
  } = storeToRefs(store)

  let renderer: THREE.WebGLRenderer | null = null
  let camera: THREE.OrthographicCamera | null = null
  let sceneRoot: THREE.Scene | null = null
  let material: THREE.ShaderMaterial | null = null
  let mesh: THREE.Mesh | null = null
  let planeGeo: THREE.PlaneGeometry | null = null
  let texture: THREE.Texture | null = null
  let animationFrame = 0
  let resizeHandler: (() => void) | null = null
  let resizeObserver: ResizeObserver | null = null
  let hostEl: HTMLElement | null = null
  let rebuildGeneration = 0

  function disposeTexture() {
    texture?.dispose()
    texture = null
  }

  /** True when custom text/image mode has no user content — show sharp placeholder, no vision simulation. */
  function isEmptyCustomPlaceholder(): boolean {
    if (contentMode.value === 'custom_text') {
      return customText.value.trim().length === 0
    }
    if (contentMode.value === 'custom_image') {
      return customImageObjectUrl.value === null
    }
    return false
  }

  function syncUniforms() {
    if (!material) return
    const el = containerRef.value
    material.uniforms.uCondition.value = conditionIndex[condition.value]
    material.uniforms.uSeverity.value = severity.value
    material.uniforms.uScene.value = getShaderSceneIndex(contentMode.value, scene.value)
    material.uniforms.uCompare.value = compareEnabled.value ? 1.0 : 0.0
    material.uniforms.uCompareSplit.value =
      el != null ? compareSplitCanvasToUv(compareSplit.value, el, texture) : compareSplit.value
    material.uniforms.uBypassEffect.value = isEmptyCustomPlaceholder() ? 1.0 : 0.0
  }

  async function rebuildTexture() {
    if (!material) return
    const gen = ++rebuildGeneration
    disposeTexture()
    try {
      const next = await resolveSimulatorTexture({
        mode: contentMode.value,
        scene: scene.value,
        locale: normalizeAppLocale(locale.value),
        customText: customText.value,
        customTextScale: customTextScale.value,
        customTextEmptyLabel: customTextEmptyLabel.value.trim() || '\u00a0',
        customImageObjectUrl: customImageObjectUrl.value,
        customImageEmptyLabel: customImageEmptyLabel.value.trim() || '\u00a0',
      })
      if (gen !== rebuildGeneration) {
        next.dispose()
        return
      }
      texture = next
      if (renderer) {
        applyTextureAnisotropy(texture, renderer)
      }
      material.uniforms.uTexture.value = texture
      syncUniforms()
      syncSize()
    } catch {
      const fallback = buildReadingPresetSceneTexture(normalizeAppLocale(locale.value))
      if (gen !== rebuildGeneration) {
        fallback.dispose()
        return
      }
      texture = fallback
      if (renderer) {
        applyTextureAnisotropy(texture, renderer)
      }
      material.uniforms.uTexture.value = texture
      syncUniforms()
      syncSize()
    }
  }

  function scheduleTextureRebuild() {
    void rebuildTexture()
  }

  function syncSize() {
    const el = containerRef.value
    if (!el || !renderer || !camera) return
    const w = Math.max(2, Math.floor(el.clientWidth))
    const h = Math.max(320, Math.floor(el.clientHeight))
    if (w < 2 || h < 2) return

    /* Slightly higher cap than 2 for sharpness on 3x phones / Retina without huge buffers */
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5))
    /**
     * `updateStyle` must stay `true` (default): if `false`, the WebGL buffer matches the size but
     * the canvas element keeps default CSS dimensions (e.g. 300×150), so only part of the output is visible.
     */
    renderer.setSize(w, h, true)
    camera.left = -w / 2
    camera.right = w / 2
    camera.top = h / 2
    camera.bottom = -h / 2
    camera.updateProjectionMatrix()
    if (material) {
      material.uniforms.uResolution.value.set(w, h)
    }
    if (mesh) {
      const ta = getTextureAspectRatio(texture)
      const { mw, mh } = fitContainSize(w, h, ta)
      mesh.scale.set(mw, mh, 1)
    }
    syncUniforms()
  }

  function renderLoop() {
    if (!renderer || !sceneRoot || !camera) return
    renderer.render(sceneRoot, camera)
    animationFrame = requestAnimationFrame(renderLoop)
  }

  onMounted(() => {
    const el = containerRef.value
    if (!el) return
    hostEl = el

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x020617, 1)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.verticalAlign = 'top'
    el.appendChild(renderer.domElement)

    const w = Math.max(2, Math.floor(el.clientWidth))
    const h = Math.max(320, Math.floor(el.clientHeight))

    camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 10)
    camera.position.z = 1

    sceneRoot = new THREE.Scene()

    material = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: null },
        uResolution: { value: new THREE.Vector2(w, h) },
        uCondition: { value: conditionIndex[condition.value] },
        uSeverity: { value: severity.value },
        uScene: { value: getShaderSceneIndex(contentMode.value, scene.value) },
        uCompare: { value: compareEnabled.value ? 1.0 : 0.0 },
        uCompareSplit: { value: compareSplit.value },
        uBypassEffect: { value: isEmptyCustomPlaceholder() ? 1.0 : 0.0 },
      },
      vertexShader: visionVertexShader,
      fragmentShader: visionFragmentShader,
    })

    planeGeo = new THREE.PlaneGeometry(1, 1)
    mesh = new THREE.Mesh(planeGeo, material)
    mesh.scale.set(w, h, 1)
    sceneRoot.add(mesh)

    void rebuildTexture()

    syncSize()
    renderLoop()

    resizeObserver = new ResizeObserver(() => {
      syncSize()
    })
    resizeObserver.observe(el)

    resizeHandler = () => syncSize()
    window.addEventListener('resize', resizeHandler)
  })

  onUnmounted(() => {
    resizeObserver?.disconnect()
    resizeObserver = null
    if (resizeHandler) window.removeEventListener('resize', resizeHandler)
    rebuildGeneration += 1
    cancelAnimationFrame(animationFrame)
    planeGeo?.dispose()
    material?.dispose()
    disposeTexture()
    renderer?.dispose()
    if (renderer?.domElement && hostEl?.contains(renderer.domElement)) {
      hostEl.removeChild(renderer.domElement)
    }
    renderer = null
    camera = null
    sceneRoot = null
    material = null
    mesh = null
    planeGeo = null
    hostEl = null
  })

  function exportPngDataUrl(): string | null {
    if (!renderer || !sceneRoot || !camera) return null
    try {
      renderer.render(sceneRoot, camera)
      return renderer.domElement.toDataURL('image/png')
    } catch {
      return null
    }
  }

  watch(
    [
      condition,
      severity,
      compareEnabled,
      compareSplit,
      contentMode,
      scene,
      customText,
      customImageObjectUrl,
      customTextEmptyLabel,
      customImageEmptyLabel,
    ],
    syncUniforms,
    { deep: true },
  )

  watch(
    [
      contentMode,
      scene,
      customTextScale,
      customImageObjectUrl,
      customTextEmptyLabel,
      customImageEmptyLabel,
      locale,
    ],
    () => scheduleTextureRebuild(),
  )

  /** Rebuild texture on every keystroke so the canvas updates while typing (no Enter required). */
  watch(customText, () => {
    if (contentMode.value === 'custom_text') {
      scheduleTextureRebuild()
    }
  })

  return {
    syncSize,
    exportPngDataUrl,
  }
}
