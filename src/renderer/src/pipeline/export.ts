import type { Article, ThemeDefinition } from '@shared/types'
import { SAFE_DISPLAY_VALUES, WECHAT_STYLE_PROPERTIES } from '@shared/theme-css'
import juice from 'juice'
import { buildExportCss, buildExportRootStyle } from '../theme/apply'
import { highlightArticleHtml } from '../theme/highlight'
import { normalizeArticleDom } from './normalize'
import { promoteSvgPresentationStyles } from './sanitize'
import { bakeSvgMasksForExport, ensureSvgSizeAttributes } from './svg'

const LIST_BLOCK_TAGS = new Set([
  'p',
  'div',
  'ul',
  'ol',
  'pre',
  'figure',
  'table',
  'blockquote',
  'section',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
])

const LINK_BOUNDARY_STOP_TAGS = new Set([
  ...LIST_BLOCK_TAGS,
  'li',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'figcaption',
  'br',
  'img',
  'svg',
  'code',
])

const ASCII_SPACE_RE = /^[ \t\r\n]+$/
const LEADING_ASCII_SPACE_RE = /^[ \t\r\n]+/
const TRAILING_ASCII_SPACE_RE = /[ \t\r\n]+$/
// 仅匹配汉字与常见中文全角标点，排除全角空格（\u3000）及全角字母数字
const CJK_STRICT_CHAR_RE =
  /[\p{Script=Han}\u3001-\u301e\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65]/u
// 中英文共用的弯引号、破折号与省略号：仅在至少一侧为严格中文字符时才参与去空格
const CJK_AMBIGUOUS_PUNCT_RE = /[\u2018\u2019\u201c\u201d\u2014\u2026]/u

function isCjkBoundaryPair(left: string, right: string): boolean {
  const leftStrict = CJK_STRICT_CHAR_RE.test(left)
  const rightStrict = CJK_STRICT_CHAR_RE.test(right)
  if (!leftStrict && !rightStrict) return false
  return (
    (leftStrict || CJK_AMBIGUOUS_PUNCT_RE.test(left)) &&
    (rightStrict || CJK_AMBIGUOUS_PUNCT_RE.test(right))
  )
}

type BoundaryHit = {
  textNode: Text
  char: string
  hasEdgeSpace: boolean
  whitespaceNodes: Text[]
}

function isInlineBarrier(node: Node): boolean {
  return (
    node.nodeType === Node.ELEMENT_NODE && LINK_BOUNDARY_STOP_TAGS.has((node as Element).localName)
  )
}

function stepInline(node: Node, direction: 'prev' | 'next', root: Node): Node | null {
  let current: Node | null = node
  while (current && current !== root) {
    const sibling = direction === 'prev' ? current.previousSibling : current.nextSibling
    if (sibling) return sibling
    const parent = current.parentNode
    if (!parent || parent === root || isInlineBarrier(parent)) return null
    current = parent
  }
  return null
}

function scanBoundarySide(
  anchor: Node,
  direction: 'prev' | 'next',
  inclusive: boolean,
  root: Node
): BoundaryHit | null {
  const whitespaceNodes: Text[] = []
  let current: Node | null = inclusive ? anchor : stepInline(anchor, direction, root)

  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      const textNode = current as Text
      const value = textNode.nodeValue ?? ''
      if (!value || ASCII_SPACE_RE.test(value)) {
        if (value) whitespaceNodes.push(textNode)
        current = stepInline(current, direction, root)
        continue
      }
      const edgeRe = direction === 'prev' ? TRAILING_ASCII_SPACE_RE : LEADING_ASCII_SPACE_RE
      const hasEdgeSpace = edgeRe.test(value)
      const trimmed = value.replace(edgeRe, '')
      const chars = Array.from(trimmed)
      const char = direction === 'prev' ? chars[chars.length - 1] : chars[0]
      if (!char) return null
      return { textNode, char, hasEdgeSpace, whitespaceNodes }
    }

    if (current.nodeType === Node.ELEMENT_NODE) {
      if (isInlineBarrier(current)) return null
      const child = direction === 'prev' ? current.lastChild : current.firstChild
      current = child ?? stepInline(current, direction, root)
      continue
    }

    current = stepInline(current, direction, root)
  }

  return null
}

/** 解包链接后，若边界两侧均为中文字符且之间只有普通空白，收掉多余空格 */
function collapseCjkSpaceAtEdge(node: Node, edge: 'before' | 'after', root: Node): void {
  const left = scanBoundarySide(node, 'prev', edge === 'after', root)
  const right = scanBoundarySide(node, 'next', edge === 'before', root)
  if (!left || !right) return

  const hasAsciiSpace =
    left.hasEdgeSpace ||
    right.hasEdgeSpace ||
    left.whitespaceNodes.length > 0 ||
    right.whitespaceNodes.length > 0
  if (!hasAsciiSpace || !isCjkBoundaryPair(left.char, right.char)) {
    return
  }

  if (left.hasEdgeSpace) {
    left.textNode.nodeValue = (left.textNode.nodeValue ?? '').replace(TRAILING_ASCII_SPACE_RE, '')
  }
  if (right.hasEdgeSpace) {
    right.textNode.nodeValue = (right.textNode.nodeValue ?? '').replace(LEADING_ASCII_SPACE_RE, '')
  }
  for (const whitespaceNode of [...left.whitespaceNodes, ...right.whitespaceNodes]) {
    whitespaceNode.nodeValue = ''
  }
}

