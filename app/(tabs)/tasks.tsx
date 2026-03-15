import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { CosmicBackground } from '@/components/CosmicBackground';
import { TaskItem } from '@/components/TaskItem';
import { useApp } from '@/context/AppContext';
import { Task, TaskPriority, PRIORITY_CONFIG } from '@/services/mockApi';
import { COLORS } from '@/constants/colors';
import { PrimaryButton } from '@/components/PrimaryButton';

type Filter = 'all' | 'pending' | 'completed';

const CATEGORIES: { key: Task['category']; label: string }[] = [
  { key: 'creative', label: 'Creative' },
  { key: 'financial', label: 'Financial' },
  { key: 'communication', label: 'Comms' },
  { key: 'health', label: 'Health' },
];

const DURATIONS = ['15 min', '30 min', '45 min', '1 hr', '2 hr', '3 hr', '4 hr+'];

const START_TIMES = [
  '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM',
  '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM',
];

const PRIORITIES: { key: TaskPriority; label: string; icon: string }[] = [
  { key: 'high',   label: 'High',   icon: 'arrow-up-circle-outline' },
  { key: 'medium', label: 'Medium', icon: 'remove-circle-outline' },
  { key: 'low',    label: 'Low',    icon: 'arrow-down-circle-outline' },
];

