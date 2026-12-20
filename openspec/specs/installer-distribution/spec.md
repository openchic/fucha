# installer-distribution Specification

## Purpose

让用户按设备处理器选择较小的安装包，同时保持对已有下载记录的支持，并保证新版本发布前每个受支持平台都有可校验的安装文件。

## Requirements

### Requirement: 分架构发布

新版本 SHALL 提供 Apple Silicon 和 Intel 各自签名、公证和装订的 macOS DMG，保留 Windows x64 和 Linux x64 安装包。

#### Scenario: 发布完整版本

- **WHEN** 四个安装包均已通过校验
- **THEN** 发布目录按 macos_arm64、macos_x64、windows、linux 记录文件名、大小和 SHA-256，下载列表按芯片区分 macOS 两个包

#### Scenario: 缺少任一架构

- **WHEN** 某个 macOS 包缺失、架构不符或签名公证失败
- **THEN** 发布流程在创建版本提交和标签前停止，通用包不能替代缺失的架构

#### Scenario: 沿用历史记录

- **WHEN** 历史版本只提供 macos 通用安装包和 Windows、Linux 安装包
- **THEN** 发布流程保留原有文件名和校验值，仍能生成历史版本下载链接

### Requirement: 安装内容精简

应用 SHALL 只分发简体中文和英文 Electron 语言资源，保留主进程运行依赖，避免把已编入页面的库作为独立运行依赖再次分发。

#### Scenario: macOS 各语言使用中文应用名

- **WHEN** macOS 按系统语言读取应用名称或回退到默认语言
- **THEN** 正式版显示「浮槎」，开发版显示「浮槎 Dev」，应用包文件名均为 `fucha.app`

#### Scenario: 安装后使用

- **WHEN** 用户启动正式版或开发版
- **THEN** 应用保留相应版本的中文显示名，可以提取文章、预览主题和复制公众号富文本
