## Why

现有 macOS Universal 安装包同时携带两种 CPU 架构，用户每次只运行其中一种。三端还分发了未使用的语言资源和已编入页面的前端依赖。

## What Changes

- **BREAKING** 新版本分别提供 Apple Silicon 和 Intel 下载，替换单个通用 DMG 和对应目录键，保留历史记录。
- 沿用 Electron，缩减运行时依赖，中文资源统一使用简体中文，保留英文资源、文章处理与复制功能。
- macOS 各语言资源统一使用中文应用名，打包命令表区分当前架构和双架构分包。
- 两个 macOS 安装包均通过签名、公证和校验后，连同 Windows 与 Linux 产物一起发布。

## Capabilities

### New Capabilities

- `installer-distribution` 规定分架构下载、历史版本兼容和安装内容。

### Modified Capabilities

无。

## Impact

涉及 electron-builder 配置、依赖清单、发布脚本与工作流、安装说明及自动化测试。读取新版本资产的客户端需要识别两个 macOS 键。
