import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AppSettings, ScheduleData, Theme, Style } from '@/types';
import { settingsStorage } from '@/utils/storage';
import scheduleService from '@/services/scheduleService';
import { defaultSchedule } from '@/constants/schedule';
import { useAuth } from './AuthContext';

interface SettingsContextValue {
  settings: AppSettings;
  updateDeadline: (deadline: string) => Promise<void>;
  updateTheme: (theme: Theme) => Promise<void>;
  updateStyle: (style: Style) => Promise<void>;
  updateSchedule: (schedule: ScheduleData) => Promise<void>;
  updateHighlightedSubjects: (subjects: string[]) => Promise<void>;
  toggleHighlightSubject: (subject: string) => Promise<void>;
  resetData: () => Promise<void>;
  syncSettings: () => Promise<void>;
}

const defaultSettings: AppSettings = {
  deadline: '21:30',
  theme: 'default',
  style: 'modern',
  schedule: defaultSchedule,
  highlightedSubjects: ['语文', '数学', '英语', '道法', '物理', '历史'], // 默认突出显示的课程
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const { state: authState } = useAuth();

  // 从本地存储加载设置
  useEffect(() => {
    async function loadSettings() {
      try {
        const localSettings = await settingsStorage.getSettings();
        if (localSettings) {
          setSettings({
            ...defaultSettings,
            ...localSettings,
            schedule: localSettings.schedule || defaultSchedule,
            highlightedSubjects: localSettings.highlightedSubjects || defaultSettings.highlightedSubjects,
          });
        }
      } catch (error) {
        console.error('加载设置失败:', error);
      }
    }
    loadSettings();
  }, []);

  const updateDeadline = async (deadline: string) => {
    const newSettings = { ...settings, deadline };
    setSettings(newSettings);
    await settingsStorage.setSettings(newSettings);
    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await scheduleService.updateProfile({ deadline });
      } catch (error) {
        console.error('同步截止时间失败:', error);
      }
    }
  };

  const updateTheme = async (theme: Theme) => {
    const newSettings = { ...settings, theme };
    setSettings(newSettings);
    await settingsStorage.setSettings(newSettings);
    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await scheduleService.updateProfile({ theme });
      } catch (error) {
        console.error('同步主题失败:', error);
      }
    }
  };

  const updateStyle = async (style: Style) => {
    const newSettings = { ...settings, style };
    setSettings(newSettings);
    await settingsStorage.setSettings(newSettings);
    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await scheduleService.updateProfile({ style });
      } catch (error) {
        console.error('同步风格失败:', error);
      }
    }
  };

  const updateSchedule = async (schedule: ScheduleData) => {
    const newSettings = { ...settings, schedule };
    setSettings(newSettings);
    await settingsStorage.setSettings(newSettings);
    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await scheduleService.updateSchedule(schedule);
      } catch (error) {
        console.error('同步课表失败:', error);
      }
    }
  };

  const updateHighlightedSubjects = async (subjects: string[]) => {
    const newSettings = { ...settings, highlightedSubjects: subjects };
    setSettings(newSettings);
    await settingsStorage.setSettings(newSettings);
    // 只有在登录状态下才同步到云端
    if (authState.isAuthenticated) {
      try {
        await scheduleService.updateProfile({ highlightedSubjects: subjects });
      } catch (error) {
        console.error('同步突出显示课程失败:', error);
      }
    }
  };

  const toggleHighlightSubject = async (subject: string) => {
    const current = settings.highlightedSubjects;
    const newSubjects = current.includes(subject)
      ? current.filter(s => s !== subject)
      : [...current, subject];
    await updateHighlightedSubjects(newSubjects);
  };

  const resetData = async () => {
    const resetSettings = defaultSettings;
    setSettings(resetSettings);
    await settingsStorage.setSettings(resetSettings);
    try {
      await scheduleService.updateProfile({
        deadline: resetSettings.deadline,
        theme: resetSettings.theme,
        style: resetSettings.style,
        highlightedSubjects: resetSettings.highlightedSubjects,
      });
      await scheduleService.updateSchedule(resetSettings.schedule);
    } catch (error) {
      console.error('重置数据失败:', error);
    }
  };

  const syncSettings = async () => {
    // 只有在登录状态下才同步
    if (!authState.isAuthenticated) {
      return;
    }

    try {
      // 1. 从云端拉取数据
      const profile = await scheduleService.getProfile();
      const schedule = await scheduleService.getSchedule();
      
      // 2. 合并本地和云端数据（云端优先，但保留本地未同步的更改）
      const newSettings: AppSettings = {
        deadline: profile.deadline || settings.deadline,
        theme: profile.theme || settings.theme,
        style: profile.style || settings.style,
        schedule: schedule || settings.schedule,
        highlightedSubjects: profile.highlightedSubjects || settings.highlightedSubjects,
      };
      
      // 3. 更新本地状态和存储
      setSettings(newSettings);
      await settingsStorage.setSettings(newSettings);
      
      // 4. 将本地数据同步到云端（确保云端有最新数据）
      await scheduleService.syncSettings(newSettings);
    } catch (error) {
      console.error('同步设置失败:', error);
    }
  };

  // 登录后自动同步设置
  useEffect(() => {
    if (authState.isAuthenticated && !authState.isLoading) {
      // 延迟执行，避免在初始化时立即同步
      const timer = setTimeout(() => {
        syncSettings();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [authState.isAuthenticated, authState.isLoading]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateDeadline,
        updateTheme,
        updateStyle,
        updateSchedule,
        updateHighlightedSubjects,
        toggleHighlightSubject,
        resetData,
        syncSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

