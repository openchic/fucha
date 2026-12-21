type TextPosition = {
  path: number[]
  offset: number
  progress: number
}

export type ReadingPosition = {
  blockIndex: number
  progress: number
  text?: TextPosition
}

function progressAt(top: number, rect: DOMRect): number {
  return Math.min(1, Math.max(0, (top - rect.top) / rect.height))
}

function characterRect(node: Node, offset: number): DOMRect | undefined {
  const length = node.textContent?.length ?? 0
  if (node.nodeType !== Node.TEXT_NODE || !length) return
  const start = Math.min(offset, length - 1)
  const range = document.createRange()
  range.setStart(node, start)
  range.setEnd(node, start + 1)
  return range.getBoundingClientRect()
}

/** 记录可见行对应的文字位置，或记录在图片等块内的阅读进度。 */
export function captureReadingPosition(
  viewport: HTMLElement,
  body: HTMLElement
): ReadingPosition | null {
  if (viewport.scrollTop === 0) return null
  const viewportRect = viewport.getBoundingClientRect()
  const blocks = Array.from(body.children)
  const blockIndex = blocks.findIndex((block) => {
    const rect = block.getBoundingClientRect()
    return rect.height > 0 && rect.bottom > viewportRect.top
  })
  const block = blocks[blockIndex]
  if (!block) return null

  const blockRect = block.getBoundingClientRect()
  const position: ReadingPosition = {
    blockIndex,
    progress: progressAt(viewportRect.top, blockRect),
  }
  const left = Math.max(viewportRect.left, blockRect.left)
  const top = Math.max(viewportRect.top, blockRect.top)
  // 取正文左边的可见文字，保持不同宽度下仍能定位到同一行内容。
  const caret = document.caretRangeFromPoint?.(left + 1, top + 1)
  if (!caret || !block.contains(caret.startContainer)) return position
  const rect = characterRect(caret.startContainer, caret.startOffset)
  if (!rect?.height || rect.bottom <= top || rect.top > top + rect.height) return position

  const path: number[] = []
  for (let node = caret.startContainer; node !== block && node.parentNode; node = node.parentNode) {
    path.unshift(Array.from(node.parentNode.childNodes).indexOf(node as ChildNode))
  }
  position.text = { path, offset: caret.startOffset, progress: progressAt(viewportRect.top, rect) }
  return position
}

export function restoreReadingPosition(
  viewport: HTMLElement,
  body: HTMLElement,
  position: ReadingPosition | null
): void {
  const block = position && body.children[position.blockIndex]
  if (!block) {
    viewport.scrollTop = 0
    return
  }

  const viewportRect = viewport.getBoundingClientRect()
  let rect = block.getBoundingClientRect()
  let progress = position.progress
  if (position.text) {
    const { path, offset } = position.text
    let node: Node | undefined = block
    for (const index of path) node = node?.childNodes[index]
    const textRect = node && characterRect(node, offset)
    if (textRect?.height) {
      rect = textRect
      progress = position.text.progress
    }
  }
  // 手机画布经过 CSS 缩放，DOMRect 与 scrollTop 使用的坐标单位不同。
  const scale = viewportRect.height / viewport.offsetHeight || 1
  viewport.scrollTop += (rect.top + rect.height * progress - viewportRect.top) / scale
}
