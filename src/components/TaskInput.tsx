import { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useTasks } from '@/contexts/TasksContext';

export default function TaskInput() {
  const { styles } = useTheme();
  const { addTask } = useTasks();
  const [taskName, setTaskName] = useState('');
  const [tomatoCount, setTomatoCount] = useState('1');

  const handleAddTask = async () => {
    const name = taskName.trim();
    if (!name) {
      Alert.alert('提示', '请输入任务名称');
      return;
    }

    const count = parseInt(tomatoCount, 10);
    if (isNaN(count) || count < 1 || count > 10) {
      Alert.alert('提示', '番茄数必须在1-10之间');
      return;
    }

    try {
      await addTask(name, count);
      setTaskName('');
      setTomatoCount('1');
    } catch (error: any) {
      Alert.alert('错误', error.message || '添加任务失败');
    }
  };

  return (
    <View style={[componentStyles.card, { backgroundColor: styles.colors.cardBg, borderRadius: styles.borderRadius }]}>
      <View style={componentStyles.inputRow}>
        <TextInput
          style={[
            componentStyles.textInput,
            {
              backgroundColor: styles.colors.cardBg,
              color: styles.colors.textMain,
              borderColor: styles.colors.border,
              borderRadius: styles.borderRadius,
            },
          ]}
          placeholder="新任务..."
          placeholderTextColor={styles.colors.textSec}
          value={taskName}
          onChangeText={setTaskName}
          onSubmitEditing={handleAddTask}
        />
        <TextInput
          style={[
            componentStyles.numberInput,
            {
              backgroundColor: styles.colors.cardBg,
              color: styles.colors.textMain,
              borderColor: styles.colors.border,
              borderRadius: styles.borderRadius,
            },
          ]}
          value={tomatoCount}
          onChangeText={setTomatoCount}
          keyboardType="numeric"
          maxLength={2}
        />
        <TouchableOpacity
          style={[
            componentStyles.addButton,
            {
              backgroundColor: styles.colors.primary,
              borderRadius: styles.borderRadius,
            },
          ]}
          onPress={handleAddTask}
        >
          <Text style={componentStyles.addButtonText}>＋</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const componentStyles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    }),
    ...(Platform.OS !== 'web' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
    }),
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    fontWeight: '600',
    borderWidth: 2,
  },
  numberInput: {
    width: 75,
    padding: 14,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    borderWidth: 2,
  },
  addButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
    }),
    ...(Platform.OS !== 'web' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
    }),
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '700',
  },
});

