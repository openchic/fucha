import type { Article, ThemeDefinition } from '@shared/types'
import { describe, expect, it } from 'vitest'
import { buildExportHtml, exportHtmlToText } from '@renderer/pipeline/export'
import { DEFAULT_THEME } from '@renderer/theme/presets'

function exportArticle(html: string, theme: ThemeDefinition = DEFAULT_THEME): Document {
  const article: Article = {
    title: '导出测试',
    sourceUrl: 'https://example.com/export',
    html,
    images: [],
  }
  return new DOMParser().parseFromString(buildExportHtml(article, theme), 'text/html')
}

describe('buildExportHtml：列表与行内代码兼容', () => {
  it('列表首项行内代码包进无外边距 p 并降级为 span', () => {
    const doc = exportArticle(
      '<ul><li><code>304 Not Modified</code>：复用本地缓存中的响应体；</li></ul>'
    )
    const item = doc.querySelector('li')
    const paragraph = item?.querySelector(':scope > p') as HTMLElement | null
    const codeSpan = paragraph?.querySelector(':scope > span') as HTMLElement | null

    expect(item?.querySelector('code')).toBeNull()
    expect(paragraph).not.toBeNull()
    expect(paragraph?.style.marginTop).toBe('0px')
    expect(paragraph?.style.marginBottom).toBe('0px')
    expect(paragraph?.textContent).toBe('304 Not Modified：复用本地缓存中的响应体；')
    expect(codeSpan?.textContent).toBe('304 Not Modified')
    expect(codeSpan?.style.backgroundColor).toBe('rgb(243, 244, 248)')
    expect(codeSpan?.style.fontFamily).toContain('ui-monospace')
    expect(codeSpan?.style.borderRadius).toBe('4px')
    expect(codeSpan?.style.padding).toBe('2px 4px')
  })

  it('列表首项粗体包进无外边距 p，降级为 span 且保留主题样式', () => {
    const customTheme: ThemeDefinition = {
      ...DEFAULT_THEME,
      css: 'strong { color: #123456; }',
    }
    const doc = exportArticle(
      '<ul><li><strong>浏览器专属数据</strong>：首次渲染读取数据；</li><li><b>非稳定值</b>：两次结果不同；</li></ul>',
      customTheme
    )
    const items = Array.from(doc.querySelectorAll('li'))

    expect(items).toHaveLength(2)
    expect(doc.querySelector('li strong, li b')).toBeNull()
    const firstParagraph = items[0]?.querySelector(':scope > p') as HTMLElement | null
    const firstSpan = firstParagraph?.querySelector(':scope > span') as HTMLElement | null
    expect(firstParagraph?.style.marginTop).toBe('0px')
    expect(firstParagraph?.style.marginBottom).toBe('0px')
    expect(firstSpan?.style.fontWeight).toBe('700')
    expect(firstSpan?.style.color).toBe('rgb(18, 52, 86)')
    expect(firstParagraph?.textContent).toBe('浏览器专属数据：首次渲染读取数据；')

    const secondParagraph = items[1]?.querySelector(':scope > p') as HTMLElement | null
    const secondSpan = secondParagraph?.querySelector(':scope > span') as HTMLElement | null
    expect(secondParagraph?.style.marginTop).toBe('0px')
    expect(secondParagraph?.style.marginBottom).toBe('0px')
    expect(secondSpan?.style.fontWeight).toBe('700')
    expect(secondParagraph?.textContent).toBe('非稳定值：两次结果不同；')
  })

  it('列表项嵌套 strong 与 code 时均降级为 span 并保留样式', () => {
    const doc = exportArticle('<ul><li><strong><code>Cache-Control</code></strong>：说明</li></ul>')
    const paragraph = doc.querySelector('li > p') as HTMLElement | null
    const outerSpan = paragraph?.querySelector(':scope > span') as HTMLElement | null
    const innerSpan = outerSpan?.querySelector(':scope > span') as HTMLElement | null

    expect(doc.querySelector('strong, code')).toBeNull()
    expect(outerSpan?.style.fontWeight).toBe('700')
    expect(innerSpan?.style.backgroundColor).toBe('rgb(243, 244, 248)')
    expect(innerSpan?.style.fontFamily).toContain('ui-monospace')
    expect(paragraph?.textContent).toBe('Cache-Control：说明')
  })

  it('嵌套列表仅包裹行内内容并保留嵌套 ul 结构', () => {
    const doc = exportArticle(
      '<ul><li><code>304 Not Modified</code>：说明<ul><li>子项</li></ul></li></ul>'
    )
    const outerItem = doc.querySelector('ul > li')
    const outerParagraph = outerItem?.querySelector(':scope > p') as HTMLElement | null
    const nestedList = outerItem?.querySelector(':scope > ul')
    const innerParagraph = nestedList?.querySelector(':scope > li > p') as HTMLElement | null

    expect(outerParagraph?.style.marginTop).toBe('0px')
    expect(outerParagraph?.style.marginBottom).toBe('0px')
    expect(outerParagraph?.textContent).toBe('304 Not Modified：说明')
    expect(outerItem?.querySelector('code')).toBeNull()
    expect(nestedList).not.toBeNull()
    expect(innerParagraph?.textContent).toBe('子项')
  })

  it('宽松列表不会重复包裹 p', () => {
    const doc = exportArticle('<ul><li><p><code>304 Not Modified</code>：说明</p></li></ul>')

    expect(doc.querySelector('li > p > p')).toBeNull()
    expect(doc.querySelector('li code')).toBeNull()
    expect(doc.querySelector('li > p > span')?.textContent).toBe('304 Not Modified')
  })

  it('普通段落中的行内代码也降级为 span 并保留样式', () => {
    const doc = exportArticle('<p>返回 <code>304</code> 状态码</p>')
    const codeSpan = doc.querySelector('p > span') as HTMLElement | null

    expect(doc.querySelector('code')).toBeNull()
    expect(codeSpan?.textContent).toBe('304')
    expect(codeSpan?.style.backgroundColor).toBe('rgb(243, 244, 248)')
    expect(codeSpan?.style.fontFamily).toContain('ui-monospace')
  })

  it('代码块 pre code 不降级为 span 且保留逐行结构', () => {
    const doc = exportArticle('<pre><code class="language-ts">const a = 1</code></pre>')
    const blockCode = doc.querySelector('pre > code')

    expect(blockCode).not.toBeNull()
    expect(doc.querySelectorAll('pre [data-code-line]')).toHaveLength(1)
  })

  it('自定义主题给 p 设置缩进时，紧凑列表项包裹 p 保持零缩进', () => {
    const indentedTheme: ThemeDefinition = {
      ...DEFAULT_THEME,
      css: 'p { text-indent: 2em; }',
    }
    const doc = exportArticle(
      '<p>普通段落</p><ul><li><code>304</code>：说明</li></ul>',
      indentedTheme
    )
    const normalParagraph = doc.querySelector('section > p') as HTMLElement | null
    const listParagraph = doc.querySelector('li > p') as HTMLElement | null

    expect(normalParagraph?.style.textIndent).toBe('2em')
    expect(listParagraph?.style.textIndent).toMatch(/^0(?:px)?$/)
  })

  it('纯文本兜底中紧凑列表项不插空行，多段列表项保留段间换行', () => {
    const tight = buildExportHtml(
      {
        title: '紧凑列表',
        sourceUrl: 'https://example.com/list',
        html: '<ul><li>第一项</li><li>第二项</li></ul>',
        images: [],
      },
      DEFAULT_THEME
    )
    const multiParagraph = buildExportHtml(
      {
        title: '多段列表',
        sourceUrl: 'https://example.com/list-multi',
        html: '<ul><li><p>一</p><p>二</p></li></ul>',
        images: [],
      },
      DEFAULT_THEME
    )

    expect(exportHtmlToText(tight)).toBe('第一项\n第二项')
    expect(exportHtmlToText(multiParagraph)).toBe('一\n二')
  })
})

