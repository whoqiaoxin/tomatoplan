import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
  Platform,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import { useTheme } from '@/contexts/ThemeContext';
import { useTasks } from '@/contexts/TasksContext';
import { useTimer } from '@/hooks/useTimer';

interface TimerModalProps {
  taskId: number;
  onClose: () => void;
}

export default function TimerModal({ taskId, onClose }: TimerModalProps) {
  const { styles } = useTheme();
  const { tasks, toggleTaskStatus } = useTasks();
  const task = tasks.find((t: { id: number }) => t.id === taskId);

  if (!task) return null;

  const totalSeconds = task.count * 30 * 60;
  const { timeLeft, isRunning, start, pause, reset } = useTimer(totalSeconds);

  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      handleComplete();
    }
  }, [timeLeft, isRunning]);

  const handleComplete = async () => {
    // 发送通知
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🍅 专注完成！',
        body: `恭喜完成 "${task.name}" 的专注时间！`,
        sound: true,
      },
      trigger: null,
    });

    Alert.alert('恭喜！', '专注完成！', [
      {
        text: '标记为完成',
        onPress: () => {
          toggleTaskStatus(taskId);
          onClose();
        },
      },
      { text: '继续', onPress: onClose },
    ]);
  };

  const handleToggle = () => {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  };

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const displayTime =
    hours > 0
      ? `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      : `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // 计算番茄可视化
  const SECONDS_PER_TOMATO = 30 * 60;
  const tomatoesLeft = timeLeft / SECONDS_PER_TOMATO;
  const fullTomatoes = Math.floor(tomatoesLeft);
  const partialTomato = tomatoesLeft - fullTomatoes;

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={componentStyles.overlay}>
        <View
          style={[
            componentStyles.modalCard,
            {
              backgroundColor: styles.colors.cardBg,
              borderRadius: styles.borderRadius,
            },
          ]}
        >
          <Text style={[componentStyles.label, { color: styles.colors.textSec }]}>
            FOCUS MODE
          </Text>
          <Text
            style={[
              componentStyles.taskName,
              { color: styles.colors.primary },
            ]}
          >
            {task.name}
          </Text>

          {/* 番茄可视化 */}
          <View style={componentStyles.tomatoContainer}>
            {Array.from({ length: fullTomatoes }, (_, i) => (
              <Text key={i} style={componentStyles.tomato}>
                🍅
              </Text>
            ))}
            {partialTomato > 0 && (
              <Animated.View
                style={[
                  componentStyles.partialTomato,
                  {
                    width: `${(partialTomato * 100).toFixed(1)}%`,
                  },
                ]}
              >
                <Text style={componentStyles.tomato}>🍅</Text>
              </Animated.View>
            )}
          </View>

          <Text
            style={[
              componentStyles.timerDisplay,
              { color: styles.colors.textMain },
              hours > 0 && componentStyles.timerDisplayLarge,
            ]}
          >
            {displayTime}
          </Text>

          <View style={componentStyles.buttons}>
            <TouchableOpacity
              style={[
                componentStyles.primaryButton,
                { backgroundColor: styles.colors.primary, borderRadius: styles.borderRadius },
              ]}
              onPress={handleToggle}
            >
              <Text style={componentStyles.buttonText}>
                {isRunning ? '暂停' : '开始'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                componentStyles.secondaryButton,
                {
                  backgroundColor: styles.colors.bgColor,
                  borderRadius: styles.borderRadius,
                },
              ]}
              onPress={onClose}
            >
              <Text
                style={[componentStyles.buttonText, { color: styles.colors.textMain }]}
              >
                退出
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const componentStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    padding: 30,
    alignItems: 'center',
    elevation: 10,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    }),
    ...(Platform.OS !== 'web' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 20 },
      shadowOpacity: 0.3,
      shadowRadius: 60,
    }),
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 5,
  },
  taskName: {
    fontSize: 24,
    fontWeight: '900',
    marginTop: 15,
    marginBottom: 5,
    textAlign: 'center',
  },
  tomatoContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    marginBottom: 5,
    height: 35,
    flexWrap: 'wrap',
  },
  tomato: {
    fontSize: 32,
    lineHeight: 1,
  },
  partialTomato: {
    overflow: 'hidden',
    alignItems: 'flex-start',
  },
  timerDisplay: {
    fontSize: 72,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    marginBottom: 20,
  },
  timerDisplayLarge: {
    fontSize: 56,
  },
  buttons: {
    flexDirection: 'row',
    gap: 15,
    width: '100%',
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});

