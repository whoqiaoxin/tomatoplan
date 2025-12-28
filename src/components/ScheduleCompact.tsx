import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useSettings } from '@/contexts/SettingsContext';
import { weekDays } from '@/constants/schedule';

export default function ScheduleCompact() {
  const { styles } = useTheme();
  const { settings } = useSettings();
  const router = useRouter();

  const day = new Date().getDay();
  const dayIndex = day - 1; // 0-4 for Monday-Friday

  const morningClasses = day >= 1 && day <= 5 ? settings.schedule.slice(0, 4).map(row => row[dayIndex]) : [];
  const afternoonClasses = day >= 1 && day <= 5 ? settings.schedule.slice(4, 8).map(row => row[dayIndex]) : [];

  const isHighlighted = (subject: string) => settings.highlightedSubjects.includes(subject);

  return (
    <View style={[componentStyles.card, { backgroundColor: styles.colors.cardBg, borderRadius: styles.borderRadius }]}>
      <View style={componentStyles.container}>
        {/* 左侧：星期 */}
        <View style={componentStyles.left}>
          <Text style={[componentStyles.dayText, { color: styles.colors.primary }]}>
            {weekDays[day]}
          </Text>
          <Text style={[componentStyles.label, { color: styles.colors.textSec }]}>
            今日课程
          </Text>
        </View>

        {/* 中间：课程 */}
        <View style={componentStyles.middle}>
          {day === 0 || day === 6 ? (
            <View style={componentStyles.weekendContainer}>
              <Text style={[componentStyles.weekendText, { color: styles.colors.textSec }]}>
                🎉 周末愉快！
              </Text>
            </View>
          ) : (
            <>
              <View style={componentStyles.row}>
                <Text style={[componentStyles.period, { color: styles.colors.textSec }]}>
                  上午
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={componentStyles.pillContainer}>
                    {morningClasses.map((subject, i) => (
                      <View
                        key={i}
                        style={[
                          componentStyles.pill,
                          {
                            backgroundColor: styles.colors.bgColor,
                            borderRadius: styles.borderRadius,
                          },
                          isHighlighted(subject) && {
                            backgroundColor: '#fceceb',
                            borderColor: '#e74c3c',
                            borderWidth: 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            componentStyles.pillText,
                            { color: styles.colors.textMain },
                            isHighlighted(subject) && { color: '#c0392b', fontWeight: '900' },
                          ]}
                        >
                          {subject}
                        </Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
              <View style={componentStyles.row}>
                <Text style={[componentStyles.period, { color: styles.colors.textSec }]}>
                  下午
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={componentStyles.pillContainer}>
                    {afternoonClasses.map((subject, i) => (
                      <View
                        key={i}
                        style={[
                          componentStyles.pill,
                          {
                            backgroundColor: styles.colors.bgColor,
                            borderRadius: styles.borderRadius,
                          },
                          isHighlighted(subject) && {
                            backgroundColor: '#fceceb',
                            borderColor: '#e74c3c',
                            borderWidth: 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            componentStyles.pillText,
                            { color: styles.colors.textMain },
                            isHighlighted(subject) && { color: '#c0392b', fontWeight: '900' },
                          ]}
                        >
                          {subject}
                        </Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </>
          )}
        </View>

        {/* 右侧：按钮 */}
        <View style={componentStyles.right}>
          <TouchableOpacity
            style={componentStyles.button}
            onPress={() => router.push('/schedule')}
          >
            <Text style={componentStyles.buttonIcon}>📅</Text>
            <Text style={[componentStyles.buttonText, { color: styles.colors.textSec }]}>
              全表
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const componentStyles = StyleSheet.create({
  card: {
    padding: 15,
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
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 15,
  },
  left: {
    width: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 2,
    borderRightColor: 'rgba(0,0,0,0.05)',
    paddingRight: 15,
  },
  dayText: {
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
  middle: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  period: {
    fontSize: 12,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pillContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  weekendContainer: {
    alignItems: 'center',
  },
  weekendText: {
    fontWeight: 'bold',
  },
  right: {
    justifyContent: 'center',
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(0,0,0,0.05)',
    paddingLeft: 15,
  },
  button: {
    alignItems: 'center',
    gap: 4,
  },
  buttonIcon: {
    fontSize: 20,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
});

