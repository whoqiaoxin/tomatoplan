import { Task } from '@/types';
import { userStorage } from '@/utils/storage';
import { insforge } from '@/lib/insforge';

class TaskService {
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
   * 获取用户任务列表
   * 使用 InsForge SDK
   */
  async getTasks(): Promise<Task[]> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        return [];
      }

      // 使用 InsForge SDK 查询任务
      const { data, error } = await insforge.database
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('获取任务失败:', error);
        // 如果是 404 或 401，返回空数组（离线模式）
        if ((error as any).statusCode === 404 || (error as any).statusCode === 401) {
          return [];
        }
        return [];
      }

      if (!data) {
        return [];
      }

      // 转换数据库格式到应用格式
      return data.map((task: any) => ({
        id: task.id,
        name: task.name,
        count: task.count,
        status: task.status as 'pending' | 'completed',
        createdAt: task.created_at ? new Date(task.created_at).getTime() : undefined,
        updatedAt: task.updated_at ? new Date(task.updated_at).getTime() : undefined,
      }));
    } catch (error: any) {
      // 如果API不存在或未登录，返回空数组（离线模式）
      if ((error as any)?.statusCode === 404 || (error as any)?.statusCode === 401) {
        return [];
      }
      console.error('获取任务失败:', error);
      return [];
    }
  }

  /**
   * 创建任务
   * 使用 InsForge SDK
   */
  async createTask(task: Task): Promise<Task> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        throw new Error('用户未登录');
      }

      // 转换应用格式到数据库格式
      const dbTask = {
        user_id: userId,
        name: task.name,
        count: task.count,
        status: task.status,
        created_at: task.createdAt ? new Date(task.createdAt).toISOString() : new Date().toISOString(),
        updated_at: task.updatedAt ? new Date(task.updatedAt).toISOString() : new Date().toISOString(),
      };

      // 使用 InsForge SDK 插入任务
      const { data, error } = await insforge.database
        .from('tasks')
        .insert(dbTask)
        .select()
        .single();

      if (error) {
        console.error('创建任务失败:', error);
        throw error;
      }

      if (!data) {
        throw new Error('创建任务失败：未返回数据');
      }

      return {
        id: data.id,
        name: data.name,
        count: data.count,
        status: data.status as 'pending' | 'completed',
        createdAt: data.created_at ? new Date(data.created_at).getTime() : undefined,
        updatedAt: data.updated_at ? new Date(data.updated_at).getTime() : undefined,
      };
    } catch (error: any) {
      console.error('创建任务失败:', error);
      throw new Error(error?.message || '创建任务失败');
    }
  }

  /**
   * 更新任务
   * 使用 InsForge SDK
   */
  async updateTask(id: number, updates: Partial<Task>): Promise<Task> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        // 离线模式：返回本地更新
        return { id, ...updates } as Task;
      }

      // 转换应用格式到数据库格式
      const dbUpdates: any = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.count !== undefined) dbUpdates.count = updates.count;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.updatedAt !== undefined) {
        dbUpdates.updated_at = new Date(updates.updatedAt).toISOString();
      } else {
        dbUpdates.updated_at = new Date().toISOString();
      }

      // 使用 InsForge SDK 更新任务
      const { data, error } = await insforge.database
        .from('tasks')
        .update(dbUpdates)
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        // 如果API不存在或未登录，返回本地更新（离线模式）
        if ((error as any).statusCode === 404 || (error as any).statusCode === 401) {
          return { id, ...updates } as Task;
        }
        console.error('更新任务失败:', error);
        throw error;
      }

      if (!data) {
        throw new Error('任务未找到');
      }

      return {
        id: data.id,
        name: data.name,
        count: data.count,
        status: data.status as 'pending' | 'completed',
        createdAt: data.created_at ? new Date(data.created_at).getTime() : undefined,
        updatedAt: data.updated_at ? new Date(data.updated_at).getTime() : undefined,
      };
    } catch (error: any) {
      // 如果API不存在或未登录，返回本地更新（离线模式）
      if ((error as any)?.statusCode === 404 || (error as any)?.statusCode === 401) {
        return { id, ...updates } as Task;
      }
      console.error('更新任务失败:', error);
      throw new Error(error?.message || '更新任务失败');
    }
  }

  /**
   * 删除任务
   * 使用 InsForge SDK
   */
  async deleteTask(id: number): Promise<void> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        // 离线模式：静默失败
        return;
      }

      // 使用 InsForge SDK 删除任务
      const { error } = await insforge.database
        .from('tasks')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        // 如果API不存在或未登录，静默失败（离线模式）
        if ((error as any).statusCode === 404 || (error as any).statusCode === 401) {
          return;
        }
        console.error('删除任务失败:', error);
        throw error;
      }
    } catch (error: any) {
      // 如果API不存在或未登录，静默失败（离线模式）
      if ((error as any)?.statusCode === 404 || (error as any)?.statusCode === 401) {
        return;
      }
      console.error('删除任务失败:', error);
      throw new Error(error?.message || '删除任务失败');
    }
  }

  /**
   * 批量同步任务（用于登录时同步）
   * 使用 InsForge SDK
   */
  async syncTasks(tasks: Task[]): Promise<void> {
    try {
      const userId = await this.getUserId();
      if (!userId) {
        console.log('同步任务失败: 用户未登录');
        return;
      }

      if (tasks.length === 0) {
        console.log('没有任务需要同步');
        return;
      }

      // 转换应用格式到数据库格式
      const dbTasks = tasks.map(task => ({
        id: task.id,
        user_id: userId,
        name: task.name,
        count: task.count,
        status: task.status,
        created_at: task.createdAt ? new Date(task.createdAt).toISOString() : new Date().toISOString(),
        updated_at: task.updatedAt ? new Date(task.updatedAt).toISOString() : new Date().toISOString(),
      }));

      console.log(`开始同步 ${dbTasks.length} 个任务到云端...`);

      // 使用 InsForge SDK 进行 upsert（批量插入/更新）
      // PostgREST 的 upsert 使用 .insert() 配合 onConflict 参数
      // 注意：SDK 使用 PostgREST，需要在 URL 参数中指定 on_conflict
      // 但 SDK 可能不支持直接的 upsert，我们需要循环处理每个任务
      // 为了简化，我们使用批量插入，如果存在则更新
      // 由于 SDK 可能不支持批量 upsert，我们逐个处理
      const results = [];
      for (const dbTask of dbTasks) {
        try {
          // 尝试更新现有任务
          const { data: updated, error: updateError } = await insforge.database
            .from('tasks')
            .update(dbTask)
            .eq('id', dbTask.id)
            .eq('user_id', userId)
            .select(); // 不要用 single() 或 maybeSingle()，避免 406 错误
          
          if (!updateError && updated && updated.length > 0) {
            results.push(updated[0]);
            continue;
          }
          
          // 如果更新失败（任务不存在），则插入
          const { data: inserted, error: insertError } = await insforge.database
            .from('tasks')
            .insert(dbTask)
            .select()
            .single();
          
          if (insertError) {
            console.warn(`同步任务 ${dbTask.id} 失败:`, insertError);
          } else if (inserted) {
            results.push(inserted);
          }
        } catch (err: any) {
          console.warn(`同步任务 ${dbTask.id} 失败:`, err);
        }
      }
      
      console.log('任务同步成功:', results.length, '个任务');
    } catch (error: any) {
      console.error('同步任务失败:', {
        message: error?.message,
        statusCode: (error as any)?.statusCode,
      });
      // 不抛出错误，允许部分同步失败
      throw error; // 重新抛出以便 UI 显示错误
    }
  }
}

export default new TaskService();
