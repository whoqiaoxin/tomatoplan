# 数据同步逻辑说明

## 概述

番茄日程应用采用**离线优先**的数据同步策略，确保用户在任何网络环境下都能正常使用应用，同时支持多设备间的数据同步。

## 同步架构

### 数据存储层

1. **本地存储 (AsyncStorage)**
   - 所有数据首先存储在本地
   - 提供即时响应，无需等待网络请求
   - 支持完全离线使用

2. **云端存储 (InsForge)**
   - 作为数据备份和同步中心
   - 支持多设备数据同步
   - 可选的，如果后端不可用，应用仍可正常使用

## 同步策略

### 1. 本地优先策略

所有用户操作（增删改）的执行流程：

```
用户操作
  ↓
立即更新本地 AsyncStorage
  ↓
立即更新 UI 状态（Context）
  ↓
用户看到即时反馈
  ↓
后台异步同步到云端
  ↓
成功/失败处理（静默，不阻塞用户）
```

**优势**：
- 用户体验流畅，无等待时间
- 完全支持离线使用
- 网络异常不影响核心功能

### 2. 启动同步策略

应用启动或用户登录时的同步流程：

```
应用启动/登录
  ↓
从本地加载数据（立即显示）
  ↓
检查网络连接
  ↓
从云端拉取最新数据
  ↓
合并本地和云端数据（冲突解决）
  ↓
更新本地存储和 UI
```

### 3. 冲突解决策略

当本地和云端数据存在冲突时，采用**时间戳优先**策略：

```typescript
// 合并逻辑
function mergeTasks(local: Task[], remote: Task[], lastSyncTime: number | null): Task[] {
  const merged: Task[] = [];
  const taskMap = new Map<number, Task>();

  // 1. 先添加远程任务
  remote.forEach((task) => {
    taskMap.set(task.id, task);
  });

  // 2. 合并本地任务
  local.forEach((localTask) => {
    const remoteTask = taskMap.get(localTask.id);
    if (!remoteTask) {
      // 本地新增的任务
      taskMap.set(localTask.id, localTask);
    } else {
      // 比较时间戳，保留最新的
      const localTime = localTask.updatedAt || localTask.createdAt || 0;
      const remoteTime = remoteTask.updatedAt || remoteTask.createdAt || 0;
      if (localTime > remoteTime) {
        // 本地更新，保留本地版本
        taskMap.set(localTask.id, localTask);
      }
      // 否则保留远程版本（已在 map 中）
    }
  });

  return Array.from(taskMap.values());
}
```

**规则**：
- 如果任务在本地和云端都存在，比较 `updatedAt` 时间戳
- 保留最后修改时间的版本
- 如果本地有新增任务（云端不存在），保留本地版本
- 如果云端有新增任务（本地不存在），保留云端版本

## 数据模型

### 任务 (Task)

```typescript
interface Task {
  id: number;              // 唯一标识
  name: string;            // 任务名称
  count: number;           // 番茄数
  status: 'pending' | 'completed';
  createdAt?: number;      // 创建时间戳（用于冲突解决）
  updatedAt?: number;       // 更新时间戳（用于冲突解决）
}
```

### 设置 (Settings)

```typescript
interface AppSettings {
  deadline: string;        // 截止时间 "HH:mm"
  theme: Theme;           // 主题色彩
  style: Style;           // 视觉风格
  schedule: ScheduleData; // 课表数据
}
```

## 同步状态

应用维护以下同步状态：

```typescript
type SyncStatus = 'idle' | 'syncing' | 'error';
```

- `idle`: 空闲状态，无同步操作
- `syncing`: 正在同步中
- `error`: 同步失败（但不影响本地使用）

## 错误处理

### 网络错误

当网络请求失败时：

1. **API 不存在 (404)**：
   - 静默失败，应用切换到离线模式
   - 所有数据仅存储在本地

2. **网络超时/连接失败**：
   - 记录错误状态
   - 下次启动时重试同步
   - 不影响本地功能使用

3. **认证失败 (401)**：
   - 清除本地 token
   - 跳转到登录页面
   - 保留本地数据，登录后重新同步

### 数据冲突

当检测到数据冲突时：

1. 使用时间戳比较，保留最新版本
2. 如果时间戳相同，保留本地版本（用户当前正在使用的版本）
3. 记录冲突日志（开发模式）

## 性能优化

### 1. 批量同步

- 多个操作可以批量同步，减少网络请求
- 使用队列机制，避免并发冲突

### 2. 增量同步

- 只同步变更的数据，不传输完整数据
- 使用 `lastSyncTime` 标记最后同步时间

### 3. 后台同步

- 同步操作在后台异步执行
- 不阻塞用户界面
- 使用 Promise.all 并行处理多个同步请求

## 使用示例

### 添加任务

```typescript
// 1. 立即更新本地
const newTask = { id: Date.now(), name: '新任务', count: 1, status: 'pending' };
await tasksStorage.setTasks([...tasks, newTask]);
setTasks([...tasks, newTask]); // 更新 UI

// 2. 后台同步
try {
  await taskService.createTask(newTask);
  await syncStorage.setLastSyncTime(Date.now());
} catch (error) {
  // 静默失败，不影响用户
  console.error('同步失败:', error);
}
```

### 启动同步

```typescript
// 应用启动时
useEffect(() => {
  if (isAuthenticated) {
    syncTasks(); // 从云端拉取并合并
  }
}, [isAuthenticated]);
```

## 最佳实践

1. **始终先更新本地**：确保用户看到即时反馈
2. **后台同步**：不阻塞用户操作
3. **优雅降级**：网络失败时切换到离线模式
4. **冲突解决**：基于时间戳，保证数据一致性
5. **错误处理**：静默处理错误，不打扰用户

## 未来改进

- [ ] 实现增量同步，只传输变更数据
- [ ] 添加同步队列，处理并发操作
- [ ] 实现冲突解决的用户确认机制
- [ ] 添加同步状态的可视化指示器
- [ ] 支持手动触发同步

