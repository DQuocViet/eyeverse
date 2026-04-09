/**
 * Word-wrap to a max width; supports manual line breaks; overflows split per character.
 */
export function wrapTextToLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = []

  for (const paragraph of text.split('\n')) {
    if (paragraph.length === 0) {
      lines.push('')
      continue
    }

    const words = paragraph.split(/\s+/).filter(Boolean)
    let current = ''

    for (const word of words) {
      const test = current ? `${current} ${word}` : word
      if (ctx.measureText(test).width <= maxWidth) {
        current = test
        continue
      }

      if (current) {
        lines.push(current)
        current = ''
      }

      if (ctx.measureText(word).width <= maxWidth) {
        current = word
        continue
      }

      let chunk = ''
      for (const ch of word) {
        const next = chunk + ch
        if (ctx.measureText(next).width > maxWidth && chunk) {
          lines.push(chunk)
          chunk = ch
        } else {
          chunk = next
        }
      }
      current = chunk
    }

    if (current) {
      lines.push(current)
    }
  }

  return lines.length > 0 ? lines : ['']
}
