import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useTasks } from '@/contexts/TasksContext';
import { useAuth } from '@/contexts/AuthContext';
import Dashboard from '@/components/Dashboard';
import TaskInput from '@/components/TaskInput';
import TaskList from '@/components/TaskList';
import ScheduleCompact from '@/components/ScheduleCompact';
import TimerModal from '@/components/TimerModal';

export default function HomeScreen() {
  const { styles } = useTheme();
  const { syncSettings } = useSettings();
  const { syncTasks, syncStatus } = useTasks();
  const { state: authState } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [timerTaskId, setTimerTaskId] = useState<number | null>(null);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // 只有在登录状态下才同步
      if (authState.isAuthenticated) {
        await Promise.all([syncSettings(), syncTasks()]);
      }
    } catch (error) {
      console.error('刷新失败:', error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={[localStyles.container, { backgroundColor: styles.colors.bgColor }]}>
      <ScrollView
        style={localStyles.scrollView}
        contentContainerStyle={localStyles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={styles.colors.primary}
          />
        }
      >
        <View style={localStyles.header}>
          <Text style={[localStyles.title, { color: styles.colors.textMain }]}>
            🍅 番茄日程
          </Text>
          {authState.isAuthenticated ? (
            <View style={localStyles.authStatus}>
              <Text style={[localStyles.authText, { color: styles.colors.statusGreen }]}>
                ✓ 已登录: {authState.user?.email}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[localStyles.loginButton, { backgroundColor: styles.colors.primary, borderRadius: styles.borderRadius }]}
              onPress={() => router.push('/(auth)/login')}
            >
              <Text style={localStyles.loginButtonText}>登录/注册</Text>
            </TouchableOpacity>
          )}
        </View>

        <Dashboard onOpenTimer={setTimerTaskId} />

        <TaskInput />

        <TaskList onOpenTimer={setTimerTaskId} />

        <ScheduleCompact />
      </ScrollView>

      {timerTaskId !== null && (
        <TimerModal
          taskId={timerTaskId}
          onClose={() => setTimerTaskId(null)}
        />
      )}
    </View>
  );
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
    flex: 1,
  },
  authStatus: {
    marginLeft: 12,
  },
  authText: {
    fontSize: 12,
    fontWeight: '600',
  },
  loginButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});

