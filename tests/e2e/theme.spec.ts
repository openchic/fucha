import type { Locator, Page } from '@playwright/test'
import { defaultPreset } from '../../src/renderer/src/theme/presets/default'
import { expect, expectPassing, test } from './fixtures'
import { startFixtureServer } from './support/server'

async function openPreview(
  page: Page,
  article: { hash: string; title: string; html: string; themeId?: string }
): Promise<void> {
  await page.evaluate(async ({ hash, title, html, themeId }) => {
    const sourceUrl = `https://example.com/${hash}`
    await window.api.saveArticle({
      hash,
      finalUrl: sourceUrl,
      article: { title, sourceUrl, html, images: [] },
      images: [],
      themeId,
    })
    window.location.hash = `/preview?hash=${hash}`
  }, article)
  await expect(page.getByRole('heading', { name: article.title, exact: true })).toBeVisible()
}

test('主题 token、预设与 CSS 生成规则', async ({ checks }) => {
  expectPassing(await checks.run(['theme']))
})

test('同一篇文章切换桌面和手机预览时跟随当前阅读位置', async ({ page }) => {
  const html = Array.from(
    { length: 90 },
    (_, index) => `<p>第 ${index + 1} 段。${'这段文字在手机宽度下会产生更多换行。'.repeat(8)}</p>`
  ).join('')
  await openPreview(page, { hash: 'b'.repeat(32), title: '长文一', html })

  const toggle = page.getByRole('button', { name: '手机预览' })
  const desktop = page.locator('.reading-viewport')
  const phone = page
    .getByRole('region', { name: '手机预览' })
    .locator('.article-body')
    .locator('..')
  const scrollToParagraph = (viewport: Locator, index: number) =>
    viewport.evaluate((el, index) => {
      const block = el.querySelectorAll('.article-body > p')[index]!
      const rect = el.getBoundingClientRect()
      const scale = rect.height / el.clientHeight
      el.scrollTop += (block.getBoundingClientRect().top - rect.top) / scale + 1
    }, index)
  const expectParagraphAtTop = async (viewport: Locator, index: number) => {
    await expect
      .poll(() =>
        viewport.evaluate((el, index) => {
          const block = el.querySelectorAll('.article-body > p')[index]!
          return Math.abs(block.getBoundingClientRect().top - el.getBoundingClientRect().top)
        }, index)
      )
      .toBeLessThan(6)
  }

  await scrollToParagraph(desktop, 29)
  await expectParagraphAtTop(desktop, 29)

  await toggle.click()
  await expectParagraphAtTop(phone, 29)
  await page.getByRole('button', { name: /预览设备|iPhone 18 Pro/ }).click()
  await page.getByRole('option', { name: /Pixel 7/ }).click()
  await scrollToParagraph(phone, 51)
  await expectParagraphAtTop(phone, 51)

  await toggle.click()
  await expectParagraphAtTop(desktop, 51)

  const textOffset = await desktop.evaluate((el) => {
    const block = el.querySelectorAll('.article-body > p')[51]!
    const text = block.firstChild!
    const range = document.createRange()
    range.setStart(text, 85)
    range.setEnd(text, 86)
    const top = el.getBoundingClientRect().top
    el.scrollTop += range.getBoundingClientRect().top - top
    const caret = document.caretRangeFromPoint(block.getBoundingClientRect().left + 1, top + 1)
    if (caret?.startContainer !== text) throw new Error('未定位到当前段落内的文字')
    return caret.startOffset
  })
  expect(textOffset).toBeGreaterThan(0)

  await toggle.click()
  await expect(page.getByRole('button', { name: /Pixel 7/ })).toBeVisible()
  await expect
    .poll(() =>
      phone.evaluate((el, offset) => {
        const text = el.querySelectorAll('.article-body > p')[51]!.firstChild!
        const range = document.createRange()
        range.setStart(text, offset)
        range.setEnd(text, offset + 1)
        return Math.abs(range.getBoundingClientRect().top - el.getBoundingClientRect().top)
      }, textOffset)
    )
    .toBeLessThan(6)

  await openPreview(page, { hash: 'c'.repeat(32), title: '长文二', html })
  await expect.poll(() => phone.evaluate((el) => el.scrollTop)).toBe(0)
  await toggle.click()
  await expect.poll(() => desktop.evaluate((el) => el.scrollTop)).toBe(0)
})

