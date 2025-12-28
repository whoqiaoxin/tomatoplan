# 项目设置指南

## 快速开始

### 1. 安装依赖

```bash
cd TomatoPlan
npm install
```

**注意**：如果遇到 TypeScript 错误提示找不到模块，这是正常的，因为依赖还没有安装。运行 `npm install` 后错误会自动消失。

### 2. 配置环境变量（可选）

如果需要使用 InsForge 后端同步功能：

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，填入你的 API 配置
EXPO_PUBLIC_API_BASE_URL=https://zzm7yu48.ap-southeast.insforge.app
EXPO_PUBLIC_API_KEY=your-api-key-here
```

**注意**：如果不配置环境变量，应用会自动切换到离线模式，所有数据仅存储在本地。

### 3. 启动开发服务器

```bash
npm start
```

然后按以下键选择平台：
- `a` - Android
- `i` - iOS  
- `w` - Web

或者直接运行：

```bash
# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

## 常见问题

### TypeScript 错误：找不到模块

**问题**：IDE 显示找不到 `react`、`react-native` 等模块。

**解决方案**：
1. 确保已运行 `npm install`
2. 重启 IDE/编辑器
3. 如果使用 VS Code，运行 "TypeScript: Restart TS Server"

### tsconfig.json 错误：找不到 expo/tsconfig.base

**问题**：TypeScript 配置找不到 Expo 基础配置。

**解决方案**：
1. 确保已安装 Expo：`npm install expo`
2. 运行 `npx expo install --fix` 修复依赖版本
3. 如果问题仍然存在，删除 `node_modules` 和 `package-lock.json`，然后重新安装

### 模块解析错误：@/ 路径别名

**问题**：无法解析 `@/` 路径别名。

**解决方案**：
1. 确保 `babel.config.js` 中配置了 `babel-plugin-module-resolver`
2. 运行 `npm install babel-plugin-module-resolver --save-dev`
3. 重启开发服务器

### 通知权限问题

**问题**：番茄钟完成时没有收到通知。

**解决方案**：
1. 确保已安装 `expo-notifications`
2. 在设备设置中授予应用通知权限
3. 首次使用时，应用会请求通知权限

## 开发环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0
- Expo CLI（通过 `npm install -g expo-cli` 或使用 npx）

## 下一步

安装依赖后，请查看 [README.md](./README.md) 了解项目详细信息和功能说明。

