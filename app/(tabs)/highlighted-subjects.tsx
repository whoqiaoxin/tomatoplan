import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useSettings } from '@/contexts/SettingsContext';

export default function HighlightedSubjectsScreen() {
  const { styles } = useTheme();
  const { settings, updateHighlightedSubjects, toggleHighlightSubject } = useSettings();
  const router = useRouter();
  const [newSubject, setNewSubject] = useState('');

  // 从课程表中提取所有唯一的课程名称
  const allSubjects = Array.from(
    new Set(settings.schedule.flat().filter(s => s && s.trim() !== ''))
  ).sort();

  const handleAddSubject = () => {
    const subject = newSubject.trim();
    if (!subject) {
      Alert.alert('提示', '请输入课程名称');
      return;
    }
    if (settings.highlightedSubjects.includes(subject)) {
      Alert.alert('提示', '该课程已在突出显示列表中');
      return;
    }
    updateHighlightedSubjects([...settings.highlightedSubjects, subject]);
    setNewSubject('');
  };

  const handleRemoveSubject = (subject: string) => {
    Alert.alert('确认', `确定要从突出显示列表中移除"${subject}"吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '移除',
        style: 'destructive',
        onPress: () => {
          updateHighlightedSubjects(
            settings.highlightedSubjects.filter(s => s !== subject)
          );
        },
      },
    ]);
  };

  return (
    <View style={[localStyles.container, { backgroundColor: styles.colors.bgColor }]}>
      <View style={localStyles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[localStyles.backButton, { color: styles.colors.primary }]}>← 返回</Text>
        </TouchableOpacity>
        <Text style={[localStyles.title, { color: styles.colors.textMain }]}>
          突出显示课程
        </Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={localStyles.scrollView} contentContainerStyle={localStyles.content}>
        <View style={[localStyles.infoCard, { backgroundColor: styles.colors.bgColor, borderRadius: styles.borderRadius }]}>
          <Text style={[localStyles.infoText, { color: styles.colors.textSec }]}>
            ⭐ 突出显示的课程会在课程表中以红色高亮显示，方便快速识别重要课程。
          </Text>
        </View>

        {/* 添加新课程 */}
        <View style={localStyles.section}>
          <Text style={[localStyles.sectionLabel, { color: styles.colors.textSec }]}>
            添加课程
          </Text>
          <View style={localStyles.addRow}>
            <TextInput
              style={[
                localStyles.input,
                {
                  backgroundColor: styles.colors.cardBg,
                  color: styles.colors.textMain,
                  borderColor: styles.colors.border,
                  borderRadius: styles.borderRadius,
                },
              ]}
              placeholder="输入课程名称"
              placeholderTextColor={styles.colors.textSec}
              value={newSubject}
              onChangeText={setNewSubject}
              onSubmitEditing={handleAddSubject}
            />
            <TouchableOpacity
              style={[
                localStyles.addButton,
                { backgroundColor: styles.colors.primary, borderRadius: styles.borderRadius },
              ]}
              onPress={handleAddSubject}
            >
              <Text style={localStyles.addButtonText}>添加</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 当前突出显示的课程 */}
        <View style={localStyles.section}>
          <Text style={[localStyles.sectionLabel, { color: styles.colors.textSec }]}>
            已突出显示 ({settings.highlightedSubjects.length})
          </Text>
          {settings.highlightedSubjects.length === 0 ? (
            <View style={[localStyles.emptyCard, { backgroundColor: styles.colors.bgColor, borderRadius: styles.borderRadius }]}>
              <Text style={[localStyles.emptyText, { color: styles.colors.textSec }]}>
                暂无突出显示的课程
              </Text>
            </View>
          ) : (
            <View style={localStyles.subjectList}>
              {settings.highlightedSubjects.map((subject) => (
                <View
                  key={subject}
                  style={[
                    localStyles.subjectItem,
                    {
                      backgroundColor: '#fceceb',
                      borderColor: '#e74c3c',
                      borderRadius: styles.borderRadius,
                    },
                  ]}
                >
                  <Text style={[localStyles.subjectText, { color: '#c0392b' }]}>
                    ⭐ {subject}
                  </Text>
                  <TouchableOpacity
                    style={localStyles.removeButton}
                    onPress={() => handleRemoveSubject(subject)}
                  >
                    <Text style={[localStyles.removeButtonText, { color: '#e74c3c' }]}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 快速选择：从课程表中选择 */}
        <View style={localStyles.section}>
          <Text style={[localStyles.sectionLabel, { color: styles.colors.textSec }]}>
            快速选择（从课程表中）
          </Text>
          {allSubjects.length === 0 ? (
            <View style={[localStyles.emptyCard, { backgroundColor: styles.colors.bgColor, borderRadius: styles.borderRadius }]}>
              <Text style={[localStyles.emptyText, { color: styles.colors.textSec }]}>
                课程表为空
              </Text>
            </View>
          ) : (
            <View style={localStyles.subjectList}>
              {allSubjects.map((subject) => {
                const isHighlighted = settings.highlightedSubjects.includes(subject);
                return (
                  <TouchableOpacity
                    key={subject}
                    style={[
                      localStyles.subjectItem,
                      {
                        backgroundColor: isHighlighted ? '#fceceb' : styles.colors.cardBg,
                        borderColor: isHighlighted ? '#e74c3c' : styles.colors.border,
                        borderRadius: styles.borderRadius,
                      },
                    ]}
                    onPress={() => toggleHighlightSubject(subject)}
                  >
                    <Text
                      style={[
                        localStyles.subjectText,
                        {
                          color: isHighlighted ? '#c0392b' : styles.colors.textMain,
                          fontWeight: isHighlighted ? '900' : '600',
                        },
                      ]}
                    >
                      {isHighlighted ? '⭐' : '○'} {subject}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
  },
  backButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  infoCard: {
    padding: 16,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  addRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    borderWidth: 2,
  },
  addButton: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  subjectList: {
    gap: 10,
  },
  subjectItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
  },
  subjectText: {
    fontSize: 16,
    fontWeight: '700',
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    fontSize: 20,
    fontWeight: '900',
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});

