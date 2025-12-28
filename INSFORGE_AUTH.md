# InsForge 认证集成说明

## API 端点

根据 [InsForge 认证架构文档](https://docs.insforge.dev/core-concepts/authentication/architecture)，应用使用以下 API 端点：

### 认证端点

| 方法 | 端点 | 用途 |
|------|------|------|
| POST | `/api/auth/users` | 注册新用户 |
| POST | `/api/auth/sessions` | 使用邮箱/密码登录 |
| GET | `/api/auth/sessions/current` | 获取当前用户（需要认证） |

### 请求/响应格式

#### 注册 (POST /api/auth/users)

**请求体：**
```json
{
  "email": "[email protected]",
  "password": "secure_password123",
  "name": "John Doe"  // 可选
}
```

**响应：**
```json
{
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "[email protected]",
      "emailVerified": true,
      "providers": [],
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z",
      "profile": {
        "name": "John Doe",
        "avatar_url": null
      },
      "metadata": {}
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "csrfToken": "5758d38259fb...",
    "requireEmailVerification": false
  },
  "error": null
}
```

#### 登录 (POST /api/auth/sessions)

**请求体：**
```json
{
  "email": "[email protected]",
  "password": "secure_password123"
}
```

**响应：**
```json
{
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "[email protected]",
      "emailVerified": true,
      "providers": [],
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z",
      "profile": {
        "name": "John Doe",
        "avatar_url": null
      },
      "metadata": {}
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "csrfToken": "5758d38259fb..."
  },
  "error": null
}
```

#### 获取当前用户 (GET /api/auth/sessions/current)

**请求头：**
```
Authorization: Bearer <accessToken>
```

**响应：**
```json
{
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "[email protected]",
      "emailVerified": true,
      "providers": [],
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z",
      "profile": {
        "name": "John Doe",
        "avatar_url": null
      },
      "metadata": {}
    }
  },
  "error": null
}
```

### 错误响应格式

```json
{
  "data": null,
  "error": {
    "statusCode": 401,
    "error": "INVALID_CREDENTIALS",
    "message": "Invalid login credentials",
    "nextActions": "Check email and password"
  }
}
```

## JWT Token

- **格式**: JWT with HS256 签名
- **有效期**: 7 天（用户 token）
- **存储**: 使用 AsyncStorage 存储在本地
- **使用**: 在请求头中作为 `Authorization: Bearer <token>` 发送

## 实现细节

### 1. 认证服务 (`authService.ts`)

- `register()`: 调用 `/api/auth/users` 注册新用户
- `login()`: 调用 `/api/auth/sessions` 登录
- `getCurrentUser()`: 调用 `/api/auth/sessions/current` 验证并获取当前用户
- `logout()`: 清除本地存储的 token 和用户信息（stateless JWT，无需服务器端登出）

### 2. 认证上下文 (`AuthContext.tsx`)

- 管理全局认证状态
- 提供 `login`、`register`、`logout` 方法
- 自动验证 token 有效性
- 处理 token 过期（401 错误）

### 3. API 客户端 (`api.ts`)

- 自动在请求头中添加 `Authorization: Bearer <token>`
- 处理 401 错误，自动清除过期 token
- 处理 InsForge 的错误响应格式

## 安全特性

根据 [InsForge 认证架构](https://docs.insforge.dev/core-concepts/authentication/architecture)：

- ✅ **JWT 签名**: HMAC-SHA256
- ✅ **密码哈希**: bcryptjs (10 rounds)
- ✅ **Stateless Auth**: 无服务器端会话存储
- ✅ **Token 过期**: 7 天有效期
- ✅ **HTTPS**: 生产环境必须使用 HTTPS

## 参考文档

- [InsForge 认证架构](https://docs.insforge.dev/core-concepts/authentication/architecture)
- [InsForge 认证 SDK](https://docs.insforge.dev/core-concepts/authentication/sdk)

