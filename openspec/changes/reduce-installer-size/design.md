## Context

正式发布通过三个平台的 Artifact ID 收集产物，版本提交在核验后生成。历史目录已记录 Universal 文件名和校验值。Vite 已将页面依赖打包，主进程只外部引用 @electron-toolkit/utils。

## Goals / Non-Goals

减少每位用户的下载量，保留现有窗口、数据库、剪贴板和审批流程。不重写历史版本，不迁移框架，不增加自动更新。

## Decisions

- 复用一个 macOS 任务，同时指定 arm64 和 x64，无需再增加一组工作流输出。用 lipo 核对每个应用主程序，再逐包验签、公证和装订，两个 DMG 放在同一 Artifact 中。
- 新目录使用 macos_arm64 和 macos_x64。只有读取旧记录时接受完整的 Universal 组合，避免把缺包误判为成功。
- `electronLanguages` 指定 `zh-CN` 和 `en`。electron-builder 匹配时会统一连字符与下划线，因而能同时保留 macOS 的 `zh_CN` 和其他平台的 `zh-CN`。
- macOS 保留 `fucha.app` 文件名和基础显示名 `fucha`，所有语言的 `InfoPlist.strings` 都提供「浮槎」或「浮槎 Dev」。`zh_TW` 复用 `zh_CN` 的名称资源，`en_GB` 复用 `en` 的名称资源。
- 仅页面使用的库归入构建依赖，移除未调用的更新与预加载库，保留主进程外部依赖和许可证。

## Risks / Trade-offs

两个安装包需要分别公证，下载者需要区分芯片。用明确的架构名称和发布前校验降低误选风险。首次正式打包时还需按架构检查本地化、安装体积和签名。
