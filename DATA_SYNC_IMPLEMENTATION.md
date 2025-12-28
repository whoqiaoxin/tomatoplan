# 数据同步实现说明

## 概述

已实现完整的数据同步功能，支持将用户的待办数据、课程表、突出显示课程、界面颜色等信息同步到 InsForge 后端，并在新设备登录时自动同步数据。

## 数据库表结构

### 1. tasks 表

存储用户的任务数据。

```sql
CREATE TABLE tasks (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  count INTEGER NOT NULL CHECK (count >= 1 AND count <= 10),
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, id)
);
```

**字段说明：**
- `id`: 任务 ID（自增）
- `user_id`: 用户 ID（从 JWT token 中获取）
- `name`: 任务名称
- `count`: 番茄数（1-10）
- `status`: 任务状态（'pending' 或 'completed'）
- `created_at`: 创建时间
- `updated_at`: 更新时间

### 2. user_settings 表

存储用户的设置数据。

```sql
CREATE TABLE user_settings (
  user_id TEXT PRIMARY KEY,
  deadline TEXT DEFAULT '21:30',
  theme TEXT DEFAULT 'default' CHECK (theme IN ('default', 'ocean', 'forest', 'dark')),
  style TEXT DEFAULT 'modern' CHECK (style IN ('modern', 'pixel', 'sketch')),
  schedule JSONB DEFAULT '[]'::jsonb,
  highlighted_subjects JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**字段说明：**
- `user_id`: 用户 ID（主键）
- `deadline`: 截止时间（格式：'HH:mm'）
- `theme`: 主题颜色（'default', 'ocean', 'forest', 'dark'）
- `style`: 界面风格（'modern', 'pixel', 'sketch'）
- `schedule`: 课程表（JSONB 格式，8行 x 5列的二维数组）
- `highlighted_subjects`: 突出显示的课程列表（JSONB 格式，字符串数组）

## API 端点

### 任务相关

使用 PostgREST API：

- **获取任务**: `GET /rest/v1/tasks?user_id=eq.{userId}&order=updated_at.desc`
- **创建任务**: `POST /rest/v1/tasks`
- **更新任务**: `PATCH /rest/v1/tasks?id=eq.{id}&user_id=eq.{userId}`
- **删除任务**: `DELETE /rest/v1/tasks?id=eq.{id}&user_id=eq.{userId}`
- **批量同步**: `POST /rest/v1/tasks` (使用 upsert)

### 设置相关

使用 PostgREST API：

- **获取设置**: `GET /rest/v1/user_settings?user_id=eq.{userId}`
- **更新设置**: `POST /rest/v1/user_settings` (使用 upsert)

## 数据同步流程

### 1. 登录时同步

当用户登录成功后，自动触发数据同步：

```typescript
// SettingsContext.tsx
useEffect(() => {
  if (authState.isAuthenticated && !authState.isLoading) {
    syncSettings();
  }
}, [authState.isAuthenticated, authState.isLoading]);

// TasksContext.tsx
useEffect(() => {
  if (authState.isAuthenticated && !authState.isLoading) {
    syncTasks();
  }
}, [authState.isAuthenticated, authState.isLoading]);
```

**同步步骤：**

1. **从云端拉取数据**：获取云端的最新数据
2. **合并本地和云端数据**：
   - 任务：基于 `updatedAt` 时间戳，保留最新的版本
   - 设置：云端数据优先，但保留本地未同步的更改
3. **更新本地存储**：将合并后的数据保存到 AsyncStorage
4. **同步到云端**：将合并后的数据上传到云端（确保云端有最新数据）

### 2. 操作时同步

当用户进行操作（添加/修改/删除任务、修改设置）时：

1. **立即更新本地**：更新 AsyncStorage 和 UI 状态
2. **后台同步到云端**：如果已登录，异步同步到云端

```typescript
// 示例：添加任务
const addTask = async (name: string, count: number) => {
  // 1. 立即更新本地
  const newTask = { id: Date.now(), name, count, status: 'pending' };
  const newTasks = [...tasks, newTask];
  await saveTasks(newTasks);

  // 2. 如果已登录，后台同步到云端
  if (authState.isAuthenticated) {
    try {
      await taskService.createTask(newTask);
    } catch (error) {
      console.error('同步任务失败:', error);
    }
  }
};
```

### 3. 冲突解决策略

**任务冲突解决：**
- 基于 `updatedAt` 时间戳
- 保留最后修改的版本
- 如果本地任务在云端不存在，保留本地任务
- 如果云端任务在本地不存在，添加云端任务

**设置冲突解决：**
- 登录时：云端数据优先
- 操作时：本地更改优先，然后同步到云端

## 安全特性

### Row Level Security (RLS)

所有表都启用了 RLS，确保用户只能访问自己的数据：

```sql
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
```

**RLS 策略：**
- 用户只能查看、插入、更新、删除自己的数据
- 使用 JWT token 中的 `user_id` 进行验证

### 认证

- 所有数据库操作都需要有效的 JWT token
- Token 在请求头中作为 `Authorization: Bearer <token>` 发送
- PostgREST API 还需要 `apikey` header

## 离线支持

应用支持完全离线使用：

- **未登录状态**：所有数据仅存储在本地（AsyncStorage）
- **登录状态**：数据自动同步到云端，支持多设备同步
- **网络异常**：操作仍然可以正常进行，数据保存在本地，网络恢复后自动同步

## 使用示例

### 在新设备登录

1. 用户在新设备上登录
2. 应用自动从云端拉取数据
3. 合并本地和云端数据
4. 更新本地存储和 UI
5. 用户看到所有数据已同步

### 多设备同步

1. 用户在设备 A 上添加任务
2. 任务立即保存到本地和云端
3. 用户在设备 B 上登录或刷新
4. 设备 B 自动拉取最新数据
5. 两个设备的数据保持一致

## 注意事项

1. **数据格式转换**：
   - 数据库使用 `created_at` 和 `updated_at`（ISO 字符串）
   - 应用使用 `createdAt` 和 `updatedAt`（时间戳）
   - 服务层负责格式转换

2. **批量同步**：
   - 使用 PostgREST 的 upsert 功能（`Prefer: resolution=merge-duplicates`）
   - 如果任务已存在，则更新；否则插入

3. **错误处理**：
   - 网络错误不会阻塞用户操作
   - 所有错误都会记录到控制台
   - 同步失败不会影响本地数据

4. **性能优化**：
   - 使用索引提高查询性能
   - 按 `updated_at` 降序排序，优先显示最新数据

## 测试建议

1. **登录测试**：
   - 在新设备上登录，验证数据是否正确同步
   - 检查任务、设置、课程表是否都正确加载

2. **同步测试**：
   - 在一个设备上修改数据
   - 在另一个设备上刷新，验证数据是否同步

3. **离线测试**：
   - 断开网络，验证应用是否仍可正常使用
   - 重新连接网络，验证数据是否自动同步

4. **冲突测试**：
   - 在两个设备上同时修改同一任务
   - 验证冲突解决策略是否正确工作

