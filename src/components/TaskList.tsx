import { View, Text, StyleSheet, SectionList } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useTasks } from '@/contexts/TasksContext';
import TaskItem from './TaskItem';
import { Task } from '@/types';

interface TaskListProps {
  onOpenTimer: (taskId: number) => void;
}

export default function TaskList({ onOpenTimer }: TaskListProps) {
  const { styles } = useTheme();
  const { tasks } = useTasks();

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const sections = [
    {
      title: '待办事项 (Pending)',
      data: pendingTasks,
    },
    {
      title: '已完成 (Done)',
      data: completedTasks,
    },
  ];

  return (
    <SectionList
      scrollEnabled={false}
      sections={sections}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <TaskItem task={item} onOpenTimer={onOpenTimer} />
      )}
      renderSectionHeader={({ section }) => (
        <Text
          style={[
            componentStyles.sectionTitle,
            { color: styles.colors.textSec },
          ]}
        >
          {section.title}
        </Text>
      )}
      renderSectionFooter={() => <View style={{ height: 16 }} />}
      contentContainerStyle={componentStyles.listContent}
      stickySectionHeadersEnabled={false}
    />
  );
}

const componentStyles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 30,
    marginBottom: 12,
    marginLeft: 5,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