function unwrapAnchors(doc: Document): void {
  Array.from(doc.querySelectorAll('a')).forEach((anchor) => {
    const insidePre = Boolean(anchor.closest('pre'))
    const prev = anchor.previousSibling
    const next = anchor.nextSibling
    const children = Array.from(anchor.childNodes)
    anchor.replaceWith(...children)
    if (insidePre) return
    if (children.length > 0) {
      collapseCjkSpaceAtEdge(children[0]!, 'before', doc.body)
      collapseCjkSpaceAtEdge(children[children.length - 1]!, 'after', doc.body)
    } else if (prev) {
      collapseCjkSpaceAtEdge(prev, 'after', doc.body)
    } else if (next) {
      collapseCjkSpaceAtEdge(next, 'before', doc.body)
    }
  })
}

/**
 * 微信会把列表首项粗体、行内代码等后面的裸文本包进块级 section，导致说明另起一行。
 * 把列表项内连续的行内内容统一包进无外边距的 p，让 section 包住整段。
 */
function wrapListInlineContent(doc: Document): void {
  doc.querySelectorAll('li').forEach((item) => {
    let run: Node[] = []
    const flush = (before: Node | null): void => {
      if (!run.length) return
      const hasContent = run.some(
        (node) => node.nodeType === Node.ELEMENT_NODE || Boolean(node.textContent?.trim())
      )
      if (hasContent) {
        const paragraph = doc.createElement('p')
        paragraph.setAttribute('style', 'margin: 0; text-indent: 0')
        item.insertBefore(paragraph, before)
        for (const node of run) paragraph.append(node)
      }
      run = []
    }

    for (const child of Array.from(item.childNodes)) {
      const isBlock =
        child.nodeType === Node.ELEMENT_NODE && LIST_BLOCK_TAGS.has((child as Element).localName)
      if (isBlock) {
        flush(child)
        continue
      }
      run.push(child)
    }
    flush(null)
  })
}

function replaceTag(doc: Document, element: Element, tagName: string): HTMLElement {
  const replacement = doc.createElement(tagName)
  for (const attribute of Array.from(element.attributes)) {
    replacement.setAttribute(attribute.name, attribute.value)
  }
  while (element.firstChild) replacement.append(element.firstChild)
  element.replaceWith(replacement)
  return replacement
}

function prepareExportBody(article: Article, pageBackground?: string): string {
  const doc = new DOMParser().parseFromString(highlightArticleHtml(article.html), 'text/html')
  normalizeArticleDom(doc, article.title)
  unwrapAnchors(doc)
  wrapListInlineContent(doc)
  promoteSvgPresentationStyles(doc)
  bakeSvgMasksForExport(doc, pageBackground ?? '#ffffff')
  ensureSvgSizeAttributes(doc)
  return doc.body.innerHTML
}

/** 根 style 含主题 CSS，拼入 HTML 属性前必须转义，避免引号截断属性 */
function escapeStyleAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** 代码文本里的空格与缩进改成不可折叠空格，换行仍保留为文本/br，供下一步按行拆块 */
function normalizeCodeText(doc: Document, code: HTMLElement): void {
  const walker = doc.createTreeWalker(code, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    textNodes.push(node as Text)
  }
  for (const node of textNodes) {
    const value = node.nodeValue ?? ''
    if (!value.includes(' ') && !value.includes('\t') && !value.includes('\n')) continue
    const normalized = value
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, '\u00a0\u00a0\u00a0\u00a0')
      .replace(/ /g, '\u00a0')
    const fragment = doc.createDocumentFragment()
    normalized.split('\n').forEach((line, index) => {
      if (index) fragment.append(doc.createElement('br'))
      if (line) fragment.append(doc.createTextNode(line))
    })
    node.replaceWith(fragment)
  }
}

/** 每行成为 width:max-content 的块：宽度由内容决定，微信丢掉 white-space 也不会折行 */
function splitCodeLines(doc: Document, code: HTMLElement): void {
  const lines: Node[][] = [[]]
  for (const child of Array.from(code.childNodes)) {
    if (child.nodeName === 'BR') {
      child.remove()
      lines.push([])
      continue
    }
    lines[lines.length - 1]!.push(child)
  }
  const fragment = doc.createDocumentFragment()
  for (const nodes of lines) {
    const line = doc.createElement('span')
    line.setAttribute('data-code-line', '')
    line.style.display = 'block'
    line.style.width = 'max-content'
    line.style.whiteSpace = 'pre'
    if (nodes.length) {
      for (const node of nodes) line.append(node)
    } else {
      line.append(doc.createTextNode('\u00a0'))
    }
    fragment.append(line)
  }
  code.replaceChildren(fragment)
}

