import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useTasks } from '@/contexts/TasksContext';
import { useAuth } from '@/contexts/AuthContext';
import { Theme } from '@/types';
import { themeColors } from '@/constants/colors';

export default function SettingsScreen() {
  const { styles, theme } = useTheme();
  const { settings, resetData, updateTheme, syncSettings } = useSettings();
  const { syncTasks, syncStatus } = useTasks();
  const { logout, state: authState } = useAuth();
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);


  const handleLogout = async () => {
    Alert.alert('确认登出', '登出后数据将仅存储在本地，无法同步到云端。确定要登出吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '登出',
        style: 'destructive',
        onPress: async () => {
          await logout();
          // 登出后留在当前页面，因为未登录也可以使用应用
        },
      },
    ]);
  };

  const handleResetData = () => {
    Alert.alert('确认清空', '确定要清空所有数据吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '清空',
        style: 'destructive',
        onPress: async () => {
          await resetData();
          Alert.alert('成功', '数据已清空');
        },
      },
    ]);
  };

  const handleSync = async () => {
    if (!authState.isAuthenticated) {
      Alert.alert('提示', '请先登录才能同步数据');
      return;
    }

    setSyncing(true);
    try {
      // 同步任务和设置
      await Promise.all([syncTasks(), syncSettings()]);
      Alert.alert('成功', '数据已同步到云端');
    } catch (error: any) {
      console.error('同步失败:', error);
      Alert.alert('同步失败', error?.message || '请检查网络连接后重试');
    } finally {
      setSyncing(false);
    }
  };

  const themes: { key: Theme; color: string; label: string }[] = [
    { key: 'default', color: '#ff4757', label: '活力红' },
    { key: 'ocean', color: '#1e90ff', label: '海洋蓝' },
    { key: 'forest', color: '#00b894', label: '森林绿' },
    { key: 'dark', color: '#2f3640', label: '暗黑' },
  ];


  return (
    <View style={[localStyles.container, { backgroundColor: styles.colors.bgColor }]}>
      <View style={localStyles.header}>
        <Text style={[localStyles.title, { color: styles.colors.textMain }]}>
          ⚙️ 设置
        </Text>
      </View>

      <ScrollView style={localStyles.scrollView} contentContainerStyle={localStyles.content}>
        {/* 主题色彩 */}
        <View style={localStyles.section}>
          <Text style={[localStyles.sectionLabel, { color: styles.colors.textSec }]}>
            主题色彩
          </Text>
          <View style={localStyles.themeGrid}>
            {themes.map((t) => (
              <TouchableOpacity
                key={t.key}
                style={[
                  localStyles.themeButton,
                  {
                    backgroundColor: t.color,
                    borderRadius: theme === t.key ? 50 : 50,
                  },
                  theme === t.key && localStyles.themeButtonActive,
                ]}
                onPress={() => updateTheme(t.key)}
              >
                {theme === t.key && (
                  <View style={localStyles.themeCheck}>
                    <Text style={localStyles.themeCheckText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 账户管理 */}
        <View style={localStyles.section}>
          <Text style={[localStyles.sectionLabel, { color: styles.colors.textSec }]}>
            账户管理
          </Text>
          {authState.isAuthenticated ? (
            <>
              <View style={[localStyles.userInfo, { backgroundColor: styles.colors.bgColor, borderRadius: styles.borderRadius }]}>
                <Text style={[localStyles.userInfoText, { color: styles.colors.textMain }]}>
                  已登录: {authState.user?.email}
                </Text>
                <Text style={[localStyles.userInfoSubtext, { color: styles.colors.textSec }]}>
                  数据已同步到云端
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  localStyles.actionButton,
                  {
                    backgroundColor: styles.colors.primary,
                    borderRadius: styles.borderRadius,
                  },
                ]}
                onPress={handleSync}
                disabled={syncing || syncStatus === 'syncing'}
              >
                {syncing || syncStatus === 'syncing' ? (
                  <View style={localStyles.syncButtonContent}>
                    <ActivityIndicator size="small" color="#ffffff" />
                    <Text style={[localStyles.actionButtonText, { color: '#ffffff', marginLeft: 8 }]}>
                      同步中...
                    </Text>
                  </View>
                ) : (
                  <Text style={[localStyles.actionButtonText, { color: '#ffffff' }]}>
                    🔄 手动同步数据
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  localStyles.actionButton,
                  {
                    backgroundColor: styles.colors.cardBg,
                    borderRadius: styles.borderRadius,
                    marginTop: 8,
                  },
                ]}
                onPress={handleLogout}
              >
                <Text style={[localStyles.actionButtonText, { color: styles.colors.textMain }]}>
                  退出登录
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={[localStyles.userInfo, { backgroundColor: styles.colors.bgColor, borderRadius: styles.borderRadius }]}>
                <Text style={[localStyles.userInfoText, { color: styles.colors.textMain }]}>
                  未登录
                </Text>
                <Text style={[localStyles.userInfoSubtext, { color: styles.colors.textSec }]}>
                  数据仅存储在本地，登录后可同步到云端
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  localStyles.actionButton,
                  {
                    backgroundColor: styles.colors.primary,
                    borderRadius: styles.borderRadius,
                  },
                ]}
                onPress={() => router.push('/(auth)/login')}
              >
                <Text style={[localStyles.actionButtonText, { color: '#ffffff' }]}>
                  登录/注册
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* 课程表设置 */}
        <View style={localStyles.section}>
          <Text style={[localStyles.sectionLabel, { color: styles.colors.textSec }]}>
            课程表设置
          </Text>
          <TouchableOpacity
            style={[
              localStyles.actionButton,
              {
                backgroundColor: styles.colors.cardBg,
                borderRadius: styles.borderRadius,
              },
            ]}
            onPress={() => router.push('/schedule')}
          >
            <Text style={[localStyles.actionButtonText, { color: styles.colors.textMain }]}>
              📅 编辑课程表
            </Text>
          </TouchableOpacity>
        </View>

        {/* 数据管理 */}
        <View style={localStyles.section}>
          <Text style={[localStyles.sectionLabel, { color: styles.colors.textSec }]}>
            数据管理
          </Text>
          <TouchableOpacity
            style={[
              localStyles.actionButton,
              localStyles.dangerButton,
              {
                borderColor: styles.colors.statusRed,
                borderRadius: styles.borderRadius,
              },
            ]}
            onPress={handleResetData}
          >
            <Text style={[localStyles.actionButtonText, { color: styles.colors.statusRed }]}>
              🗑️ 清空所有数据
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  themeGrid: {
    flexDirection: 'row',
    gap: 15,
    flexWrap: 'wrap',
  },
  themeButton: {
    width: 60,
    height: 60,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  themeButtonActive: {
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  themeCheck: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeCheckText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '900',
  },
  styleList: {
    gap: 12,
  },
  styleButton: {
    padding: 16,
    borderWidth: 2,
  },
  styleButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  actionButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  dangerButton: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  syncButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    padding: 16,
    marginBottom: 12,
  },
  userInfoText: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  userInfoSubtext: {
    fontSize: 12,
    fontWeight: '500',
  },
});

