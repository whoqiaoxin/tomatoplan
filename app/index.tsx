import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { state } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!state.isLoading) {
      // 无论是否登录，都直接进入主应用
      // 未登录用户可以使用本地数据，登录后可以同步到云端
      router.replace('/(tabs)');
    }
  }, [state.isLoading]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#ff4757" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffe5e5',
  },
});
