import { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import authService from '@/services/authService';

export default function VerifyEmailScreen() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [autoSent, setAutoSent] = useState(false);
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; autoSend?: string }>();
  const { colors, styles: themeStyles } = useTheme();

  // 页面加载时，如果需要自动发送验证码
  useEffect(() => {
    if (params.autoSend === 'true' && !autoSent) {
      setAutoSent(true);
      // 静默尝试发送，如果失败也不显示错误（因为可能不支持重新发送）
      handleResend(true);
    }
  }, [params.autoSend]);

  const handleVerify = async () => {
    if (!code || code.length < 4) {
      Alert.alert('错误', '请输入验证码');
      return;
    }

    setLoading(true);
    try {
      console.log('开始验证验证码:', code);
      const result = await authService.verifyEmail(code);
      console.log('验证结果:', result);
      
      if (result.success) {
        // 验证成功后，尝试刷新用户信息并获取 token
        // 可能需要重新登录
        Alert.alert('成功', '邮箱验证成功！', [
          {
            text: '确定',
            onPress: async () => {
              // 验证成功后，可能需要重新登录以获取 token
              // 或者直接进入主应用（如果已经有 token）
              try {
                // 刷新用户信息
                const { useAuth } = await import('@/contexts/AuthContext');
                // 这里暂时直接跳转，让应用自动处理认证状态
                router.replace('/(tabs)');
              } catch (e) {
                console.error('跳转失败:', e);
                router.replace('/(tabs)');
              }
            },
          },
        ]);
      } else {
        Alert.alert('验证失败', '验证码不正确，请重试');
      }
    } catch (error: any) {
      console.error('验证失败:', error);
      Alert.alert('验证失败', error.message || '请检查验证码是否正确');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (silent: boolean = false) => {
    setResending(true);
    try {
      const result = await authService.resendVerificationCode();
      if (result.success) {
        if (!silent) {
          Alert.alert('成功', '验证码已重新发送到您的邮箱');
        } else {
          console.log('验证码已自动发送');
        }
      } else {
        // 如果重新发送失败（可能不支持），显示提示信息
        if (!silent) {
          Alert.alert('提示', result.message || '验证码已在注册时发送到您的邮箱，请检查邮箱收件箱');
        } else {
          console.log('重新发送验证码失败，但验证码可能已在注册时发送');
        }
      }
    } catch (error: any) {
      console.error('发送验证码失败:', error);
      if (!silent) {
        Alert.alert('提示', '验证码已在注册时发送到您的邮箱，请检查邮箱收件箱');
      }
    } finally {
      setResending(false);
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
          <Text style={styles.title}>📧 验证邮箱</Text>
          <Text style={styles.subtitle}>
            我们已向 {params.email || '您的邮箱'} 发送了验证码
          </Text>
          <Text style={styles.hint}>
            请输入您收到的验证码以完成邮箱验证{'\n'}
            （验证码在注册时已发送，请检查邮箱收件箱）
          </Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="输入验证码"
              placeholderTextColor={colors.textSec}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              autoFocus
            />

            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={handleVerify}
              disabled={loading || !code}
            >
              <Text style={styles.buttonText}>
                {loading ? '验证中...' : '验证'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={handleResend}
              disabled={resending}
            >
              <Text style={[styles.linkText, resending && styles.linkTextDisabled]}>
                {resending ? '发送中...' : '重新发送验证码'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => router.back()}
            >
              <Text style={styles.linkText}>返回</Text>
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
      marginBottom: 8,
    },
    hint: {
      fontSize: 14,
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
      fontSize: 20,
      color: colors.textMain,
      borderWidth: 2,
      borderColor: colors.border,
      textAlign: 'center',
      letterSpacing: 8,
      fontWeight: '700',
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
      marginTop: 8,
      alignItems: 'center',
    },
    linkText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    linkTextDisabled: {
      color: colors.textSec,
      opacity: 0.5,
    },
  });
}

