import type { StoredArticle } from '@shared/store-types'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { PageBridgeContext, type PageBridgeApi } from '@shared/pageBridge'
import Preview from '@renderer/pages/Preview'
import { DEFAULT_THEME } from '@renderer/theme/presets'
import { installFakeApi, stubThemeRecord } from '../../setup/fake-api'

const HASH = 'c'.repeat(32)

function storedArticle(): StoredArticle {
  return {
    hash: HASH,
    sourceUrl: 'https://example.com/saved',
    finalUrl: 'https://example.com/saved',
    title: '已保存的文章',
    html: '<p>已保存正文</p>',
    themeId: 'default',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    visitCount: 1,
    images: [],
  }
}

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="location">{location.pathname + location.search}</div>
}

function renderPreview(entry = `/preview?url=https%3A%2F%2Fexample.com%2Farticle`) {
  const bridge: PageBridgeApi = { setPage: vi.fn(), refreshHistory: vi.fn() }
  render(
    <PageBridgeContext.Provider value={bridge}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route
            path="/preview"
            element={
              <>
                <Preview />
                <LocationProbe />
              </>
            }
          />
          <Route path="/" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>
    </PageBridgeContext.Provider>
  )
  return bridge
}

describe('Preview 页面', () => {
  it('缺少 url 与合法 hash 时回到首页', async () => {
    renderPreview('/preview')
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/))
  })

  it('加载中展示请求态与取消按钮', async () => {
    installFakeApi({
      fetchArticle: () =>
        new Promise(() => {
          // 保持挂起以观察加载态
        }),
    })
    renderPreview()
    expect(await screen.findByText('正在请求，请稍候…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '取消' })).toBeInTheDocument()
  })

  it('抓取失败展示错误分类并可重试', async () => {
    const api = installFakeApi({
      fetchArticle: async () => ({
        ok: false as const,
        error: { kind: 'timeout' as const, message: '请求超时' },
      }),
    })
    renderPreview()

    expect(await screen.findByRole('heading', { name: '请求超时' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /重新尝试/ }))
    await waitFor(() => expect(api.fetchArticle).toHaveBeenCalledTimes(2))
  })

  it('错误态可以返回修改链接', async () => {
    installFakeApi({
      fetchArticle: async () => ({
        ok: false as const,
        error: { kind: 'network' as const, message: '断网了' },
      }),
    })
    renderPreview()

    await userEvent.click(await screen.findByRole('button', { name: '返回修改链接' }))
    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent(
        '/?url=https%3A%2F%2Fexample.com%2Farticle'
      )
    )
  })

  it('快照预览展示标题、复制与主题入口', async () => {
    const api = installFakeApi({ getArticle: async () => storedArticle() })
    renderPreview(`/preview?url=https%3A%2F%2Fexample.com%2Fsaved&hash=${HASH}`)

    expect(await screen.findByRole('heading', { name: '已保存的文章' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '复制' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '重新提取' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '手机预览' })).toBeInTheDocument()
    await waitFor(() => expect(api.touchArticle).toHaveBeenCalledWith(HASH))
    expect(api.saveArticle).not.toHaveBeenCalled()
  })

  it('桌面滚动条只响应滚动状态', async () => {
    installFakeApi({ getArticle: async () => storedArticle() })
    renderPreview(`/preview?hash=${HASH}`)

    const viewport = (await screen.findByText('已保存正文')).closest('.reading-viewport')!
    vi.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 0, 600, 400))

    fireEvent.pointerEnter(viewport, { clientX: 690, pointerType: 'mouse' })
    fireEvent.pointerMove(viewport, { clientX: 690, pointerType: 'mouse' })
    expect(viewport).not.toHaveAttribute('data-pointer-near-scrollbar')
    expect(viewport).not.toHaveAttribute('data-scrolling')

    fireEvent.scroll(viewport)
    expect(viewport).toHaveAttribute('data-scrolling')
    fireEvent(viewport, new Event('scrollend'))
    expect(viewport).not.toHaveAttribute('data-scrolling')
  })

  it('桌面预览仅移除首尾向外的段间距', async () => {
    const token = { ...DEFAULT_THEME.token, id: 'custom', name: '段落', builtin: false }
    const theme = stubThemeRecord(token, 'h2 { margin-top: 24px; } p { margin-bottom: 16px; }')
    const html = '<h2>开头</h2><p>中间段落</p><p>结尾</p>'
    installFakeApi({
      listThemes: async () => [theme],
      getArticle: async () => ({ ...storedArticle(), html, themeId: theme.id }),
    })
    renderPreview(`/preview?hash=${HASH}`)

    await screen.findByRole('button', { name: '主题：段落' })
    expect(screen.getByText('开头')).toHaveStyle({ marginTop: '0px' })
    expect(screen.getByText('中间段落')).toHaveStyle({ marginBottom: '16px' })
    expect(screen.getByText('结尾')).toHaveStyle({ marginBottom: '0px' })

    await userEvent.click(screen.getByRole('button', { name: '手机预览' }))
    expect(screen.getByText('开头')).toHaveStyle({ marginTop: '24px' })
    expect(screen.getByText('结尾')).toHaveStyle({ marginBottom: '16px' })
  })

  it('桌面主题背景铺满阅读页，手机主题背景仍作用于正文', async () => {
    const token = { ...DEFAULT_THEME.token, id: 'custom', name: '暖色', builtin: false }
    const theme = stubThemeRecord(token, '& { background-color: #faf7f2; }')
    installFakeApi({
      listThemes: async () => [theme],
      getArticle: async () => ({ ...storedArticle(), themeId: theme.id }),
    })
    renderPreview(`/preview?hash=${HASH}`)
    await screen.findByRole('button', { name: '主题：暖色' })

    const body = screen.getByText('已保存正文').closest('.article-body')
    expect(body?.closest('.reading-page-viewport')).toHaveStyle({
      backgroundColor: 'rgb(250, 247, 242)',
    })
    expect(body).toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' })

    await userEvent.click(screen.getByRole('button', { name: '手机预览' }))
    expect(screen.getByText('已保存正文').closest('.article-body')).toHaveStyle({
      backgroundColor: 'rgb(250, 247, 242)',
    })
  })

  it('桌面预览清除首图和末列表的外侧间距', async () => {
    const token = { ...DEFAULT_THEME.token, id: 'custom', name: '图文', builtin: false }
    const theme = stubThemeRecord(token, 'img { margin-top: 14px; } li { margin-bottom: 7px; }')
    const html = [
      '<figure><a href="https://example.com"><img alt="首图"></a><figcaption>题注</figcaption></figure>',
      '<ul><li>上一个列表项</li><li>外层末项<ol><li>内层末项</li></ol></li></ul>',
    ].join('')
    installFakeApi({
      listThemes: async () => [theme],
      getArticle: async () => ({ ...storedArticle(), html, themeId: theme.id }),
    })
    renderPreview(`/preview?hash=${HASH}`)
    await screen.findByRole('button', { name: '主题：图文' })

    expect(screen.getByAltText('首图')).toHaveStyle({ marginTop: '0px' })
    expect(screen.getByText('上一个列表项')).toHaveStyle({ marginBottom: '7px' })
    expect(screen.getByText('外层末项')).toHaveStyle({ marginBottom: '0px' })
    expect(screen.getByText('内层末项')).toHaveStyle({ marginBottom: '0px' })

    await userEvent.click(screen.getByRole('button', { name: '手机预览' }))
    expect(screen.getByAltText('首图')).toHaveStyle({ marginTop: '14px' })
    expect(screen.getByText('内层末项')).toHaveStyle({ marginBottom: '7px' })
  })

  it('切换主题写入文章与偏好', async () => {
    const api = installFakeApi({ getArticle: async () => storedArticle() })
    renderPreview(`/preview?url=https%3A%2F%2Fexample.com%2Fsaved&hash=${HASH}`)

    await screen.findByRole('heading', { name: '已保存的文章' })
    await userEvent.click(screen.getByRole('button', { name: '主题：雾紫' }))
    await userEvent.click(screen.getByRole('option', { name: /书卷/ }))

    await waitFor(() => expect(api.setArticleTheme).toHaveBeenCalledWith(HASH, 'shujuan'))
    expect(api.setPreference).toHaveBeenCalledWith('theme.active', 'shujuan')
  })

  it('复制成功后提示已复制', async () => {
    installFakeApi({
      getArticle: async () => storedArticle(),
      exportHtml: async () => '<section>导出</section>',
    })
    renderPreview(`/preview?url=https%3A%2F%2Fexample.com%2Fsaved&hash=${HASH}`)

    await screen.findByRole('heading', { name: '已保存的文章' })
    await userEvent.click(screen.getByRole('button', { name: '复制' }))
    expect(await screen.findByText('已复制到剪贴板')).toBeInTheDocument()
  })
})
