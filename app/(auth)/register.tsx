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

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const { register } = useAuth();
  const router = useRouter();
  const { colors, styles: themeStyles } = useTheme();

  // 实时检查密码匹配
  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    if (text && password && text !== password) {
      setPasswordError('两次输入的密码不一致');
    } else {
      setPasswordError('');
    }
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (confirmPassword && text && confirmPassword !== text) {
      setPasswordError('两次输入的密码不一致');
    } else {
      setPasswordError('');
    }
  };

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert('错误', '请输入邮箱和密码');
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError('两次输入的密码不一致');
      Alert.alert('错误', '两次输入的密码不一致');
      return;
    }

    if (password.length < 6) {
      Alert.alert('错误', '密码长度至少为6位');
      return;
    }

    setLoading(true);
    try {
      const response = await register(email, password, name || undefined);
      console.log('注册响应:', response);
      
      // 默认情况下，新注册的用户需要验证邮箱
      // 如果 emailVerified 为 false 或 requireEmailVerification 为 true，跳转到验证页面
      const needsVerification = response?.requireEmailVerification === true || response?.emailVerified === false;
      
      if (needsVerification) {
        const message = `注册成功！\n\n验证邮件已发送至 ${email}。\n\n1. 请前往邮箱点击验证链接。\n2. 如果浏览器提示“Verification Failed”，请忽略该错误。\n3. 直接返回登录页面。`;
        
        if (Platform.OS === 'web') {
          // Web 平台使用原生 confirm，确保一定能弹出来
          if (window.confirm(message)) {
            router.replace('/(auth)/login');
          } else {
            router.replace('/(auth)/login');
          }
        } else {
          // 原生 App 使用 Alert
          Alert.alert(
            '注册成功',
            message,
            [
              {
                text: '去登录',
                onPress: () => router.replace('/(auth)/login'),
              },
            ]
          );
        }
      } else {
        // 已验证，直接进入主应用
        console.log('邮箱已验证，进入主应用');
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      console.error('注册错误:', error);
      const errorMessage = error?.message || error?.response?.data?.error?.message || '请检查您的输入';
      Alert.alert('注册失败', errorMessage);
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
          <Text style={styles.subtitle}>创建新账户</Text>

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
              placeholder="姓名（可选）"
              placeholderTextColor={colors.textSec}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />

            <TextInput
              style={styles.input}
              placeholder="密码"
              placeholderTextColor={colors.textSec}
              value={password}
              onChangeText={handlePasswordChange}
              secureTextEntry
              autoCapitalize="none"
            />

            <TextInput
              style={styles.input}
              placeholder="确认密码"
              placeholderTextColor={colors.textSec}
              value={confirmPassword}
              onChangeText={handleConfirmPasswordChange}
              secureTextEntry
              autoCapitalize="none"
            />

            {passwordError ? (
              <Text style={[styles.errorText, { color: colors.statusRed }]}>
                {passwordError}
              </Text>
            ) : null}

            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? '注册中...' : '注册'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => router.back()}
            >
              <Text style={styles.linkText}>已有账户？登录</Text>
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
    errorText: {
      fontSize: 14,
      fontWeight: '600',
      marginTop: -8,
      marginBottom: 8,
    },
  });
}

