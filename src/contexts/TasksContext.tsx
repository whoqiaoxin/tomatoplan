import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Task, SyncStatus } from '@/types';
import { tasksStorage, syncStorage } from '@/utils/storage';
import taskService from '@/services/taskService';
import { useAuth } from './AuthContext';

interface TasksContextValue {
  tasks: Task[];
  isLoading: boolean;
  syncStatus: SyncStatus;
  addTask: (name: string, count: number) => Promise<void>;
  updateTask: (id: number, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  toggleTaskStatus: (id: number) => Promise<void>;
  syncTasks: () => Promise<void>;
}

const TasksContext = createContext<TasksContextValue | undefined>(undefined);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const { state: authState } = useAuth();

  // 从本地存储加载任务
  useEffect(() => {
    async function loadTasks() {
      try {
        const localTasks = await tasksStorage.getTasks();
        if (localTasks) {
          setTasks(localTasks);
        }
      } catch (error) {
        console.error('加载任务失败:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadTasks();
  }, []);

  // 登录后同步任务
  useEffect(() => {
    if (authState.isAuthenticated && !authState.isLoading) {
      // 延迟执行，避免在初始化时立即同步
      const timer = setTimeout(() => {
        syncTasks();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [authState.isAuthenticated, authState.isLoading, syncTasks]);

  const saveTasks = async (newTasks: Task[]) => {
    setTasks(newTasks);
    await tasksStorage.setTasks(newTasks);
  };

  const addTask = async (name: string, count: number) => {
    const newTask: Task = {
      id: Date.now(),
      name,
      count,
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const newTasks = [...tasks, newTask];
    await saveTasks(newTasks);

    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await taskService.createTask(newTask);
        await syncStorage.setLastSyncTime(Date.now());
      } catch (error) {
        console.error('同步任务失败:', error);
        setSyncStatus('error');
      }
    }
  };

  const updateTask = async (id: number, updates: Partial<Task>) => {
    const newTasks = tasks.map((task) =>
      task.id === id
        ? { ...task, ...updates, updatedAt: Date.now() }
        : task
    );
    await saveTasks(newTasks);

    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await taskService.updateTask(id, updates);
        await syncStorage.setLastSyncTime(Date.now());
      } catch (error) {
        console.error('同步任务失败:', error);
        setSyncStatus('error');
      }
    }
  };

  const deleteTask = async (id: number) => {
    const newTasks = tasks.filter((task) => task.id !== id);
    await saveTasks(newTasks);

    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await taskService.deleteTask(id);
        await syncStorage.setLastSyncTime(Date.now());
      } catch (error) {
        console.error('同步任务失败:', error);
        setSyncStatus('error');
      }
    }
  };

  const toggleTaskStatus = async (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      const newStatus = task.status === 'pending' ? 'completed' : 'pending';
      await updateTask(id, { status: newStatus });
    }
  };

  const syncTasks = useCallback(async () => {
    // 只有在登录状态下且不在同步中才同步
    if (!authState.isAuthenticated || syncStatus === 'syncing') {
      return;
    }

    setSyncStatus('syncing');
    try {
      // 1. 从云端拉取数据
      const remoteTasks = await taskService.getTasks();
      const lastSyncTime = await syncStorage.getLastSyncTime();

      // 2. 合并本地和云端数据（基于时间戳）
      const localTasks = await tasksStorage.getTasks() || [];
      const mergedTasks = mergeTasks(localTasks, remoteTasks, lastSyncTime);
      
      // 3. 更新本地状态和存储
      setTasks(mergedTasks);
      await tasksStorage.setTasks(mergedTasks);
      
      // 4. 将合并后的数据同步到云端（确保云端有最新数据）
      if (mergedTasks.length > 0) {
        await taskService.syncTasks(mergedTasks);
      }
      
      await syncStorage.setLastSyncTime(Date.now());
      setSyncStatus('idle');
    } catch (error) {
      console.error('同步任务失败:', error);
      setSyncStatus('error');
    }
  }, [authState.isAuthenticated, syncStatus]);

  // 合并任务：基于时间戳，最后修改的优先
  const mergeTasks = (local: Task[], remote: Task[], lastSyncTime: number | null): Task[] => {
    const merged: Task[] = [];
    const taskMap = new Map<number, Task>();

    // 先添加远程任务
    remote.forEach((task) => {
      taskMap.set(task.id, task);
    });

    // 合并本地任务
    local.forEach((localTask) => {
      const remoteTask = taskMap.get(localTask.id);
      if (!remoteTask) {
        // 本地新增的任务
        taskMap.set(localTask.id, localTask);
      } else {
        // 比较时间戳，保留最新的
        const localTime = localTask.updatedAt || localTask.createdAt || 0;
        const remoteTime = remoteTask.updatedAt || remoteTask.createdAt || 0;
        if (localTime > remoteTime) {
          taskMap.set(localTask.id, localTask);
        }
      }
    });

    return Array.from(taskMap.values());
  };

  return (
    <TasksContext.Provider
      value={{
        tasks,
        isLoading,
        syncStatus,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        syncTasks,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TasksProvider');
  }
  return context;
}

