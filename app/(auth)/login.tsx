import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const { colors, styles: themeStyles } = useTheme();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('错误', '请输入邮箱和密码');
      return;
    }

    setLoading(true);
    try {
      const response = await login(email, password);
      console.log('登录响应:', response);
      
      // 检查是否需要邮箱验证
      const needsVerification = response?.requireEmailVerification === true || response?.emailVerified === false;
      
      if (needsVerification) {
        // 提示用户邮箱未验证
        Alert.alert(
          '邮箱未验证',
          '您的账户尚未激活。请检查您的邮箱并点击验证链接。',
          [
            { text: '确定' },
            // 如果需要重发功能，可以在这里添加，但目前简单提示即可
          ]
        );
        // 不跳转到 verify-email，因为我们不再支持手动输入验证码（InsForge 发的是链接）
      } else {
        // 已验证，直接进入主应用
        console.log('邮箱已验证，进入主应用');
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      console.error('登录错误详情:', {
        message: error?.message,
        response: error?.response?.data,
        error: error,
      });
      
      let errorMessage = error?.message || '登录失败';
      
      // 转换常见的错误信息为中文
      if (errorMessage.includes('Invalid credentials') || errorMessage.includes('Invalid login credentials')) {
        errorMessage = '账号或密码错误，请检查后重试';
      } else if (errorMessage.includes('Email not confirmed')) {
        errorMessage = '邮箱未验证，请检查您的邮箱';
      } else if (errorMessage.includes('Too many requests')) {
        errorMessage = '尝试次数过多，请稍后再试';
      } else if (errorMessage.includes('User not found')) {
        errorMessage = '用户不存在，请先注册';
      }
      
      if (Platform.OS === 'web') {
        window.alert(`登录失败: ${errorMessage}`);
      } else {
        Alert.alert('登录失败', errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const styles = getStyles(colors, themeStyles);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={[styles.backButtonText, { color: colors.primary }]}>← 返回</Text>
          </TouchableOpacity>

          <Text style={styles.title}>🍅 番茄日程</Text>
          <Text style={styles.subtitle}>登录您的账户</Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="邮箱"
              placeholderTextColor={colors.textSec}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <TextInput
              style={styles.input}
              placeholder="密码"
              placeholderTextColor={colors.textSec}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? '登录中...' : '登录'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => router.push('/(auth)/register')}
            >
              <Text style={styles.linkText}>还没有账户？注册</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getStyles(colors: any, themeStyles: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bgColor,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 24,
    },
    content: {
      width: '100%',
      maxWidth: 400,
      alignSelf: 'center',
    },
    title: {
      fontSize: 32,
      fontWeight: '900',
      color: colors.textMain,
      textAlign: 'center',
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSec,
      textAlign: 'center',
      marginBottom: 32,
    },
    form: {
      gap: 16,
    },
    input: {
      backgroundColor: colors.cardBg,
      borderRadius: themeStyles.borderRadius,
      padding: 16,
      fontSize: 16,
      color: colors.textMain,
      borderWidth: 2,
      borderColor: colors.border,
    },
    button: {
      borderRadius: themeStyles.borderRadius,
      padding: 16,
      alignItems: 'center',
      marginTop: 8,
    },
    primaryButton: {
      backgroundColor: colors.primary,
    },
    buttonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '700',
    },
    linkButton: {
      marginTop: 16,
      alignItems: 'center',
    },
    linkText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    backButton: {
      alignSelf: 'flex-start',
      marginBottom: 16,
      padding: 8,
    },
    backButtonText: {
      fontSize: 16,
      fontWeight: '600',
    },
  });
}

