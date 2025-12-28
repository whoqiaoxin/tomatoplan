# 故障排除指南

## Windows 上的 `node:sea` 目录错误

### 问题描述

在 Windows 上运行 `npx expo start` 时，可能会遇到以下错误：

```
Error: ENOENT: no such file or directory, mkdir 'E:\...\TomatoPlan\.expo\metro\externals\node:sea'
```

这是因为 Expo CLI 试图创建一个包含冒号 (`:`) 的目录名，而 Windows 文件系统不允许在文件名中使用冒号。

### 解决方案

#### 方案 1：使用 WSL（推荐）

如果你安装了 Windows Subsystem for Linux (WSL)，可以在 WSL 中运行项目：

```bash
# 在 WSL 中
cd /mnt/e/Cursor/plan/TomatoPlan
npm install
npx expo start
```

#### 方案 2：使用 Git Bash

在 Git Bash 中运行（而不是 PowerShell 或 CMD）：

```bash
cd /e/Cursor/plan/TomatoPlan
npm install
npx expo start
```

#### 方案 3：手动创建目录并重命名

1. 手动创建目录结构：
```powershell
New-Item -ItemType Directory -Force -Path ".expo\metro\externals\node_sea"
```

2. 修改 Expo CLI 源码（临时方案）：
   - 找到 `node_modules/@expo/cli/src/start/server/metro/externals.ts`
   - 将 `node:sea` 替换为 `node_sea`
   - 重新构建或使用 patch-package 创建补丁

#### 方案 4：使用 Expo Go（最简单）

如果只是想测试应用，可以使用 Expo Go：

```bash
npx expo start --go
```

然后在手机上安装 Expo Go 应用，扫描二维码即可运行。

#### 方案 5：降级 Expo CLI

如果以上方案都不行，可以尝试使用旧版本的 Expo CLI：

```bash
npm install -g @expo/cli@0.16.0
```

### 临时解决方案

如果急需运行项目，可以：

1. 使用 Web 版本（不受此问题影响）：
```bash
npx expo start --web
```

2. 或者使用隧道模式：
```bash
npx expo start --tunnel
```

### 报告问题

这是 Expo CLI 的一个已知 bug。如果遇到此问题，建议：

1. 在 [Expo GitHub Issues](https://github.com/expo/expo/issues) 搜索相关问题
2. 如果问题未解决，创建新的 issue 报告

### 相关链接

- [Expo GitHub](https://github.com/expo/expo)
- [Expo 文档](https://docs.expo.dev/)
- [Windows 开发环境设置](https://docs.expo.dev/workflow/windows/)

