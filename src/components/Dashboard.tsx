import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@/contexts/ThemeContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useTasks } from '@/contexts/TasksContext';
import {
  calculateAvailableTomatoes,
  calculateTimeLeft,
  calculateTimeStatus,
  calculateTaskStats,
  formatTimeDisplay,
} from '@/utils/timeUtils';

interface DashboardProps {
  onOpenTimer: (taskId: number) => void;
}

export default function Dashboard({ onOpenTimer }: DashboardProps) {
  const { styles } = useTheme();
  const { settings, updateDeadline } = useSettings();
  const { tasks } = useTasks();
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0 });
  const [availableTomatoes, setAvailableTomatoes] = useState(0);

  // 解析截止时间
  const [deadlineHours, deadlineMinutes] = settings.deadline.split(':').map(Number);
  const deadlineDate = new Date();
  deadlineDate.setHours(deadlineHours, deadlineMinutes, 0, 0);

  // 实时更新剩余时间和可用番茄数
  useEffect(() => {
    const update = () => {
      const time = calculateTimeLeft(settings.deadline);
      const tomatoes = calculateAvailableTomatoes(settings.deadline);
      setTimeLeft(time);
      setAvailableTomatoes(tomatoes);
    };

    update();
    const interval = setInterval(update, 60000); // 每分钟更新一次

    return () => clearInterval(interval);
  }, [settings.deadline]);

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const hours = selectedDate.getHours().toString().padStart(2, '0');
      const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
      updateDeadline(`${hours}:${minutes}`);
    }
  };

  const stats = calculateTaskStats(tasks);
  const status = calculateTimeStatus(availableTomatoes, stats.required);

  const statusStyles = {
    sufficient: { bg: styles.colors.statusGreenBg, text: styles.colors.statusGreen },
    tight: { bg: styles.colors.statusOrangeBg, text: styles.colors.statusOrange },
    insufficient: { bg: styles.colors.statusRedBg, text: styles.colors.statusRed },
  };

  const currentStatusStyle = statusStyles[status.type];

  return (
    <View style={[componentStyles.card, { backgroundColor: styles.colors.cardBg, borderRadius: styles.borderRadius }]}>
      <View style={componentStyles.header}>
        <View>
          <Text style={[componentStyles.label, { color: styles.colors.textSec }]}>
            今日截止
          </Text>
          <TouchableOpacity onPress={() => setShowTimePicker(true)}>
            <Text style={[componentStyles.timeInput, { color: styles.colors.primary }]}>
              {settings.deadline}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={componentStyles.statsRight}>
          <Text style={[componentStyles.statsBig, { color: styles.colors.textMain }]}>
            {formatTimeDisplay(timeLeft.hours, timeLeft.minutes)}
          </Text>
          <Text style={[componentStyles.statsSub, { color: styles.colors.textSec }]}>
            可用: {availableTomatoes} 🍅
          </Text>
        </View>
      </View>

      <View
        style={[
          componentStyles.statusBar,
          { backgroundColor: currentStatusStyle.bg, borderRadius: styles.borderRadius },
        ]}
      >
        <Text style={{ fontSize: 20, marginRight: 8 }}>{status.icon}</Text>
        <Text style={[componentStyles.statusText, { color: currentStatusStyle.text }]}>
          {status.text}
        </Text>
      </View>

      <Text style={[componentStyles.summary, { color: styles.colors.textSec }]}>
        待办 <Text style={[componentStyles.highlight, { color: styles.colors.primary }]}>
          {stats.required}
        </Text> 🍅 &nbsp;|&nbsp; 完成{' '}
        <Text style={{ color: styles.colors.textSec }}>{stats.used}</Text> 🍅
      </Text>

      {showTimePicker && (
        <DateTimePicker
          value={deadlineDate}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={handleTimeChange}
        />
      )}
    </View>
  );
}

const componentStyles = StyleSheet.create({
  card: {
    padding: 24,
    marginBottom: 16,
    // Web 平台使用 boxShadow
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    } : {
      // 原生平台使用 shadowColor 等属性
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 3,
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    marginBottom: 15,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 5,
  },
  timeInput: {
    fontSize: 28,
    fontWeight: '900',
  },
  statsRight: {
    alignItems: 'flex-end',
  },
  statsBig: {
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 1,
    marginBottom: 5,
  },
  statsSub: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusBar: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '700',
  },
  summary: {
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '500',
  },
  highlight: {
    fontWeight: '800',
    fontSize: 17,
  },
});