/** 清除导出正文首尾向外延伸的外边距，避免与微信容器留白叠加 */
function collapseExportEdgeMargins(body: HTMLElement): void {
  let first = body.firstElementChild as HTMLElement | null
  if (first) first.style.marginTop = '0'
  while (first?.matches('figure')) {
    first = first.firstElementChild as HTMLElement | null
    if (first?.matches('img')) first.style.marginTop = '0'
  }

  let last = body.lastElementChild as HTMLElement | null
  if (last) last.style.marginBottom = '0'
  while (last?.matches('ul, ol, li, figure')) {
    last = last.lastElementChild as HTMLElement | null
    if (last) last.style.marginBottom = '0'
  }
}

function filterWechatStyles(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('style, link, script').forEach((node) => node.remove())

  doc.querySelectorAll('[style]').forEach((element) => {
    const style = (element as HTMLElement).style
    for (const property of Array.from(style)) {
      const value = style.getPropertyValue(property).trim()
      const allowed =
        WECHAT_STYLE_PROPERTIES.has(property) &&
        !value.includes('var(') &&
        (property !== 'display' || SAFE_DISPLAY_VALUES.has(value))
      if (!allowed) style.removeProperty(property)
    }
    if (!style.cssText.trim()) element.removeAttribute('style')
  })

  // 微信正文全局限制 max-width:100% 且会重写 pre 的空白；代码块把每行拆成
  // width:max-content 的块，行宽由内容决定，即使 white-space 被丢弃也不会折行
  doc.querySelectorAll('pre').forEach((pre) => {
    const element = pre as HTMLElement
    element.style.setProperty('white-space', 'normal', 'important')
    element.style.setProperty('overflow-x', 'auto', 'important')
    element.style.setProperty('max-width', '1000%', 'important')
  })

  doc.querySelectorAll('pre code').forEach((code) => {
    const element = code as HTMLElement
    element.style.setProperty('display', 'block', 'important')
    // 让 code 撑到最宽行，滚动条回到 pre 底部，与预览一致；被微信丢弃时回退到 code 自身滚动
    element.style.setProperty('width', 'max-content', 'important')
    element.style.setProperty('overflow-x', 'auto', 'important')
    element.style.setProperty('white-space', 'normal', 'important')
    element.style.setProperty('max-width', '1000%', 'important')
    normalizeCodeText(doc, element)
    splitCodeLines(doc, element)
    element.querySelectorAll('*').forEach((child) => {
      ;(child as HTMLElement).style.setProperty('max-width', '1000%', 'important')
    })
  })

  // 行内 code 降级为 span，避免微信编辑器拆分或改写代码标签
  Array.from(doc.querySelectorAll('code')).forEach((code) => {
    if (code.closest('pre')) return
    replaceTag(doc, code, 'span')
  })

  // 列表项内的粗体降级为 span（样式已由 juice 内联），防止微信按术语拆行
  Array.from(doc.querySelectorAll('li > p strong, li > p b')).forEach((bold) => {
    replaceTag(doc, bold, 'span')
  })

  // 微信会给 blockquote 叠加默认左条；导出改为带同样内联样式的 section
  doc.querySelectorAll('blockquote').forEach((quote) => {
    const last = quote.lastElementChild as HTMLElement | null
    if (last) last.style.marginBottom = '0'
    replaceTag(doc, quote, 'section')
  })

  collapseExportEdgeMargins(doc.body)

  return doc.body.innerHTML
}

/**
 * 渲染器侧导出：高亮、去外链、juice 内联、微信属性过滤。
 * 图片仍保留原始地址，由主进程 exportHtml 换成 base64。
 */
export function buildExportHtml(article: Article, theme: ThemeDefinition): string {
  const prepared = prepareExportBody(article, theme.token.page.backgroundColor)
  const css = buildExportCss(theme)
  const inlined = juice.inlineContent(prepared, css, {
    applyAttributesTableElements: false,
    applyHeightAttributes: false,
    applyStyleTags: false,
    applyWidthAttributes: false,
    inlinePseudoElements: false,
    preserveFontFaces: false,
    preserveKeyFrames: false,
    preserveMediaQueries: false,
    removeStyleTags: true,
    resolveCSSVariables: false,
  })
  const cleaned = filterWechatStyles(inlined)
  return `<section style="${escapeStyleAttribute(buildExportRootStyle(theme))}">${cleaned}</section>`
}

/** 剪贴板纯文本兜底：按块级边界保留可读换行 */
export function exportHtmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('br').forEach((br) => br.replaceWith('\n'))
  doc
    .querySelectorAll(
      'p, h1, h2, h3, h4, h5, h6, li, blockquote, section, pre, tr, [data-code-line]'
    )
    .forEach((node) => {
      // 紧贴 li 末尾的 p 已由外层 li 追加换行，避免紧凑列表项间多出空行
      if (
        node.localName === 'p' &&
        node.parentElement?.localName === 'li' &&
        !node.nextElementSibling
      ) {
        return
      }
      node.append('\n')
    })
  return (doc.body.textContent ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
