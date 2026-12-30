# 浮槎宣传片

`Fucha` 为 30 秒、1920 × 1080、60 fps 的中文宣传片。`Cover` 为独立的 16:9 封面。视频工程使用自己的 npm 锁文件，以下命令都在 `promo/` 下执行。

```sh
npm ci
npm run dev
npm run lint
npm run render
npm run cover
```

首次导出时 Remotion 会下载渲染浏览器。输出文件为 `out/fucha-promo.mp4` 和 `out/cover.png`。默认覆盖上一次导出，产物不随 Git 跟踪。成片在 macOS 上使用宋体和苹方，其他系统渲染时应检查替代字体与换行。

## 剪辑

在 Studio 中打开 `Fucha`，选择对应片段调整标题与时长。镜头交接和几何动画由代码逐帧计算，调整时长后需要检查相邻片段和音效位置。「生成预览」和「手机预览」各有 12 帧淡出，与下一镜头分轨放置，避免 Studio 报同轨重叠。

| 时间     | 镜头                                    | 来源              |
| -------- | --------------------------------------- | ----------------- |
| 0–3 秒   | 还在为公众号排版发愁吗？                | `src/Opening.tsx` |
| 3–6 秒   | 粘贴文章链接 → 点击「生成预览」         | `src/Opening.tsx` |
| 6–11 秒  | 浮槎帮你排好整篇文章 → 自动适配不同屏幕 | `src/Preview.tsx` |
| 11–17 秒 | 为文章挑个合适的主题                    | `src/Preview.tsx` |
| 17–21 秒 | 发布前，预览手机排版                    | `src/Preview.tsx` |
| 21–26 秒 | 一键复制 → 粘贴到微信公众号编辑器       | `src/Closing.tsx` |
| 26–30 秒 | 一条链接，一键排版。下载浮槎            | `src/Closing.tsx` |

`src/Composition.tsx` 管理七段镜头、配乐与点击声。输入框状态、主题整页切换和复制反馈分别在 `Opening`、`Preview` 和 `Closing` 中调整。`src/Landscape.tsx` 同时绘制动态背景和文章插图，`RIPPLES` 从同一组水纹计算片尾动画起点。封面编排位于 `src/Closing.tsx` 的 `Poster`。

标题和辅助文字共用 `src/Artwork.tsx` 中的 `Title` 与 `LABEL_STYLE`。`ACTION_TOP` 与 `ACTION_PANEL_TOP` 分别控制片头和工具特写的标题与操作区位置，`PAGE_TITLE_TOP` 用于网页对比、双端预览和公众号编辑器，`SIDE_TITLE` 用于两段手机画面。调整标题时先检查对应镜头的文字位置，保留应用截图的原始排版。

## 素材

- 浮槎界面截图来自使用独立数据目录的隐藏 Electron 测试窗口。桌面素材使用浅色外观、收起的侧栏和两倍像素密度。输入页视口为 1000 × 800，`entry-{empty,filled,hover,pressed}.png` 均截取 (162, 354) 起始的 676 × 56 区域。正文页为 1000 × 960，完整保留图注。
- Electron 页面截图不含系统窗口按钮。`src/Artwork.tsx` 中的 `DesktopWindow` 根据 macOS 开发版窗口的位置与尺寸补绘按钮。替换为含原生按钮的截图时，应移除这层绘制。
- 第 9–21 秒和封面使用 `public/mobile-{violet,paper,jade}.png`。从主题设置的「另存为」进入内置示例，预览设备选 iPhone 18 Pro，固定时间为 21:03。以 410 × 882 原尺寸展示机身，左右各留 4 像素、上下各留 2 像素，按三倍像素密度截取 1254 × 2658 透明背景图，保留侧键。正文滚动量为雾紫 14⅔ 像素、书卷和青瓷 18⅔ 像素。书卷行距较大，图注位于首屏下方。
- 复制前后的 `toolbar-ready.png` 和 `toolbar-copied.png` 均以四倍像素密度截取 (664, 10) 起始的 320 × 40 区域。两张图的复制图标中心均为 (856, 80)，与右侧主题名垂直居中。
- `web-original.png` 使用浏览器在 1000 × 960 视口渲染同一份示例 HTML，不加载浮槎主题。对比镜头右侧为浮槎的雾紫预览。片尾下载地址指向 [GitHub 发布列表](https://github.com/openchic/fucha/releases)。
- 示例链接为演示占位地址。所有稿件统一取自主题设置 `SamplePreview` 的《滕王阁序》，从题名保留至「图 1 · 秋水长天」。桌面稿用 `<header>` 包含题名和署名，保留原文的 h2、h3、引文和脚注上标。换稿时逐段对照两端文字并检查同主题字号、字重、行高及颜色。图标来自 `build/macos-icon.svg`。
- `wechat-editor.png` 是提供的公众号编辑器截图。镜头预先填入题名和作者，再在正文区展示青瓷导出的排版素材 `wechat-body.png`。正文从「洪都胜地」开始，去掉已在标题栏和作者栏展示的信息。正文截图为 1156 × 1578，插图起点为 (0, 951)，尺寸为 1156 × 506。换稿时同步核对标题计数、正文起点和插图的转场位置。
- `river.wav` 和 `tap.wav` 由 Sound 为本片生成。配乐在时间轴上按 0.96 倍速播放并在片尾淡出，六处音效对应粘贴链接、点击生成、两次换主题、复制和粘贴正文。`tapAt` 按点击音效约 145 ms 的前导静音倒推起点，替换素材时应重新测量。

## 更新示例插图

应用内的 `autumn-river.svg` 是 `RiverIllustration` 的静态版本。它截取第 1.5 秒背景的中部，保持 640 × 280 的尺寸。改动山水后，在 `promo/` 目录运行以下命令，再从应用重新采集桌面、手机、网页和公众号画面。复核第 26 秒插图放大至全屏时的衔接。

```sh
npx --no-install esbuild src/Landscape.tsx --bundle --platform=node --packages=external --jsx=automatic --outfile=out/landscape.cjs
node <<'NODE'
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const { RiverIllustration } = require('./out/landscape.cjs')
const svg = renderToStaticMarkup(createElement(RiverIllustration))
  .replace(/(\d+\.\d{2})\d+/g, '$1')
  .replace(/><\/(path|stop|ellipse|circle)>/g, '/>')
  .replaceAll('><', '>\n<')
require('node:fs').writeFileSync('../src/renderer/src/pages/Settings/Themes/autumn-river.svg', svg + '\n')
NODE
```

## 网页播放

本次交付版还用 FFmpeg 将 MP4 索引移至文件开头，并把 48 kHz AAC 尾包的时长限制在第 1,440,000 个采样点。若重新导出同规格的 30 秒视频，可用以下命令生成独立的精确时长版本。该步骤只改封装，保留原始音视频编码。

```sh
ffmpeg -i out/fucha-promo.mp4 -map 0 -c copy -bsf:a 'setts=duration=min(DURATION\,1440000-PTS)' -movflags +faststart out/web.mp4
```
