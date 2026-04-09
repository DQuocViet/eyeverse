import * as THREE from 'three'

import { makeCanvasTexture } from '@/simulation/canvasTextureUtils'

function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0
}

function textureFromImage(img: HTMLImageElement): THREE.Texture {
  const tex = new THREE.Texture(img)
  tex.colorSpace = THREE.SRGBColorSpace

  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const canMipmap = isPowerOfTwo(iw) && isPowerOfTwo(ih)
  tex.generateMipmaps = canMipmap
  tex.minFilter = canMipmap ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping

  tex.needsUpdate = true
  return tex
}

/**
 * Load an image URL (same-origin, `blob:`, or CORS-enabled) into a tuned `THREE.Texture`.
 */
export function loadImageTextureFromUrl(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'

    img.onload = () => {
      void (async () => {
        try {
          await img.decode()
        } catch {
          /* still use decoded dimensions if decode fails */
        }
        resolve(textureFromImage(img))
      })()
    }

    img.onerror = () => reject(new Error('image_load_failed'))
    img.src = url
  })
}

/**
 * Load a user image from an object URL into a `THREE.Texture` with settings tuned for
 * sharp display and stable minification (mipmaps when dimensions allow).
 */
export function loadImageTextureFromObjectUrl(objectUrl: string): Promise<THREE.Texture> {
  return loadImageTextureFromUrl(objectUrl)
}

/** Apply max anisotropic filtering after the GL context exists (call from renderer setup). */
export function applyTextureAnisotropy(tex: THREE.Texture, renderer: THREE.WebGLRenderer): void {
  const max = renderer.capabilities.getMaxAnisotropy()
  if (max > 1) {
    tex.anisotropy = Math.min(16, max)
  }
}

/** Placeholder canvas when no image is selected; message comes from i18n. */
export function buildImageEmptyPlaceholderTexture(message: string): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#0c1222')
    g.addColorStop(1, '#020617')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'
    ctx.setLineDash([10, 8])
    ctx.strokeRect(w * 0.08, h * 0.12, w * 0.84, h * 0.76)
    ctx.setLineDash([])

    ctx.fillStyle = '#94a3b8'
    ctx.font = '500 24px "DM Sans", system-ui, sans-serif'
    const lines = message.split('\n')
    const lineHeight = 34
    const blockH = lines.length * lineHeight
    let y = (h - blockH) / 2 + 20
    for (const line of lines) {
      const tw = ctx.measureText(line).width
      ctx.fillText(line, (w - tw) / 2, y)
      y += lineHeight
    }
  })
}