test('自定义主题背景铺满桌面纸面并支持覆盖色与透明色', async ({ page }) => {
  const paperColor = '#f3e6cc'
  const token = {
    ...defaultPreset.token,
    id: 'paper-color',
    name: '暖色纸面',
    builtin: false,
    page: { ...defaultPreset.token.page, backgroundColor: paperColor },
  }
  const themeId = await page.evaluate(async (token) => {
    const base = await window.api.createTheme({ token, css: '' })
    await window.api.createTheme({
      token: { ...token, id: 'override-paper-color', name: '覆盖纸色' },
      css: '& { background-color: #a17f7c; }',
    })
    return base.id
  }, token)
  await page.emulateMedia({ colorScheme: 'dark' })
  await openPreview(page, {
    hash: 'd'.repeat(32),
    title: '彩色阅读页',
    html: '<p>带有主题背景的正文</p>'.repeat(100),
    themeId,
  })
  await expect(page.getByRole('button', { name: '主题：暖色纸面' })).toBeVisible()

  const article = page.locator('.article-body')
  const surface = page.locator('.reading-page-viewport')
  const paper = surface.locator('..')
  await expect(surface).toHaveCSS('background-color', 'rgb(243, 230, 204)')
  await expect(article).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  expect(
    await surface.evaluate((el) => {
      const surfaceRect = el.getBoundingClientRect()
      const paperRect = el.parentElement!.getBoundingClientRect()
      return [surfaceRect.left - paperRect.left, paperRect.right - surfaceRect.right]
    })
  ).toEqual([0, 0])
  await expect(page.locator('.reading-viewport')).toHaveCSS('scrollbar-gutter', 'stable both-edges')

  const themeButton = page.getByRole('button', { name: /^主题：/ })
  const toggle = page.getByRole('button', { name: '手机预览' })
  await themeButton.click()
  await page.getByRole('option', { name: '覆盖纸色' }).click()
  await expect(surface).toHaveCSS('background-color', 'rgb(161, 127, 124)')
  await toggle.click()
  await expect(article).toHaveCSS('background-color', 'rgb(161, 127, 124)')

  await themeButton.click()
  await page.getByRole('option', { name: '雾紫' }).click()
  await expect(article).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await toggle.click()
  await expect(surface).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(paper).toHaveCSS('background-color', 'rgb(255, 255, 255)')
})

test('桌面阅读页随应用外观切换阴影并适应固定宽度的主题', async ({ app, page }) => {
  const hash = 'a'.repeat(32)
  const token = { ...defaultPreset.token, id: 'fixed-width', name: '定宽测试', builtin: false }
  const themeId = await page.evaluate(async (token) => {
    const theme = await window.api.createTheme({ token, css: '& { width: 760px; }' })
    return theme.id
  }, token)
  await openPreview(page, { hash, title: '阅读页', html: '<p>桌面正文</p>', themeId })

  const article = page.locator('.article-body')
  const viewport = page.locator('.reading-viewport')
  const paper = page.locator('.reading-page-viewport').locator('..')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.getByRole('button', { name: '主题：定宽测试' })).toBeVisible()
  await expect(paper).toHaveCSS('box-shadow', 'none')

  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(paper).not.toHaveCSS('box-shadow', 'none')

  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.setSize(1200, 800))
  await expect(article).toHaveCSS('width', '760px')
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.setSize(1000, 700))
  await expect.poll(() => viewport.evaluate((el) => el.clientWidth)).toBeLessThan(760)
  await expect.poll(() => viewport.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
})

test('内置主题在桌面和手机预览中均不增加正文上下内边距', async ({ page }) => {
  const server = await startFixtureServer()
  try {
    await page.getByRole('textbox', { name: '文章链接' }).fill(`${server.url}/article`)
    await page.getByRole('button', { name: /生成预览/ }).click()

    const article = page.locator('.article-body')
    const phonePreview = page.getByRole('button', { name: '手机预览' })
    await expect(article).toBeVisible()
    for (const name of ['雾紫', '书卷', '青瓷']) {
      await page.getByRole('button', { name: /^主题：/ }).click()
      await page.getByRole('option', { name }).click()
      await expect(page.getByRole('button', { name: `主题：${name}` })).toBeVisible()
      await expect(article).toHaveCSS('padding', '0px 20px')

      await phonePreview.click()
      await expect(page.getByRole('region', { name: '手机预览' })).toBeVisible()
      await expect(article).toHaveCSS('padding', '0px 20px')
      await phonePreview.click()
    }
  } finally {
    await server.close()
  }
})