describe('buildExportHtml：引用块内部间距', () => {
  it('引用块内段落使用紧凑间距，末段清零', () => {
    const doc = exportArticle('<blockquote><p><strong>提示</strong></p><p>正文</p></blockquote>')
    const quote = doc.querySelector('section section')
    const paragraphs = Array.from(quote?.querySelectorAll(':scope > p') ?? []) as HTMLElement[]

    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[0]?.style.marginBottom).toBe('7px')
    expect(paragraphs[1]?.style.marginBottom).toBe('0px')
  })

  it('引用块内列表项包裹 p 保持零外边距，不继承引用块子段间距', () => {
    const doc = exportArticle(
      '<blockquote><p><strong>提示</strong></p><ul><li><code>304</code>：说明</li></ul></blockquote>'
    )
    const quote = doc.querySelector('section section')
    const lead = quote?.querySelector(':scope > p') as HTMLElement | null
    const list = quote?.querySelector(':scope > ul') as HTMLElement | null
    const itemParagraph = list?.querySelector(':scope > li > p') as HTMLElement | null

    expect(lead?.style.marginBottom).toBe('7px')
    expect(list?.style.marginBottom).toBe('0px')
    expect(itemParagraph?.style.marginTop).toBe('0px')
    expect(itemParagraph?.style.marginBottom).toBe('0px')
  })
})

