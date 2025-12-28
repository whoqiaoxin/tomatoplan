import { Task, AppSettings } from '@/types';
import taskService from './taskService';
import scheduleService from './scheduleService';
import { tasksStorage, settingsStorage, syncStorage } from '@/utils/storage';

/**
 * 合并本地和云端任务数据
 * 基于updatedAt时间戳，保留最新版本
 */
export function mergeTasks(local: Task[], remote: Task[]): Task[] {
  const merged = [...remote];
  
  local.forEach(localTask => {
    const remoteTask = remote.find(r => r.id === localTask.id);
    
    if (!remoteTask) {
      // 本地有但云端没有，添加本地任务
      merged.push(localTask);
    } else {
      // 比较时间戳，保留最新的
      const localTime = localTask.updatedAt || localTask.id;
      const remoteTime = remoteTask.updatedAt || remoteTask.id;
      
      if (localTime > remoteTime) {
        // 本地更新，替换云端版本
        const index = merged.findIndex(t => t.id === localTask.id);
        if (index >= 0) {
          merged[index] = localTask;
        }
      }
    }
  });
  
  return merged;
}

/**
 * 同步任务到云端
 */
export async function syncTasks(): Promise<void> {
  try {
    const localTasks = await tasksStorage.getTasks() || [];
    const remoteTasks = await taskService.getTasks();
    
    // 合并数据
    const mergedTasks = mergeTasks(localTasks, remoteTasks);
    
    // 保存合并后的数据
    await tasksStorage.setTasks(mergedTasks);
    
    // 更新同步时间
    await syncStorage.setLastSyncTime(Date.now());
  } catch (error) {
    console.error('同步任务失败:', error);
    throw error;
  }
}

/**
 * 同步设置到云端
 */
export async function syncSettings(): Promise<void> {
  try {
    const localSettings = await settingsStorage.getSettings();
    if (localSettings) {
      // 这里可以添加更新设置的API调用
      // await settingsService.updateSettings(localSettings);
    }
    
    // 更新同步时间
    await syncStorage.setLastSyncTime(Date.now());
  } catch (error) {
    console.error('同步设置失败:', error);
    throw error;
  }
}

/**
 * 完整同步（任务 + 设置）
 */
export async function fullSync(): Promise<void> {
  try {
    await Promise.all([
      syncTasks(),
      syncSettings(),
    ]);
  } catch (error) {
    console.error('完整同步失败:', error);
    throw error;
  }
}

