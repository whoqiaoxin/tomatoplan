import { Task } from '@/types';

/**
 * 计算可用番茄数
 * @param deadline 截止时间 "HH:mm" 格式
 * @returns 可用番茄数
 */
export function calculateAvailableTomatoes(deadline: string): number {
  const now = new Date();
  const [h, m] = deadline.split(':').map(Number);
  const deadlineDate = new Date();
  deadlineDate.setHours(h, m, 0, 0);
  
  const diff = (deadlineDate.getTime() - now.getTime()) / (1000 * 60); // 分钟
  return diff > 0 ? Math.round(diff / 30) : 0;
}

/**
 * 计算剩余时间
 * @param deadline 截止时间 "HH:mm" 格式
 * @returns { hours: number, minutes: number }
 */
export function calculateTimeLeft(deadline: string): { hours: number; minutes: number } {
  const now = new Date();
  const [h, m] = deadline.split(':').map(Number);
  const deadlineDate = new Date();
  deadlineDate.setHours(h, m, 0, 0);
  
  const diff = (deadlineDate.getTime() - now.getTime()) / (1000 * 60); // 分钟
  if (diff <= 0) {
    return { hours: 0, minutes: 0 };
  }
  
  return {
    hours: Math.floor(diff / 60),
    minutes: Math.floor(diff % 60),
  };
}

/**
 * 计算时间状态
 * @param available 可用番茄数
 * @param required 待办任务所需番茄数
 * @returns 状态类型和差值
 */
export function calculateTimeStatus(
  available: number,
  required: number
): { type: 'sufficient' | 'tight' | 'insufficient'; diff: number; icon: string; text: string } {
  const diff = available - required;
  
  if (diff >= 1) {
    return {
      type: 'sufficient',
      diff,
      icon: '😎',
      text: `时间充裕 (+${diff})`,
    };
  } else if (diff >= -1) {
    return {
      type: 'tight',
      diff,
      icon: '🔥',
      text: diff === 0 ? '时间完美' : '有点紧张',
    };
  } else {
    return {
      type: 'insufficient',
      diff,
      icon: '💀',
      text: `时间不足 (${diff})`,
    };
  }
}

/**
 * 计算任务统计
 * @param tasks 任务列表
 * @returns { pending: number, completed: number, required: number, used: number }
 */
export function calculateTaskStats(tasks: Task[]) {
  const pending = tasks.filter(t => t.status === 'pending');
  const completed = tasks.filter(t => t.status === 'completed');
  
  const required = pending.reduce((sum, t) => sum + t.count, 0);
  const used = completed.reduce((sum, t) => sum + t.count, 0);
  
  return {
    pending: pending.length,
    completed: completed.length,
    required,
    used,
  };
}

/**
 * 格式化时间显示
 * @param hours 小时
 * @param minutes 分钟
 * @returns 格式化字符串 "Xh Ym"
 */
export function formatTimeDisplay(hours: number, minutes: number): string {
  return `${hours}h ${minutes}m`;
}

