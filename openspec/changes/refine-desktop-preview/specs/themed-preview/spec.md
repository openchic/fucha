## MODIFIED Requirements

### Requirement: 页面背景

桌面仅在正文绘制背景时，固定留白和滚动条预留区露出白边。桌面预览 SHALL 将 `page.backgroundColor` 铺满整张圆角阅读页，手机预览 SHALL 在 `.article-body` 上绘制背景。两者均允许 `theme.css` 的 `& { background-color }` 覆盖。未设置背景时，正文 SHALL 透明并显示桌面阅读页或手机屏幕的浅色纸面。导出 SHALL 仅在设置 `page.backgroundColor` 或主题根规则指定背景时，才写入外层 section 的背景样式。

#### Scenario: 设置页面背景

- **WHEN** 主题设置 `page.backgroundColor`
- **THEN** 桌面阅读页包括上下固定留白和两侧滚动条预留区均显示文章背景，手机正文和导出使用同一背景色

#### Scenario: 未设置页面背景

- **WHEN** 主题省略 `page.backgroundColor` 且没有根背景规则
- **THEN** 桌面与手机预览的正文显示各自的浅色纸面，导出不写 `background-color`

#### Scenario: 主题根规则覆盖页面背景

- **WHEN** 主题同时设置 `page.backgroundColor` 和 `& { background-color }`
- **THEN** 桌面整张纸面与手机正文使用根规则的颜色，导出也使用该颜色
