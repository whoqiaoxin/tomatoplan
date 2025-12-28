import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import authService from '@/services/authService';
import { userStorage } from '@/utils/storage';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue {
  state: AuthState;
  login: (email: string, password: string) => Promise<{ requireEmailVerification?: boolean; emailVerified?: boolean }>;
  register: (email: string, password: string, name?: string) => Promise<{ requireEmailVerification?: boolean; emailVerified?: boolean }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // 初始化：检查本地存储的token和用户信息，并验证有效性
  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      console.log('AuthContext: 开始初始化...');
      
      // 3秒超时保护：防止初始化卡死导致白屏
      const timeoutId = setTimeout(() => {
        if (mounted) {
          console.warn('AuthContext: 初始化超时，强制进入应用');
          setState(prev => {
             // 只有在仍然 loading 时才强制结束
             if (prev.isLoading) return { ...prev, isLoading: false };
             return prev;
          });
        }
      }, 3000);

      try {
        const session = await authService.getCurrentSession();
        console.log('AuthContext: Session状态', !!session);
        
        if (session && mounted) {
          // 验证 token 是否有效
          const user = await authService.getCurrentUser();
          console.log('AuthContext: User状态', !!user);

          if (user && mounted) {
            // 初始化 SDK 的 Token
            const { setAuthToken } = await import('@/lib/insforge');
            await setAuthToken(session.token);

            setState({
              user,
              token: session.token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else if (mounted) {
            // Token 无效，清除本地存储
            setState({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } else if (mounted) {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        console.error('初始化认证失败:', error);
        if (mounted) setState(prev => ({ ...prev, isLoading: false }));
      } finally {
        clearTimeout(timeoutId);
      }
    }
    
    initAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login(email, password);
      
      // 只有当有 token 且不需要验证时，才算真正登录
      const isAuthenticated = !!response.token && !response.requireEmailVerification;
      
      setState({
        user: response.user,
        token: response.token,
        isAuthenticated: isAuthenticated,
        isLoading: false,
      });
      
      // 设置 InsForge SDK 的认证 token
      if (response.token && isAuthenticated) {
        const { setAuthToken } = await import('@/lib/insforge');
        await setAuthToken(response.token);
      }
      
      return {
        requireEmailVerification: response.requireEmailVerification,
        emailVerified: response.emailVerified,
      };
    } catch (error: any) {
      // 确保错误信息被正确传递
      const errorMessage = error?.message || error?.response?.data?.error?.message || '登录失败';
      throw new Error(errorMessage);
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    try {
      const response = await authService.register(email, password, name);
      
      // 只有当有 token 且不需要验证时，才算真正登录
      const isAuthenticated = !!response.token && !response.requireEmailVerification;

      setState({
        user: response.user,
        token: response.token,
        isAuthenticated: isAuthenticated,
        isLoading: false,
      });
      
      // 设置 InsForge SDK 的认证 token
      if (response.token && isAuthenticated) {
        const { setAuthToken } = await import('@/lib/insforge');
        await setAuthToken(response.token);
      }
      
      return {
        requireEmailVerification: response.requireEmailVerification,
        emailVerified: response.emailVerified,
      };
    } catch (error: any) {
      // 确保错误信息被正确传递
      const errorMessage = error?.message || error?.response?.data?.error?.message || '注册失败';
      throw new Error(errorMessage);
    }
  };

  // 验证并刷新当前用户
  const refreshUser = async () => {
    try {
      const user = await authService.getCurrentUser();
      const token = await userStorage.getToken();
      
      if (user && token) {
        setState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        setState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('刷新用户失败:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      
      // 清除 InsForge SDK 的认证 token
      const { clearAuthToken } = await import('@/lib/insforge');
      await clearAuthToken();
      
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('登出失败:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ state, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * 获取认证状态
 * 符合 InsForge 官方 API 规范
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  // 扩展返回值以匹配 InsForge React SDK
  return {
    ...context,
    isSignedIn: context.state.isAuthenticated,
    isLoaded: !context.state.isLoading,
  };
}

/**
 * 获取当前用户信息
 * 符合 InsForge 官方 API 规范
 */
export function useUser() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useUser must be used within an AuthProvider');
  }

  return {
    user: context.state.user,
    isLoaded: !context.state.isLoading,
    isSignedIn: context.state.isAuthenticated,
  };
}


