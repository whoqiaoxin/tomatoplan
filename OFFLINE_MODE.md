# 离线模式与可选登录说明

## 概述

番茄日程应用支持**可选登录**模式：
- **未登录状态**：所有数据仅存储在本地（AsyncStorage），完全离线可用
- **登录状态**：数据自动同步到 InsForge 云端，支持多设备同步

## 使用场景

### 未登录模式（离线优先）

- ✅ 完全离线使用，无需网络连接
- ✅ 所有数据存储在本地设备
- ✅ 快速启动，无需等待认证
- ❌ 数据无法在多设备间同步
- ❌ 更换设备或卸载应用会丢失数据

### 登录模式（云端同步）

- ✅ 数据自动同步到云端
- ✅ 支持多设备访问相同数据
- ✅ 数据备份，防止丢失
- ✅ 更换设备后数据可恢复
- ⚠️ 需要网络连接进行同步

## 数据同步逻辑

### 本地优先策略

所有操作都遵循**本地优先**原则：

1. **立即更新本地**：任何操作（添加任务、修改设置等）首先更新本地 AsyncStorage
2. **立即更新 UI**：用户看到即时反馈，无需等待网络
3. **后台同步**：如果已登录，操作成功后异步同步到云端

### 同步条件

只有在以下情况下才会同步到云端：

- ✅ 用户已登录（`authState.isAuthenticated === true`）
- ✅ 网络连接正常
- ✅ InsForge 后端可用

### 同步时机

1. **操作时同步**：添加/修改/删除任务、修改设置时自动同步
2. **启动时同步**：应用启动时，如果已登录，从云端拉取最新数据
3. **手动刷新**：下拉刷新时，如果已登录，同步所有数据

## 代码实现

### 任务同步示例

```typescript
const addTask = async (name: string, count: number) => {
  // 1. 立即更新本地
  const newTask = { id: Date.now(), name, count, status: 'pending' };
  const newTasks = [...tasks, newTask];
  await saveTasks(newTasks); // 保存到 AsyncStorage

  // 2. 如果已登录，后台同步到云端
  if (authState.isAuthenticated) {
    try {
      await taskService.createTask(newTask);
    } catch (error) {
      // 静默失败，不影响本地使用
      console.error('同步失败:', error);
    }
  }
};
```

### 设置同步示例

```typescript
const updateDeadline = async (deadline: string) => {
  // 1. 立即更新本地
  const newSettings = { ...settings, deadline };
  setSettings(newSettings);
  await settingsStorage.setSettings(newSettings);

  // 2. 如果已登录，后台同步到云端
  if (authState.isAuthenticated) {
    try {
      await scheduleService.updateProfile({ deadline });
    } catch (error) {
      console.error('同步失败:', error);
    }
  }
};
```

## 用户界面

### 主屏幕

- **未登录**：显示"登录/注册"按钮
- **已登录**：显示"✓ 已登录: [邮箱]"

### 设置页面

- **未登录状态**：
  - 显示"未登录"提示
  - 说明"数据仅存储在本地，登录后可同步到云端"
  - 提供"登录/注册"按钮

- **已登录状态**：
  - 显示"已登录: [邮箱]"
  - 说明"数据已同步到云端"
  - 提供"退出登录"按钮

## 数据迁移

### 从未登录到登录

当用户首次登录时：

1. 本地数据保持不变
2. 从云端拉取用户数据
3. 合并本地和云端数据（基于时间戳）
4. 后续操作自动同步到云端

### 从登录到登出

当用户登出时：

1. 清除认证 token
2. 保留所有本地数据
3. 停止云端同步
4. 应用继续正常使用（仅本地模式）

## 注意事项

1. **数据隔离**：不同登录账户的数据是独立的，不会混合
2. **本地数据持久化**：即使登出，本地数据仍然保留
3. **同步冲突**：基于时间戳解决，最后修改的版本优先
4. **网络异常**：如果同步失败，不影响本地功能使用

## 最佳实践

1. **首次使用**：可以先不登录，体验应用功能
2. **长期使用**：建议登录以启用云端同步和数据备份
3. **多设备**：如果需要在多个设备上使用，必须登录
4. **数据安全**：重要数据建议登录后使用，确保云端备份

