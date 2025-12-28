import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useSettings } from '@/contexts/SettingsContext';
import { weekDays } from '@/constants/schedule';

export default function ScheduleScreen() {
  const { styles } = useTheme();
  const { settings, updateSchedule, toggleHighlightSubject } = useSettings();
  const router = useRouter();
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editMode, setEditMode] = useState<'edit' | 'highlight'>('edit');

  const handleCellPress = (row: number, col: number) => {
    if (editMode === 'highlight') {
      // 切换突出显示状态
      const subject = settings.schedule[row][col];
      if (subject) {
        toggleHighlightSubject(subject);
      }
    } else {
      // 编辑课程名称
      setEditingCell({ row, col });
      setEditValue(settings.schedule[row][col]);
    }
  };

  const handleSaveEdit = async () => {
    if (editingCell) {
      const newSchedule = [...settings.schedule];
      newSchedule[editingCell.row][editingCell.col] = editValue.trim() || '';
      await updateSchedule(newSchedule);
      setEditingCell(null);
      setEditValue('');
    }
  };

  const day = new Date().getDay();

  return (
    <View style={[localStyles.container, { backgroundColor: styles.colors.bgColor }]}>
      <View style={localStyles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[localStyles.backButton, { color: styles.colors.primary }]}>← 返回</Text>
        </TouchableOpacity>
        <Text style={[localStyles.title, { color: styles.colors.textMain }]}>课程表</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* 编辑模式切换 */}
      <View style={[localStyles.modeSelector, { backgroundColor: styles.colors.cardBg, borderRadius: styles.borderRadius }]}>
        <TouchableOpacity
          style={[
            localStyles.modeButton,
            editMode === 'edit' && {
              backgroundColor: styles.colors.primary,
              borderRadius: styles.borderRadius,
            },
          ]}
          onPress={() => setEditMode('edit')}
        >
          <Text
            style={[
              localStyles.modeButtonText,
              { color: editMode === 'edit' ? '#ffffff' : styles.colors.textMain },
            ]}
          >
            ✏️ 编辑课程
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            localStyles.modeButton,
            editMode === 'highlight' && {
              backgroundColor: styles.colors.primary,
              borderRadius: styles.borderRadius,
            },
          ]}
          onPress={() => setEditMode('highlight')}
        >
          <Text
            style={[
              localStyles.modeButtonText,
              { color: editMode === 'highlight' ? '#ffffff' : styles.colors.textMain },
            ]}
          >
            ⭐ 设置突出
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={localStyles.tableContainer}>
          <View style={localStyles.table}>
            {/* 表头 */}
            <View style={localStyles.tableRow}>
              <View style={[localStyles.tableCell, localStyles.headerCell]}>
                <Text style={[localStyles.headerText, { color: styles.colors.textSec }]}>节次</Text>
              </View>
              {weekDays.slice(1, 6).map((dayName, colIndex) => (
                <View
                  key={colIndex}
                  style={[
                    localStyles.tableCell,
                    localStyles.headerCell,
                    day === colIndex + 1 && {
                      backgroundColor: styles.colors.statusOrangeBg,
                    },
                  ]}
                >
                  <Text
                    style={[
                      localStyles.headerText,
                      { color: styles.colors.textSec },
                      day === colIndex + 1 && { color: styles.colors.primary, fontWeight: '800' },
                    ]}
                  >
                    {dayName}
                  </Text>
                </View>
              ))}
            </View>

            {/* 课程行 */}
            {settings.schedule.map((row, rowIndex) => (
              <View key={rowIndex} style={localStyles.tableRow}>
                <View style={[localStyles.tableCell, localStyles.indexCell]}>
                  <Text style={[localStyles.indexText, { color: styles.colors.textSec }]}>
                    第{rowIndex + 1}节
                  </Text>
                </View>
                {row.map((subject, colIndex) => {
                  const isHighlighted = settings.highlightedSubjects.includes(subject);
                  const isToday = day === colIndex + 1;
                  return (
                    <TouchableOpacity
                      key={colIndex}
                      style={[
                        localStyles.tableCell,
                        {
                          backgroundColor: styles.colors.cardBg,
                          borderRadius: styles.borderRadius,
                        },
                        isToday && { backgroundColor: styles.colors.statusOrangeBg },
                        isHighlighted && {
                          backgroundColor: '#fceceb',
                          borderColor: '#e74c3c',
                          borderWidth: 1,
                        },
                        editMode === 'highlight' && subject && {
                          borderWidth: 2,
                          borderColor: isHighlighted ? '#e74c3c' : styles.colors.border,
                        },
                      ]}
                      onPress={() => handleCellPress(rowIndex, colIndex)}
                    >
                      <Text
                        style={[
                          localStyles.cellText,
                          { color: styles.colors.textMain },
                          isHighlighted && { color: '#c0392b', fontWeight: '900' },
                          isToday && { color: styles.colors.primary, fontWeight: '800' },
                        ]}
                      >
                        {subject || '点击编辑'}
                      </Text>
                      {editMode === 'highlight' && subject && isHighlighted && (
                        <Text style={localStyles.highlightIndicator}>⭐</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* 编辑模态框 - 仅在编辑模式下显示 */}
      <Modal
        visible={editingCell !== null && editMode === 'edit'}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingCell(null)}
      >
        <View style={localStyles.modalOverlay}>
          <View
            style={[
              localStyles.modalContent,
              {
                backgroundColor: styles.colors.cardBg,
                borderRadius: styles.borderRadius,
              },
            ]}
          >
            <Text style={[localStyles.modalTitle, { color: styles.colors.textMain }]}>
              {editMode === 'edit' ? '编辑课程' : '设置突出显示'}
            </Text>
            {editMode === 'highlight' && editingCell && (
              <Text style={[localStyles.modalHint, { color: styles.colors.textSec }]}>
                点击课程单元格可切换突出显示状态
              </Text>
            )}
            {editMode === 'edit' ? (
              <>
                <TextInput
                  style={[
                    localStyles.modalInput,
                    {
                      backgroundColor: styles.colors.bgColor,
                      color: styles.colors.textMain,
                      borderColor: styles.colors.border,
                      borderRadius: styles.borderRadius,
                    },
                  ]}
                  value={editValue}
                  onChangeText={setEditValue}
                  placeholder="输入课程名称"
                  placeholderTextColor={styles.colors.textSec}
                  autoFocus
                />
                <View style={localStyles.modalButtons}>
                  <TouchableOpacity
                    style={[
                      localStyles.modalButton,
                      { backgroundColor: styles.colors.bgColor, borderRadius: styles.borderRadius },
                    ]}
                    onPress={() => setEditingCell(null)}
                  >
                    <Text style={[localStyles.modalButtonText, { color: styles.colors.textMain }]}>
                      取消
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      localStyles.modalButton,
                      { backgroundColor: styles.colors.primary, borderRadius: styles.borderRadius },
                    ]}
                    onPress={handleSaveEdit}
                  >
                    <Text style={localStyles.modalButtonText}>保存</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <View style={localStyles.modalButtons}>
                <TouchableOpacity
                  style={[
                    localStyles.modalButton,
                    { backgroundColor: styles.colors.primary, borderRadius: styles.borderRadius },
                  ]}
                  onPress={() => setEditingCell(null)}
                >
                  <Text style={localStyles.modalButtonText}>知道了</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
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
  tableContainer: {
    padding: 16,
  },
  table: {
    minWidth: 550,
  },
  tableRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  tableCell: {
    padding: 12,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCell: {
    minWidth: 90,
  },
  indexCell: {
    minWidth: 90,
  },
  headerText: {
    fontSize: 14,
    fontWeight: '800',
  },
  indexText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cellText: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 16,
  },
  modalInput: {
    padding: 16,
    fontSize: 16,
    borderWidth: 2,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  modeSelector: {
    flexDirection: 'row',
    margin: 16,
    padding: 4,
    gap: 8,
  },
  modeButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  highlightIndicator: {
    position: 'absolute',
    top: 2,
    right: 2,
    fontSize: 12,
  },
  modalHint: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
});

