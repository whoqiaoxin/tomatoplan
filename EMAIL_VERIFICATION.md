# 邮箱验证功能说明

## 功能概述

应用已集成 InsForge 的邮箱验证功能。用户在注册或登录时，如果邮箱未验证，系统会自动跳转到验证页面。

## 重要说明

根据 [InsForge SDK 文档](https://docs.insforge.dev/core-concepts/authentication/sdk)：

- ✅ `signUp()` 返回 `requireEmailVerification: boolean` 字段
- ✅ `signUp()` 和 `signInWithPassword()` 返回的 `user` 对象包含 `emailVerified: boolean` 字段
- ❌ **SDK 中没有提供 `verifyEmail()` 或 `resendVerificationCode()` 方法**
- ❌ **API 端点表中没有列出邮箱验证相关的端点**

这意味着：
1. **验证码在注册时自动发送**：当 `requireEmailVerification: true` 时，InsForge 会在注册时自动发送验证码到用户邮箱
2. **验证方式可能不同**：邮箱验证可能通过以下方式之一完成：
   - 邮件中的验证链接（点击链接完成验证）
   - 验证码输入（但需要通过其他端点或配置）
   - 后端自动验证（某些情况下）

## 当前实现

### 注册流程

1. 用户填写注册信息（邮箱、密码、姓名）
2. 点击"注册"按钮
3. 系统调用 `POST /api/auth/users` 创建账户
4. InsForge 自动发送验证码到用户邮箱（如果 `requireEmailVerification: true`）
5. 如果 `requireEmailVerification: true` 或 `emailVerified: false`：
   - 跳转到验证码输入页面
   - 显示用户邮箱地址
6. 用户输入验证码
7. 系统尝试调用验证端点（多个可能的端点）
8. 验证成功后，进入主应用

### 登录流程

1. 用户输入邮箱和密码
2. 点击"登录"按钮
3. 系统调用 `POST /api/auth/sessions` 登录
4. 如果返回 403 或错误消息包含 "verification"：
   - 跳转到验证码输入页面
   - 显示用户邮箱地址
   - 尝试自动重新发送验证码（如果支持）
5. 用户输入验证码完成验证
6. 验证成功后，进入主应用

## API 端点尝试

由于 InsForge SDK 文档中没有明确说明邮箱验证端点，代码会尝试以下可能的端点：

### 验证邮箱验证码

尝试的端点：
- `POST /api/auth/verify-email`
- `POST /api/auth/email/verify`
- `POST /api/auth/verify`
- `POST /api/auth/email-verification`

请求体格式：
```json
{
  "code": "123456"
}
```

或
```json
{
  "verificationCode": "123456"
}
```

### 重新发送验证码

尝试的端点：
- `POST /api/auth/resend-verification`
- `POST /api/auth/email/resend`
- `POST /api/auth/resend-verification-code`
- `POST /api/auth/email-verification/resend`
- `POST /api/auth/users/resend-verification`

**注意**：如果所有端点都返回 404，说明 InsForge 可能不支持重新发送验证码。在这种情况下：
- 不会显示错误提示
- 会提示用户验证码已在注册时发送，请检查邮箱

## 错误处理

### 验证失败

如果所有验证端点都返回 404：
- 显示错误："验证失败：无法找到正确的 API 端点"
- 建议用户检查 InsForge 后端配置

如果验证码错误：
- 显示错误消息（从 API 响应中提取）
- 允许用户重新输入

### 重新发送失败

如果所有重新发送端点都返回 404：
- **不显示错误**（因为可能不支持此功能）
- 提示用户："验证码已在注册时发送到您的邮箱，请检查邮箱收件箱"

## 用户界面

验证页面 (`app/(auth)/verify-email.tsx`) 提供：

1. **邮箱显示**：显示需要验证的邮箱地址
2. **验证码输入**：6 位数字验证码输入框
3. **验证按钮**：提交验证码
4. **重新发送按钮**：尝试重新发送验证码（如果支持）
5. **返回按钮**：返回登录/注册页面

## 已知限制

1. **端点未知**：InsForge SDK 文档中没有明确说明邮箱验证端点
2. **重新发送可能不支持**：所有重新发送端点可能都不可用
3. **验证方式不确定**：可能需要通过邮件链接而非验证码完成验证

## 建议

如果遇到验证问题：

1. **检查后端配置**：
   - 确认 InsForge 后端已启用邮箱验证功能
   - 检查邮件服务配置是否正确

2. **联系 InsForge 支持**：
   - 获取正确的邮箱验证端点
   - 确认验证流程（验证码 vs 邮件链接）

3. **临时解决方案**：
   - 如果验证码不可用，可以考虑通过邮件链接验证
   - 或者暂时禁用邮箱验证（如果允许）

## 参考文档

- [InsForge 认证 SDK](https://docs.insforge.dev/core-concepts/authentication/sdk)
- [InsForge 认证架构](https://docs.insforge.dev/core-concepts/authentication/architecture)
