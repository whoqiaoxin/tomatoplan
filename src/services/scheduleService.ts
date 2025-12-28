import { ScheduleData, Theme, Style, AppSettings } from '@/types';
import { userStorage } from '@/utils/storage';
import { insforge } from '@/lib/insforge';

class ScheduleService {
  /**
   * 获取当前用户 ID
   * 优先从本地存储获取，避免不必要的 API 调用
   */
  private async getUserId(): Promise<string | null> {
    try {
      // 首先尝试从本地存储获取用户信息（更快，不需要 API 调用）
      const user = await userStorage.getUser();
      return user?.id || null;
    } catch (error) {
      console.error('获取用户 ID 失败:', error);
      return null;
    }
  }

  /**
   * 获取用户设置
   * 使用 InsForge SDK
   */
  async getProfile(): Promise<{ deadline?: string; theme?: Theme; style?: Style; schedule?: ScheduleData; highlightedSubjects?: string[] }> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        return {};
      }

      // 使用 InsForge SDK 查询设置
      const { data, error } = await insforge.database
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('获取配置失败:', error);
        // 如果是 404 或 401，返回空对象（离线模式）
        if ((error as any).statusCode === 404 || (error as any).statusCode === 401) {
          return {};
        }
        return {};
      }

      if (!data) {
        return {};
      }

      return {
        deadline: data.deadline,
        theme: data.theme as Theme,
        style: data.style as Style,
        schedule: data.schedule as ScheduleData,
        highlightedSubjects: data.highlighted_subjects as string[],
      };
    } catch (error: any) {
      // 如果接口不存在或未登录，返回空对象
      if ((error as any)?.statusCode === 404 || (error as any)?.statusCode === 401) {
        return {};
      }
      console.error('获取配置失败:', error);
      return {};
    }
  }

  /**
   * 更新用户配置
   * 使用 InsForge SDK
   */
  async updateProfile(updates: { deadline?: string; theme?: Theme; style?: Style; schedule?: ScheduleData; highlightedSubjects?: string[] }): Promise<void> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        // 静默失败，允许离线使用
        return;
      }

      // 获取当前设置
      const current = await this.getProfile();
      
      // 合并更新
      const dbSettings: any = {
        user_id: userId,
        deadline: updates.deadline ?? current.deadline ?? '21:30',
        theme: updates.theme ?? current.theme ?? 'default',
        style: updates.style ?? current.style ?? 'modern',
        schedule: updates.schedule ?? current.schedule ?? [],
        highlighted_subjects: updates.highlightedSubjects ?? current.highlightedSubjects ?? [],
        updated_at: new Date().toISOString(),
      };

      // 使用 InsForge SDK 进行 upsert（先尝试更新，失败则插入）
      
      // 先尝试更新
      const { data: updated, error: updateError } = await insforge.database
        .from('user_settings')
        .update(dbSettings)
        .eq('user_id', userId)
        .select(); // 不要用 maybeSingle()，避免 406 错误
      
      // 如果更新失败（记录不存在），则插入
      if (updateError || !updated || updated.length === 0) {
        const { error: insertError } = await insforge.database
          .from('user_settings')
          .insert(dbSettings)
          .select();
        
        if (insertError) {
          console.error('更新配置失败:', insertError);
        }
      }
    } catch (error: any) {
      // 静默失败，允许离线使用
      console.error('更新配置失败:', error);
    }
  }

  /**
   * 获取用户课表
   * 使用 InsForge SDK
   */
  async getSchedule(): Promise<ScheduleData | null> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        return null;
      }

      // 使用 InsForge SDK 查询设置
      const { data, error } = await insforge.database
        .from('user_settings')
        .select('schedule')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('获取课表失败:', error);
        // 如果是 404 或 401，返回 null（离线模式）
        if ((error as any).statusCode === 404 || (error as any).statusCode === 401) {
          return null;
        }
        return null;
      }

      if (!data || !data.schedule) {
        return null;
      }

      return data.schedule as ScheduleData;
    } catch (error: any) {
      // 如果接口不存在或未登录，返回null
      if ((error as any)?.statusCode === 404 || (error as any)?.statusCode === 401) {
        return null;
      }
      console.error('获取课表失败:', error);
      return null;
    }
  }

  /**
   * 更新用户课表
   * 使用 InsForge SDK
   */
  async updateSchedule(schedule: ScheduleData): Promise<void> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        // 静默失败，允许离线使用
        return;
      }

      // 获取当前设置
      const current = await this.getProfile();
      
      // 更新课表
      const dbSettings: any = {
        user_id: userId,
        deadline: current.deadline ?? '21:30',
        theme: current.theme ?? 'default',
        style: current.style ?? 'modern',
        schedule: schedule,
        highlighted_subjects: current.highlightedSubjects ?? [],
        updated_at: new Date().toISOString(),
      };

      // 使用 InsForge SDK 进行 upsert（先尝试更新，失败则插入）
      
      // 先尝试更新
      const { data: updated, error: updateError } = await insforge.database
        .from('user_settings')
        .update(dbSettings)
        .eq('user_id', userId)
        .select(); // 不要用 maybeSingle()，避免 406 错误
      
      // 如果更新失败（记录不存在），则插入
      if (updateError || !updated || updated.length === 0) {
        const { error: insertError } = await insforge.database
          .from('user_settings')
          .insert(dbSettings)
          .select();
        
        if (insertError) {
          console.error('更新课表失败:', insertError);
        }
      }
    } catch (error: any) {
      // 静默失败，允许离线使用
      console.error('更新课表失败:', error);
    }
  }

  /**
   * 同步所有设置（用于登录时同步）
   * 使用 InsForge SDK
   */
  async syncSettings(settings: AppSettings): Promise<void> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        console.log('同步设置失败: 用户未登录');
        return;
      }

      const dbSettings: any = {
        user_id: userId,
        deadline: settings.deadline,
        theme: settings.theme,
        style: settings.style,
        schedule: settings.schedule,
        highlighted_subjects: settings.highlightedSubjects,
        updated_at: new Date().toISOString(),
      };

      console.log('开始同步设置到云端...', { userId, deadline: settings.deadline, theme: settings.theme });

      // 使用 InsForge SDK 进行 upsert（先尝试更新，失败则插入）
      
      // 先尝试更新
      const { data: updated, error: updateError } = await insforge.database
        .from('user_settings')
        .update(dbSettings)
        .eq('user_id', userId)
        .select(); // 不要用 maybeSingle()，避免 406 错误
      
      let data = updated ? updated[0] : null;
      let error = updateError;
      
      // 如果更新失败（记录不存在），则插入
      if (updateError || !updated || updated.length === 0) {
        const { data: inserted, error: insertError } = await insforge.database
          .from('user_settings')
          .insert(dbSettings)
          .select()
          .maybeSingle();
        
        data = inserted;
        error = insertError;
      }

      if (error) {
        console.error('同步设置失败:', {
          message: error?.message,
          statusCode: (error as any)?.statusCode,
        });
        throw error;
      }

      console.log('设置同步成功:', data);
    } catch (error: any) {
      console.error('同步设置失败:', {
        message: error?.message,
        statusCode: error?.statusCode,
      });
      // 不抛出错误，允许部分同步失败
      throw error; // 重新抛出以便 UI 显示错误
    }
  }
}

export default new ScheduleService();
