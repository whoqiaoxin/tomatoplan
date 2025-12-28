import { createClient } from '@insforge/sdk';
import { userStorage } from '@/utils/storage';

// API基础URL - 从环境变量获取
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://zzm7yu48.ap-southeast.insforge.app';
// 匿名 key - 用于公开端点
const ANON_KEY = process.env.EXPO_PUBLIC_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4ODg4OTR9.osOT-g_APGMTOD1WOstkN6TAPSbSzGNlopdQZlyn6xs';

// 内存存储适配器（用于解决 SDK 在 RN 环境下必须有 storage 才能正常处理 Session 的问题）
// 同时也避免了直接操作 AsyncStorage 导致的死循环冲突
const memoryStorage = new Map<string, string>();

// 创建 InsForge SDK 客户端
export const insforge = createClient({
  baseUrl: API_BASE_URL,
  anonKey: ANON_KEY,
  auth: {
    persistSession: false, // 禁止 SDK 自动持久化，由 AuthContext 手动管理
    autoRefreshToken: false, // 禁止 SDK 自动刷新 Token
    detectSessionInUrl: false, // 禁止 SDK 检测 URL
  },
  // 提供内存存储，让 SDK 内部逻辑能够跑通
  storage: {
    getItem: (key: string) => memoryStorage.get(key) || null,
    setItem: (key: string, value: string) => memoryStorage.set(key, value),
    removeItem: (key: string) => memoryStorage.delete(key),
  },
});

// 设置认证 token（登录后调用）
export async function setAuthToken(token: string) {
  const httpClient = insforge.getHttpClient();
  httpClient.setAuthToken(token);
}

// 清除认证 token（登出时调用）
export async function clearAuthToken() {
  const httpClient = insforge.getHttpClient();
  httpClient.setAuthToken(null);
}

// 获取已认证的客户端（自动设置 token）
export async function getAuthenticatedClient() {
  // 确保 token 已设置
  const token = await userStorage.getToken();
  if (token) {
    await setAuthToken(token);
  }
  return insforge;
}

