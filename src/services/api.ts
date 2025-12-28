import axios, { AxiosInstance, AxiosError } from 'axios';
import { userStorage } from '@/utils/storage';

// API基础URL - 从环境变量获取
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://zzm7yu48.ap-southeast.insforge.app';
// 匿名 key - 用于公开端点（如注册、登录）
const ANON_KEY = process.env.EXPO_PUBLIC_ANON_KEY || '';

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 增加到30秒，因为注册可能需要发送邮件
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加认证token或匿名key
apiClient.interceptors.request.use(
  async (config) => {
    const token = await userStorage.getToken();
    if (token) {
      // 已登录用户使用 Bearer token
      config.headers.Authorization = `Bearer ${token}`;
      // PostgREST API 需要 apikey header（支持多种路径）
      if (ANON_KEY && (
        config.url?.includes('/rest/v1/') || 
        config.url?.includes('/api/database/') || 
        config.url?.includes('/api/rest/v1/')
      )) {
        config.headers['apikey'] = ANON_KEY;
      }
    } else if (ANON_KEY && (config.url?.includes('/auth/') || config.url?.includes('/api/auth/'))) {
      // 未登录的公开端点（注册、登录等所有 auth 相关）使用匿名 key
      config.headers['apikey'] = ANON_KEY;
      // 关键：Auth API 通常也需要 Authorization 头
      config.headers['Authorization'] = `Bearer ${ANON_KEY}`;
    }
    
    // PostgREST API 需要特定的 Content-Type（支持多种路径）
    if (config.url?.includes('/rest/v1/') || 
        config.url?.includes('/api/database/') || 
        config.url?.includes('/api/rest/v1/')) {
      config.headers['Content-Type'] = 'application/json';
      config.headers['Prefer'] = config.headers['Prefer'] || 'return=representation';
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
apiClient.interceptors.response.use(
  (response) => {
    // 记录原始响应以便调试
    console.log('API 响应:', {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });
    
    // InsForge API 返回格式可能是 { data: {...}, error: {...} } 或直接返回数据
    // 检查是否有 error 字段且 error 不为 null
    if (response.data && typeof response.data === 'object' && 'error' in response.data) {
      // 只有当 error 存在且不为 null 时才认为是错误
      if (response.data.error !== null && response.data.error !== undefined) {
        const error = response.data.error;
        console.error('API 错误响应:', error);
        return Promise.reject({
          response: {
            status: error.statusCode || 400,
            data: {
              error: error.error,
              message: error.message,
              nextActions: error.nextActions,
            },
          },
        });
      }
    }
    // 正常响应，直接返回
    return response;
  },
  async (error: AxiosError) => {
    // 处理网络错误和超时
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      console.error('请求超时:', error);
      return Promise.reject({
        ...error,
        message: '请求超时，请检查网络连接',
        response: {
          ...error.response,
          data: {
            error: {
              message: '请求超时，请检查网络连接',
            },
          },
        },
      });
    }
    
    if (error.response?.status === 401) {
      // Token过期，清除本地存储
      await userStorage.removeToken();
      await userStorage.removeUser();
    }
    return Promise.reject(error);
  }
);

export default apiClient;