describe('buildExportHtml：外链解包边界空格', () => {
  it('收掉中文与中文之间的链接边界空格，保留中英文空格', () => {
    const doc = exportArticle(
      '<p>以下内容基于 Chrome 当前的 <a href="https://developer.chrome.com/docs/chromium/renderingng">RenderingNG 架构</a> 展开。</p>'
    )

    expect(doc.querySelector('a')).toBeNull()
    expect(doc.querySelector('p')?.textContent).toBe(
      '以下内容基于 Chrome 当前的 RenderingNG 架构展开。'
    )
  })

  it('同时处理链接外侧与内侧的中文边界普通空格', () => {
    const outside = exportArticle('<p>通过 <a href="https://example.com">站点隔离</a> 实现</p>')
    const inside = exportArticle('<p>通过<a href="https://example.com"> 站点隔离 </a>实现</p>')

    expect(outside.querySelector('p')?.textContent).toBe('通过站点隔离实现')
    expect(inside.querySelector('p')?.textContent).toBe('通过站点隔离实现')
  })

  it('支持中文标点、嵌套行内标签与相邻链接边界', () => {
    const punctuation = exportArticle(
      '<p>参考 <a href="https://example.com">《架构指南》</a> 展开。</p>'
    )
    const formatted = exportArticle(
      '<p><strong>核心</strong> <a href="https://example.com"><em>架构</em></a> 展开</p>'
    )
    const adjacent = exportArticle(
      '<p><a href="https://example.com/1">站点</a> <a href="https://example.com/2">隔离</a></p>'
    )

    expect(punctuation.querySelector('p')?.textContent).toBe('参考《架构指南》展开。')
    expect(formatted.querySelector('p')?.textContent).toBe('核心架构展开')
    expect(adjacent.querySelector('p')?.textContent).toBe('站点隔离')
  })

  it('保留中英文、中文数字、英文之间以及行内代码与 NBSP 边界空格', () => {
    const cjkLatin = exportArticle('<p>基于 <a href="https://example.com">RenderingNG</a> 展开</p>')
    const cjkDigit = exportArticle('<p>第 <a href="https://example.com">2</a> 节</p>')
    const english = exportArticle('<p>See <a href="https://example.com">RenderingNG</a> docs</p>')
    const inlineCode = exportArticle(
      '<p>参考 <a href="https://example.com"><code>配置</code></a> 文件</p>'
    )
    const nbsp = exportArticle('<p><a href="https://example.com">架构</a>\u00a0展开</p>')

    expect(cjkLatin.querySelector('p')?.textContent).toBe('基于 RenderingNG 展开')
    expect(cjkDigit.querySelector('p')?.textContent).toBe('第 2 节')
    expect(english.querySelector('p')?.textContent).toBe('See RenderingNG docs')
    expect(inlineCode.querySelector('p')?.textContent).toBe('参考 配置 文件')
    expect(nbsp.querySelector('p')?.textContent).toBe('架构\u00a0展开')
  })

  it('支持中文弯引号边界去空格，且保留英文弯引号边界空格', () => {
    const chineseCurly = exportArticle(
      '<p>参考 <a href="https://example.com">\u201c架构\u201d</a> 展开</p>'
    )
    const englishPair = exportArticle(
      '<p>\u201c<a href="https://example.com">Chrome</a>\u201d \u201cdocs\u201d</p>'
    )
    const englishAround = exportArticle(
      '<p>See \u201c<a href="https://example.com">Chrome</a>\u201d docs</p>'
    )

    expect(chineseCurly.querySelector('p')?.textContent).toBe('参考\u201c架构\u201d展开')
    expect(englishPair.querySelector('p')?.textContent).toBe('\u201cChrome\u201d \u201cdocs\u201d')
    expect(englishAround.querySelector('p')?.textContent).toBe('See \u201cChrome\u201d docs')
  })

  it('不修改代码块内的空白', () => {
    const doc = exportArticle('<pre><code><a href="https://example.com">架构</a> 展开</code></pre>')

    expect(doc.querySelector('a')).toBeNull()
    expect(doc.querySelector('pre code')?.textContent).toBe('架构\u00a0展开')
  })
})

describe('buildExportHtml：首尾外边距清零', () => {
  it('清零首元素上边距和末元素下边距，保留中间段距', () => {
    const doc = exportArticle('<h2>标题</h2><p>第一段</p><p>末段</p>')
    const heading = doc.querySelector('h2') as HTMLElement | null
    const paragraphs = Array.from(doc.querySelectorAll('p')) as HTMLElement[]

    expect(heading?.style.marginTop).toBe('0px')
    expect(paragraphs[0]?.style.marginBottom).toBe('14px')
    expect(paragraphs[1]?.style.marginBottom).toBe('0px')
  })

  it('穿透首图与末尾嵌套列表清零向外边距', () => {
    const doc = exportArticle(
      '<figure><img src="https://example.com/a.png" alt="图"><figcaption>图注</figcaption></figure><ul><li>外层<ul><li>内层末项</li></ul></li></ul>'
    )
    const img = doc.querySelector('figure > img') as HTMLElement | null
    const outerList = doc.querySelector('section > ul') as HTMLElement | null
    const outerItem = outerList?.querySelector(':scope > li') as HTMLElement | null
    const innerList = outerItem?.querySelector(':scope > ul') as HTMLElement | null
    const innerItem = innerList?.querySelector(':scope > li') as HTMLElement | null

    expect(img?.style.marginTop).toBe('0px')
    expect(outerList?.style.marginBottom).toBe('0px')
    expect(outerItem?.style.marginBottom).toBe('0px')
    expect(innerList?.style.marginBottom).toBe('0px')
    expect(innerItem?.style.marginBottom).toBe('0px')
  })
})
