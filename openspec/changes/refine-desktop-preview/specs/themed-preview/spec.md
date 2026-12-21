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

### Requirement: 手机预览面板

预览态 SHALL 在复制按钮左侧提供手机预览开关。开启后正文区 SHALL 复用主题配置页的设备预览面板，工作区跟随应用外观。右上角的设备选择默认使用 iPhone 18 Pro，还可切换 iPhone 16、Pixel 7 和 Galaxy S21。缩放前的设备外框与内屏圆角分别为 52px 和 48px。文章手机预览隐藏「示例文章」标题。两种模式切换时 SHALL 跟随当前读到的内容，适应不同宽度下的换行。开关只影响预览呈现，不改变当前主题、导出与复制产物。

#### Scenario: 开关手机预览

- **WHEN** 用户点击手机预览开关
- **THEN** 正文区在桌面圆角阅读页与设备预览面板之间切换，首次打开手机预览时设备为 iPhone 18 Pro

#### Scenario: 在另一种预览中继续阅读

- **WHEN** 用户滚动到同一篇长文的某一处并切换预览模式
- **THEN** 目标预览继续显示当前读到的内容，手机预览保留所选设备
- **AND** 用户在目标预览中继续滚动再切回时，阅读位置跟随刚读到的内容

#### Scenario: 打开另一篇文章

- **WHEN** 用户切到另一篇文章
- **THEN** 两种预览模式的阅读位置从正文顶部开始

#### Scenario: 切换预览设备

- **WHEN** 用户在面板右上角选择其他设备
- **THEN** 画布宽高切到对应尺寸，正文与主题不变
