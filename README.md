# 🍅 番茄日程 (Tomato Plan)

一个基于番茄工作法的学生时间管理移动应用，使用 React Native + Expo 开发。

## 功能特性

- ✅ **番茄工作法时间管理**：每个番茄 = 30分钟，帮助高效管理时间
- ✅ **任务管理**：添加、完成、删除任务，支持多番茄任务
- ✅ **专注模式**：全屏番茄钟，带可视化动画和完成通知
- ✅ **课程表管理**：查看今日课程，编辑完整周课表
- ✅ **主题切换**：4种主题色彩 + 3种视觉风格
- ✅ **数据同步**：基于 InsForge 后端的云端同步，支持离线优先
- ✅ **用户认证**：登录/注册，数据云端备份

## 技术栈

- **框架**: Expo SDK 50 + React Native
- **路由**: Expo Router (文件路由)
- **状态管理**: React Context API
- **数据存储**: AsyncStorage (本地) + InsForge (云端)
- **UI组件**: React Native 核心组件 + 自定义组件
- **通知**: expo-notifications

## 项目结构

```
TomatoPlan/
├── app/                    # Expo Router 路由
│   ├── (auth)/            # 认证相关页面
│   ├── (tabs)/            # 主应用页面
│   └── schedule.tsx        # 完整课表页面
├── src/
│   ├── components/        # 可复用组件
│   ├── contexts/          # React Context
│   ├── services/          # API 服务层
│   ├── hooks/             # 自定义 Hooks
│   ├── utils/             # 工具函数
│   └── constants/         # 常量定义
└── types/                  # TypeScript 类型定义
```

## 环境设置

### 1. 安装依赖

```bash
cd TomatoPlan
npm install
```

### 2. 配置环境变量

创建 `.env` 文件（可选，如果使用 InsForge 后端）：

```env
EXPO_PUBLIC_API_BASE_URL=https://zzm7yu48.ap-southeast.insforge.app
EXPO_PUBLIC_API_KEY=your-api-key
```

### 3. 运行应用

```bash
# 启动开发服务器
npm start

# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

## InsForge 后端配置

应用使用 InsForge 作为后端服务。如果后端 API 不可用，应用会自动切换到离线模式，所有数据仅存储在本地。

### API 端点

- `POST /auth/login` - 用户登录
- `POST /auth/register` - 用户注册
- `GET /api/user/profile` - 获取用户配置
- `POST /api/user/profile` - 更新用户配置
- `GET /api/tasks` - 获取任务列表
- `POST /api/tasks` - 创建任务
- `PUT /api/tasks/:id` - 更新任务
- `DELETE /api/tasks/:id` - 删除任务
- `GET /api/schedule` - 获取课表
- `POST /api/schedule` - 更新课表

## 数据同步策略

### 离线优先策略

1. **本地优先**：所有操作先更新本地 AsyncStorage 和 UI 状态
2. **后台同步**：操作成功后，异步同步到云端
3. **冲突解决**：基于时间戳，最后修改时间优先
4. **启动同步**：应用启动时，从云端拉取最新数据并合并

### 同步流程

```
用户操作 → 更新本地状态 → 立即更新UI → 后台同步到云端
                                    ↓
                              成功/失败处理
                                    ↓
                              更新同步状态
```

## 构建应用

### 使用 EAS Build

1. 安装 EAS CLI：

```bash
npm install -g eas-cli
```

2. 登录 Expo 账户：

```bash
eas login
```

3. 配置构建：

```bash
eas build:configure
```

4. 构建 Android APK：

```bash
# 预览版
eas build -p android --profile preview

# 生产版
eas build -p android --profile production
```

## 开发说明

### 主题系统

应用支持 4 种主题色彩和 3 种视觉风格：

- **主题色彩**: 默认(红)、海洋(蓝)、森林(绿)、暗黑
- **视觉风格**: 现代圆润、8-bit 像素、快乐手绘

主题通过 `ThemeContext` 全局管理，所有组件自动响应主题变化。

### 番茄钟可视化

番茄钟使用动画实现"被咬的番茄"效果：
- 完整番茄：显示完整 🍅
- 部分番茄：通过宽度动画实现从右往左减少的效果

### 课程表编辑

用户可以在完整课表页面点击任意课程单元格进行编辑，修改后自动保存到本地和云端。

## 注意事项

1. **离线模式**：如果 InsForge 后端不可用，应用会自动切换到离线模式，所有数据仅存储在本地
2. **数据持久化**：使用 AsyncStorage 存储本地数据，应用重启后数据不会丢失
3. **通知权限**：首次使用番茄钟功能时，需要授予通知权限

## 许可证

MIT

