import * as THREE from 'three'

import { makeCanvasTexture } from '@/simulation/canvasTextureUtils'
import { wrapTextToLines } from '@/simulation/textWrap'

const BASE_W = 1024
const BASE_H = 640
const BASE_FONT_PX = 26
const LINE_HEIGHT = 1.45
const MAX_CANVAS_H = 2048
/** Fixed padding (px) so measurement and drawing stay aligned regardless of canvas height. */
const PAD_X = 102
const PAD_Y = 64
const INNER_PAD = 28

export interface CustomTextTextureOptions {
  textScale: number
  emptyPlaceholder: string
}

export function buildCustomTextTexture(
  rawText: string,
  options: CustomTextTextureOptions,
): THREE.CanvasTexture {
  const text = rawText.trim()
  const display = text.length > 0 ? text : options.emptyPlaceholder

  const w = BASE_W
  const fontPx = Math.round(BASE_FONT_PX * options.textScale)
  const lh = fontPx * LINE_HEIGHT
  const maxW = w - 2 * PAD_X - 2 * INNER_PAD

  const measureCtx = document.createElement('canvas').getContext('2d')
  if (!measureCtx) throw new Error('2D context unavailable')
  measureCtx.font = `400 ${fontPx}px "DM Sans", "Noto Sans", system-ui, sans-serif`
  const lines = wrapTextToLines(measureCtx, display, maxW)

  const contentH = lines.length * lh + 2 * INNER_PAD
  const h = Math.min(
    MAX_CANVAS_H,
    Math.max(BASE_H, PAD_Y * 2 + contentH + 32),
  )

  return makeCanvasTexture(w, h, (ctx, width, height) => {
    const g = ctx.createLinearGradient(0, 0, 0, height)
    g.addColorStop(0, '#0f172a')
    g.addColorStop(1, '#020617')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, width, height)

    const cardW = width - 2 * PAD_X
    const cardH = height - 2 * PAD_Y

    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)'
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
    ctx.lineWidth = 1
    const r = 16
    ctx.beginPath()
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(PAD_X, PAD_Y, cardW, cardH, r)
    } else {
      ctx.rect(PAD_X, PAD_Y, cardW, cardH)
    }
    ctx.fill()
    ctx.stroke()

    const textX = PAD_X + INNER_PAD
    const maxInnerW = cardW - 2 * INNER_PAD
    let y = PAD_Y + INNER_PAD + fontPx

    ctx.fillStyle = text.length > 0 ? '#e2e8f0' : '#64748b'
    ctx.font = `400 ${fontPx}px "DM Sans", "Noto Sans", system-ui, sans-serif`

    const drawLines = wrapTextToLines(ctx, display, maxInnerW)

    for (const line of drawLines) {
      if (y > PAD_Y + cardH - INNER_PAD) break
      ctx.fillText(line, textX, y)
      y += lh
    }
  })
}
