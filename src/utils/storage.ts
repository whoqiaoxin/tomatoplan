import AsyncStorage from '@react-native-async-storage/async-storage';

// 存储键名
const STORAGE_KEYS = {
  USER_TOKEN: '@tomato_plan:token',
  USER_DATA: '@tomato_plan:user',
  TASKS: '@tomato_plan:tasks',
  SETTINGS: '@tomato_plan:settings',
  LAST_SYNC: '@tomato_plan:lastSync',
} as const;

// 通用存储方法
export const storage = {
  // 存储数据
  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Storage setItem error:', error);
      throw error;
    }
  },

  // 获取数据
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Storage getItem error:', error);
      return null;
    }
  },

  // 删除数据
  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Storage removeItem error:', error);
      throw error;
    }
  },

  // 清空所有数据
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Storage clear error:', error);
      throw error;
    }
  },
};

// 具体业务存储方法
export const userStorage = {
  async setToken(token: string): Promise<void> {
    await storage.setItem(STORAGE_KEYS.USER_TOKEN, token);
  },

  async getToken(): Promise<string | null> {
    return await storage.getItem<string>(STORAGE_KEYS.USER_TOKEN);
  },

  async removeToken(): Promise<void> {
    await storage.removeItem(STORAGE_KEYS.USER_TOKEN);
  },

  async setUser(user: any): Promise<void> {
    await storage.setItem(STORAGE_KEYS.USER_DATA, user);
  },

  async getUser(): Promise<any | null> {
    return await storage.getItem(STORAGE_KEYS.USER_DATA);
  },

  async removeUser(): Promise<void> {
    await storage.removeItem(STORAGE_KEYS.USER_DATA);
  },
};

export const tasksStorage = {
  async setTasks(tasks: any[]): Promise<void> {
    await storage.setItem(STORAGE_KEYS.TASKS, tasks);
  },

  async getTasks(): Promise<any[] | null> {
    return await storage.getItem<any[]>(STORAGE_KEYS.TASKS);
  },
};

export const settingsStorage = {
  async setSettings(settings: any): Promise<void> {
    await storage.setItem(STORAGE_KEYS.SETTINGS, settings);
  },

  async getSettings(): Promise<any | null> {
    return await storage.getItem(STORAGE_KEYS.SETTINGS);
  },
};

export const syncStorage = {
  async setLastSyncTime(time: number): Promise<void> {
    await storage.setItem(STORAGE_KEYS.LAST_SYNC, time);
  },

  async getLastSyncTime(): Promise<number | null> {
    return await storage.getItem<number>(STORAGE_KEYS.LAST_SYNC);
  },
};

