import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useTasks } from '@/contexts/TasksContext';
import { Task } from '@/types';

interface TaskItemProps {
  task: Task;
  onOpenTimer: (taskId: number) => void;
}

export default function TaskItem({ task, onOpenTimer }: TaskItemProps) {
  const { styles } = useTheme();
  const { toggleTaskStatus, deleteTask } = useTasks();

  const handleDelete = () => {
    Alert.alert('确认删除', '确定要删除此任务吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => deleteTask(task.id),
      },
    ]);
  };

  const renderTomatoes = () => {
    return Array.from({ length: task.count }, (_, i) => (
      <Text
        key={i}
        style={[
          componentStyles.tomato,
          task.status === 'completed' && componentStyles.tomatoCompleted,
        ]}
      >
        🍅
      </Text>
    ));
  };

  return (
    <View
      style={[
        componentStyles.card,
        {
          backgroundColor: styles.colors.cardBg,
          borderRadius: styles.borderRadius,
        },
        task.status === 'completed' && componentStyles.completedCard,
      ]}
    >
      <View style={componentStyles.content}>
        <View style={componentStyles.leftSection}>
          <Text
            style={[
              componentStyles.taskName,
              { color: styles.colors.textMain },
              task.status === 'completed' && componentStyles.completedText,
            ]}
          >
            {task.name}
          </Text>
          <View style={componentStyles.tomatoGrid}>{renderTomatoes()}</View>
        </View>

        <View style={componentStyles.actions}>
          {task.status === 'pending' ? (
            <>
              <TouchableOpacity
                style={[
                  componentStyles.button,
                  componentStyles.focusButton,
                  { backgroundColor: styles.colors.statusOrange },
                ]}
                onPress={() => onOpenTimer(task.id)}
              >
                <Text style={componentStyles.buttonText}>专注</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  componentStyles.button,
                  componentStyles.checkButton,
                  { backgroundColor: styles.colors.statusGreen },
                ]}
                onPress={() => toggleTaskStatus(task.id)}
              >
                <Text style={componentStyles.buttonText}>✔</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[
                componentStyles.button,
                componentStyles.restoreButton,
                { backgroundColor: styles.colors.textSec },
              ]}
              onPress={() => toggleTaskStatus(task.id)}
            >
              <Text style={componentStyles.buttonText}>↩</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              componentStyles.deleteButton,
              { borderColor: styles.colors.statusRed },
            ]}
            onPress={handleDelete}
          >
            <Text style={[componentStyles.deleteText, { color: styles.colors.statusRed }]}>
              ×
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const componentStyles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    }),
    ...(Platform.OS !== 'web' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    }),
  },
  completedCard: {
    opacity: 0.7,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftSection: {
    flex: 1,
    marginRight: 12,
  },
  taskName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  tomatoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tomato: {
    fontSize: 22,
    lineHeight: 1,
  },
  tomatoCompleted: {
    opacity: 0.3,
    transform: [{ scale: 0.9 }],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  focusButton: {},
  checkButton: {},
  restoreButton: {
    marginRight: 6,
    opacity: 0.7,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 2,
    borderRadius: 8,
  },
  deleteText: {
    fontSize: 18,
    fontWeight: '900',
  },
});

