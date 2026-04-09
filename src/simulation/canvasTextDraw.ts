import { wrapTextToLines } from '@/simulation/textWrap'

/**
 * Draw a wrapped text block; returns the y position after the last line (next baseline).
 */
export function fillTextBlockWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeightPx: number,
): number {
  const lines = wrapTextToLines(ctx, text, maxWidth)
  let y = startY
  for (const line of lines) {
    ctx.fillText(line, x, y)
    y += lineHeightPx
  }
  return y
}