function ChipRow<T extends string>({
  label,
  options,
  selected,
  onSelect,
  getLabel,
  getKey,
  getColor,
}: {
  label: string;
  options: T[];
  selected: T | null;
  onSelect: (v: T | null) => void;
  getLabel: (v: T) => string;
  getKey: (v: T) => string;
  getColor?: (v: T) => { color: string; bg: string } | null;
}) {
  return (
    <View style={chipStyles.group}>
      <Text style={chipStyles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={chipStyles.row}>
          {options.map(opt => {
            const active = selected === opt;
            const coloring = getColor?.(opt);
            return (
              <Pressable
                key={getKey(opt)}
                style={[
                  chipStyles.chip,
                  active && (coloring
                    ? [chipStyles.chipActive, { backgroundColor: coloring.bg, borderColor: coloring.color + '80' }]
                    : chipStyles.chipActive),
                ]}
                onPress={() => {
                  onSelect(active ? null : opt);
                  Haptics.selectionAsync();
                }}
              >
                <Text style={[
                  chipStyles.chipText,
                  active && (coloring
                    ? { color: coloring.color }
                    : chipStyles.chipTextActive),
                ]}>
                  {getLabel(opt)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const chipStyles = StyleSheet.create({
  group: { gap: 8 },
  label: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.accent + '25',
    borderColor: COLORS.accent,
  },
  chipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textSecondary,
  },
  chipTextActive: { color: COLORS.accentLight },
});

function AddTaskModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { addTask } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Task['category']>('creative');
  const [dueDate, setDueDate] = useState('');
  const [dueDateError, setDueDateError] = useState('');
  const [duration, setDuration] = useState<string | null>(null);
  const [priority, setPriority] = useState<TaskPriority | null>(null);
  const [startTime, setStartTime] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const validateDate = (val: string): boolean => {
    if (!val.trim()) return true;
    const match = val.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return false;
    const [, y, m, d] = match;
    const date = new Date(`${y}-${m}-${d}`);
    return !isNaN(date.getTime()) && date.getMonth() + 1 === parseInt(m);
  };

  const handleDateChange = (val: string) => {
    setDueDate(val);
    if (val.trim() && !validateDate(val)) {
      setDueDateError('Use YYYY-MM-DD (e.g. 2025-06-15)');
    } else {
      setDueDateError('');
    }
  };

  const handleAdd = () => {
    if (!title.trim()) return;
    if (dueDate.trim() && !validateDate(dueDate)) return;
    addTask(
      title.trim(),
      category,
      description,
      dueDate.trim() || undefined,
      duration || undefined,
      priority || undefined,
      startTime || undefined
    );
    resetForm();
    onClose();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('creative');
    setDueDate('');
    setDueDateError('');
    setDuration(null);
    setPriority(null);
    setStartTime(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const isDateValid = !dueDate.trim() || validateDate(dueDate);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.modalOverlay} onPress={handleClose}>
          <Pressable
            style={[styles.modalSheet, { paddingBottom: insets.bottom + 24 }]}
            onPress={() => {}}
          >
            {Platform.OS === 'ios' && (
              <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
            )}
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <View style={styles.modalContent}>
                <View style={styles.modalHandle} />
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>New Intention</Text>
                  <Pressable onPress={handleClose} hitSlop={10}>
                    <Ionicons name="close" size={22} color={COLORS.textSecondary} />
                  </Pressable>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>INTENTION</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="What do you intend to do?"
                    placeholderTextColor={COLORS.textDim}
                    value={title}
                    onChangeText={setTitle}
                    autoFocus
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    NOTES <Text style={styles.optionalLabel}>(optional)</Text>
                  </Text>
                  <TextInput
                    style={[styles.textInput, styles.textInputMultiline]}
                    placeholder="Add details or context..."
                    placeholderTextColor={COLORS.textDim}
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>

                <ChipRow
                  label="Category"
                  options={CATEGORIES.map(c => c.key)}
                  selected={category}
                  onSelect={v => v && setCategory(v)}
                  getLabel={k => CATEGORIES.find(c => c.key === k)?.label ?? k}
                  getKey={k => k}
                />

                <View style={styles.twoColRow}>
                  <View style={styles.twoColItem}>
                    <ChipRow
                      label="Priority"
                      options={PRIORITIES.map(p => p.key)}
                      selected={priority}
                      onSelect={v => setPriority(v)}
                      getLabel={k => PRIORITIES.find(p => p.key === k)?.label ?? k}
                      getKey={k => k}
                      getColor={k => {
                        const cfg = PRIORITY_CONFIG[k as TaskPriority];
                        return cfg ? { color: cfg.color, bg: cfg.bg } : null;
                      }}
                    />
                  </View>
                </View>

                <ChipRow
                  label="Duration"
                  options={DURATIONS}
                  selected={duration}
                  onSelect={v => setDuration(v)}
                  getLabel={d => d}
                  getKey={d => d}
                />

                <ChipRow
                  label="Start Time (optional)"
                  options={START_TIMES}
                  selected={startTime}
                  onSelect={v => setStartTime(v)}
                  getLabel={t => t}
                  getKey={t => t}
                />

                <View style={styles.fieldGroup}>
                  <View style={styles.dateLabelRow}>
                    <Ionicons name="calendar-outline" size={13} color={COLORS.gold} />
                    <Text style={styles.fieldLabel}>
                      DATE <Text style={styles.optionalLabel}>(optional)</Text>
                    </Text>
                  </View>
                  <TextInput
                    style={[styles.textInput, dueDateError ? styles.textInputError : null]}
                    placeholder="YYYY-MM-DD  (e.g. 2025-06-15)"
                    placeholderTextColor={COLORS.textDim}
                    value={dueDate}
                    onChangeText={handleDateChange}
                    keyboardType="numeric"
                    returnKeyType="done"
                  />
                  {dueDateError ? (
                    <Text style={styles.errorText}>{dueDateError}</Text>
                  ) : (
                    <Text style={styles.hintText}>Leave blank if no specific date needed</Text>
                  )}
                </View>

                <PrimaryButton
                  onPress={handleAdd}
                  label="Align Intention"
                  disabled={!title.trim() || !isDateValid}
                  style={styles.addButton}
                />
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function TasksScreen() {
  const { tasks, toggleTask, deleteTask } = useApp();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const [showAdd, setShowAdd] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const filtered = tasks.filter(t => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const pendingCount = tasks.filter(t => !t.completed).length;

  return (
    <CosmicBackground>
      <View style={[styles.container, { paddingTop: topPadding + 16 }]}>
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
          <View>
            <Text style={styles.screenTitle}>Intentions</Text>
            <Text style={styles.screenSubtitle}>
              {pendingCount} pending alignment{pendingCount !== 1 ? 's' : ''}
            </Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => {
              setShowAdd(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Ionicons name="add" size={24} color={COLORS.text} />
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).springify()}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterRow}
          >
            {(['all', 'pending', 'completed'] as Filter[]).map(f => (
              <Pressable
                key={f}
                style={[styles.filterChip, filter === f && styles.filterChipActive]}
                onPress={() => {
                  setFilter(f);
                  Haptics.selectionAsync();
                }}
              >
                <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 40).springify()}>
              <TaskItem
                task={item}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            </Animated.View>
          )}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPadding + 100 }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!filtered.length}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="moon-outline" size={40} color={COLORS.textDim} />
              <Text style={styles.emptyText}>No tasks yet — align your first intention.</Text>
            </View>
          }
        />

        <AddTaskModal visible={showAdd} onClose={() => setShowAdd(false)} />
      </View>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  screenTitle: { fontSize: 32, fontFamily: 'Inter_600SemiBold', color: COLORS.text },
  screenSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accent + '25',
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterScroll: { marginBottom: 16 },
  filterRow: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'transparent',
  },
  filterChipActive: {
    backgroundColor: COLORS.accent + '20',
    borderColor: COLORS.accent + '60',
  },
  filterText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.accentLight },
  list: { paddingTop: 4 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 12 },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: Platform.OS !== 'ios' ? COLORS.backgroundLight : 'transparent',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COLORS.cardBorder,
    maxHeight: '92%',
  },
  modalContent: { padding: 24, gap: 18 },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textDim,
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 22, fontFamily: 'Inter_600SemiBold', color: COLORS.text },
  fieldGroup: { gap: 8 },
  fieldLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  optionalLabel: {
    color: COLORS.textDim,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0,
    textTransform: 'none',
    fontSize: 10,
  },
  dateLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  textInput: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  textInputMultiline: { minHeight: 76, paddingTop: 13 },
  textInputError: { borderColor: '#FF5E5E60' },
  hintText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: COLORS.textDim },
  errorText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#FF5E5E' },
  twoColRow: { flexDirection: 'row', gap: 12 },
  twoColItem: { flex: 1 },
  addButton: { marginTop: 4 },
});
