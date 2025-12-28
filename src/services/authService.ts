import { AuthResponse, User } from '@/types';
import { userStorage } from '@/utils/storage';
import { insforge, setAuthToken } from '@/lib/insforge';
import apiClient from './api';

class AuthService {
  /**
   * 用户注册
   */
  async register(email: string, password: string, name?: string): Promise<AuthResponse & { requireEmailVerification?: boolean; emailVerified?: boolean }> {
    try {
      console.log('开始注册请求:', { email });
      
      const { data, error } = await insforge.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || '',
          },
          // 尝试重定向回 App (需要在 InsForge 后台配置 Redirect URL 白名单)
          // 格式: scheme://hostname/path
          emailRedirectTo: 'tomatoplan://auth/login',
        },
      });

      console.log('注册原始响应:', JSON.stringify({ data, error }, null, 2));

      if (error) {
        console.error('注册错误:', error);
        throw error;
      }

      // 特殊情况处理：如果 API 没有返回 user 也没报错
      // 这可能意味着用户已存在，系统出于安全考虑仅重发了验证邮件
      // 或者处于某种等待验证的状态
      if (!data.user) {
        console.warn('注册未返回用户信息，可能用户已存在或需要验证');
        // 构造一个临时的响应，引导用户去验证
        return {
          token: '',
          user: {
            id: 'pending',
            email: email,
            createdAt: new Date().toISOString(),
          },
          requireEmailVerification: true,
          emailVerified: false,
        };
      }

      const user = data.user;
      const session = data.session;
      const accessToken = session?.access_token || '';

      // 检查是否需要邮箱验证
      // 如果没有 session，或者 user.email_confirmed_at 为空，通常意味着需要验证
      const emailVerified = !!user.email_confirmed_at;
      const requireEmailVerification = !session && !emailVerified;

      console.log('注册成功:', { 
        userId: user.id, 
        emailVerified,
        requireEmailVerification 
      });

      // 如果有 Token，保存并设置
      if (accessToken) {
        await userStorage.setToken(accessToken);
        await setAuthToken(accessToken);
        
        await userStorage.setUser({
          id: user.id,
          email: user.email!,
          createdAt: user.created_at,
        });
      }

      return {
        token: accessToken,
        user: {
          id: user.id,
          email: user.email!,
          createdAt: user.created_at,
        },
        requireEmailVerification,
        emailVerified,
      };
    } catch (error: any) {
      console.error('注册异常:', error);
      throw new Error(error.message || '注册失败');
    }
  }

  /**
   * 验证邮箱验证码
   */
  async verifyEmail(email: string, code: string): Promise<{ success: boolean }> {
    try {
      console.log('开始验证邮箱:', email, code);
      
      const { data, error } = await insforge.auth.verifyOtp({
        email,
        token: code,
        type: 'signup',
      });

      if (error) {
        console.error('验证失败:', error);
        throw error;
      }

      if (data.session) {
        const accessToken = data.session.access_token;
        await userStorage.setToken(accessToken);
        await setAuthToken(accessToken);
        
        if (data.user) {
          await userStorage.setUser({
            id: data.user.id,
            email: data.user.email!,
            createdAt: data.user.created_at,
          });
        }
        return { success: true };
      }

      return { success: !!data.user };
    } catch (error: any) {
      console.error('验证异常:', error);
      throw new Error(error.message || '验证失败');
    }
  }

  /**
   * 重新发送验证码
   */
  async resendVerificationCode(email: string): Promise<{ success: boolean; message?: string }> {
    try {
      console.log('尝试重新发送验证码:', email);
      
      const { error } = await insforge.auth.resend({
        type: 'signup',
        email,
      });

      if (error) {
        console.error('重发验证码失败:', error);
        throw error;
      }

      return { success: true };
    } catch (error: any) {
      console.error('重发验证码异常:', error);
      return { 
        success: false, 
        message: error.message || '重发验证码失败' 
      };
    }
  }

  /**
   * 用户登录
   * 直接调用 Auth API 获取 Token，绕过 SDK 可能的状态问题
   * API 文档: https://docs.insforge.dev/core-concepts/authentication/architecture
   */
  async login(email: string, password: string): Promise<AuthResponse & { requireEmailVerification?: boolean; emailVerified?: boolean }> {
    try {
      console.log('开始登录请求 (InsForge API):', { email });
      
      // 使用 InsForge 官方文档指定的端点
      const response = await apiClient.post<any>('/api/auth/sessions', {
        email,
        password,
      });
      
      const responseData = response.data;
      console.log('登录响应数据:', JSON.stringify(responseData, null, 2));

      // InsForge API 返回结构通常是 { data: { user, accessToken, ... }, error: null }
      const data = responseData.data || responseData; 
      const error = responseData.error;

      if (error) {
        throw new Error(error.message || error.error || '登录失败');
      }

      // 检查 Token 和 User
      // 兼容两种可能的返回结构：直接在 data 里，或者 data.session 里（虽然文档说是 accessToken）
      const accessToken = data.accessToken || data.session?.access_token || data.token;
      const user = data.user;

      if (!accessToken || !user) {
        console.error('登录响应缺少关键数据:', data);
        // 如果没有 token 但有 user，说明可能需要验证
        if (user && !user.emailVerified && !user.email_confirmed_at) {
           return {
            token: '',
            user: { id: user.id, email: user.email, createdAt: user.createdAt || user.created_at },
            requireEmailVerification: true,
            emailVerified: false,
          };
        }
        throw new Error('登录失败：服务器未返回 Token');
      }

      // 保存token和用户信息
      await userStorage.setToken(accessToken);
      // 同时设置 SDK 的 Token
      await setAuthToken(accessToken);
      
      await userStorage.setUser({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt || user.created_at,
      });
      
      return {
        token: accessToken,
        user: {
          id: user.id,
          email: user.email,
          createdAt: user.createdAt || user.created_at,
        },
        requireEmailVerification: false,
        emailVerified: user.emailVerified ?? !!user.email_confirmed_at ?? true,
      };
    } catch (error: any) {
      console.error('登录异常:', {
        message: error?.message,
        status: error?.response?.status,
        url: error?.config?.url,
        response: error?.response?.data,
      });
      
      const errorData = error?.response?.data;
      // 尝试从多层结构中提取错误信息
      const errorMessage = 
        errorData?.error?.message || 
        errorData?.message || 
        error?.message || 
        '登录失败';
      
      if (errorMessage.includes('Email not confirmed') || errorMessage.includes('verification')) {
        return {
          token: '',
          user: {
            id: '',
            email: email,
            createdAt: new Date().toISOString(),
          },
          requireEmailVerification: true,
          emailVerified: false,
        };
      }
      
      throw new Error(errorMessage);
    }
  }

  /**
   * 获取当前用户
   */
  async getCurrentUser(): Promise<(User & { emailVerified?: boolean }) | null> {
    try {
      const token = await userStorage.getToken();
      if (!token) {
        return null;
      }

      // 确保 SDK 有 Token
      await setAuthToken(token);

      const { data: { user }, error } = await insforge.auth.getUser();
      
      if (error || !user) {
        // Token 可能已过期
        if (error?.status === 401) {
          await this.logout();
        }
        return null;
      }

      const userData: User & { emailVerified?: boolean } = {
        id: user.id,
        email: user.email!,
        createdAt: user.created_at,
        emailVerified: !!user.email_confirmed_at,
      };

      return userData;
    } catch (error: any) {
      return null;
    }
  }

  /**
   * 用户登出
   */
  async logout(): Promise<void> {
    try {
      await insforge.auth.signOut();
    } catch (error) {
      console.error('登出失败:', error);
    } finally {
      // 无论 SDK 登出是否成功，都清除本地存储
      await userStorage.removeToken();
      await userStorage.removeUser();
      // 清除 SDK 内存中的 token
      const { clearAuthToken } = await import('@/lib/insforge');
      await clearAuthToken();
    }
  }

  /**
   * 从本地存储获取当前会话（不调用 API）
   */
  async getCurrentSession() {
    const token = await userStorage.getToken();
    const user = await userStorage.getUser();
    
    if (token && user) {
      return {
        token,
        user,
      };
    }
    
    return null;
  }
}

export default new AuthService();

