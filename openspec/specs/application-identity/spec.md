# application-identity Specification

## Purpose

定义正式版和开发版的应用标识。分发文件、应用包和主可执行文件使用稳定的 ASCII 名称，系统和应用界面使用中文品牌名，并通过「Dev」区分开发版。

## Requirements

### Requirement: 应用文件名与显示名分离

正式版与单独打包的开发版 SHALL 使用 `fucha` 作为应用包名和主可执行文件名；分发文件 SHALL 使用 `fucha` 作为文件名前缀。正式版用户可见显示名 SHALL 为「浮槎」；开发版显示名 SHALL 为「浮槎 Dev」，且 `Dev` SHALL 作为开发构建标识。此命名 SHALL 一致应用于 macOS 打包应用的 Dock、Finder、安装器、应用菜单、菜单栏图标提示与 About 面板。开发版 SHALL 保留独立的 Bundle ID `com.ls63cc.fucha.dev` 和数据目录 `fucha-dev`。

macOS 应用包目录名 SHALL 为 `fucha.app`，主可执行文件 SHALL 为 `fucha`。基础 `CFBundleDisplayName` SHALL 为 `fucha`，与应用包文件名去掉扩展名后的值一致。基础 `CFBundleName` SHALL 跟随产品名，随包的每种语言 `InfoPlist.strings` SHALL 为 `CFBundleDisplayName` 与 `CFBundleName` 提供中文产品名。基础 `CFBundleDisplayName` 使用中文时，与 `fucha.app` 的文件名不匹配，macOS 回退到文件名，正式版的 Dock 标签因此显示 `fucha`。

Windows 与 Linux SHALL 继续以 electron-builder 的 `productName` 显示产品名，以 `executableName` 命名主程序，并以 `fucha` 命名分发文件。Windows 快捷方式和卸载显示名、Linux 桌面入口名称 SHALL 分别跟随正式版「浮槎」与开发版「浮槎 Dev」。

#### Scenario: macOS 文件名与 Dock 显示名

- **WHEN** 用户启动 macOS 正式版或单独打包的开发版
- **THEN** 应用包目录和主可执行文件名为 `fucha`，正式版 Dock 与 Finder 显示「浮槎」、开发版显示「浮槎 Dev」

#### Scenario: macOS 开发版本地化资源隔离

- **WHEN** 开发版继承正式版配置时，合并的资源列表包含相同目标目录，导致中文显示名被随机覆盖
- **THEN** 两个版本 SHALL 分别使用独立的本地化资源列表，每个目标目录只写入一次，开发版的显示名 SHALL 为「浮槎 Dev」

#### Scenario: electron-vite 开发窗口标识

- **WHEN** 用户通过 `pnpm dev` 启动应用
- **THEN** 应用窗口、原生 About 面板和托盘提示显示「浮槎 Dev」；本地开发的 About 图标与 macOS Dock、Finder 及原生应用菜单沿用 Electron 运行时图标与名称

#### Scenario: Spotlight 显示中文应用名

- **WHEN** 用户在 macOS Spotlight 搜索应用
- **THEN** 应用结果显示中文产品名，不同时出现 `fucha` 与中文名两个应用结果；磁盘上的应用包仍名为 `fucha.app`

#### Scenario: 开发版保持数据隔离

- **WHEN** 正式版与开发版使用相同的应用显示名
- **THEN** 两者仍通过各自的 Bundle ID 与数据目录隔离，且不互相覆盖本地数据

#### Scenario: 安装器和应用界面使用中文

- **WHEN** 用户在受支持的平台安装或打开应用
- **THEN** 正式版安装器、应用菜单与 About 面板显示「浮槎」，开发版对应位置显示「浮槎 Dev」，分发文件仍以 `fucha` 开头
