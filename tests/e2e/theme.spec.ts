import { expect, expectPassing, test } from './fixtures'
import { startFixtureServer } from './support/server'

test('主题 token、预设与 CSS 生成规则', async ({ checks }) => {
  expectPassing(await checks.run(['theme']))
})

test('内置主题预览不添加页面内边距', async ({ page }) => {
  const server = await startFixtureServer()
  try {
    await page.getByRole('textbox', { name: '文章链接' }).fill(`${server.url}/article`)
    await page.getByRole('button', { name: /生成预览/ }).click()

    const article = page.locator('.article-body')
    await expect(article).toBeVisible()
    for (const name of ['雾紫', '书卷', '青瓷']) {
      await page.getByRole('button', { name: /^主题：/ }).click()
      await page.getByRole('option', { name }).click()
      await expect(page.getByRole('button', { name: `主题：${name}` })).toBeVisible()
      await expect(article).toHaveCSS('padding-top', '0px')
      await expect(article).toHaveCSS('padding-bottom', '0px')
      await expect(article).toHaveCSS('padding-left', '20px')
      await expect(article).toHaveCSS('padding-right', '20px')
    }
  } finally {
    await server.close()
  }
})
