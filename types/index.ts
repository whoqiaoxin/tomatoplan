// 主题类型
export type Theme = 'default' | 'ocean' | 'forest' | 'dark';
export type Style = 'modern' | 'pixel' | 'sketch';

// 任务类型
export interface Task {
  id: number;
  name: string;
  count: number; // 番茄数 (1-10)
  status: 'pending' | 'completed';
  createdAt?: number;
  updatedAt?: number;
}

// 用户类型
export interface User {
  id: string;
  email: string;
  createdAt?: string;
}

// 课表数据类型
export type ScheduleData = string[][]; // 8行 x 5列 (周一到周五)

// 应用设置类型
export interface AppSettings {
  deadline: string; // "21:30" 格式
  theme: Theme;
  style: Style;
  schedule: ScheduleData;
  highlightedSubjects: string[]; // 用户自定义的突出显示课程列表
}

// API响应类型
export interface ApiResponse<T> {
  data: T;
  error?: string;
}

// 认证响应
export interface AuthResponse {
  token: string;
  user: User;
  csrfToken?: string;
  requireEmailVerification?: boolean;
}

// 同步状态
export type SyncStatus = 'idle' | 'syncing' | 'error';

