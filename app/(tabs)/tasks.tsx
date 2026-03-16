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
import { PremiumModal } from '@/components/PremiumModal';
import { Task, TaskPriority, PRIORITY_CONFIG } from '@/services/mockApi';
import { COLORS } from '@/constants/colors';
import { PrimaryButton } from '@/components/PrimaryButton';

type Filter = 'all' | 'pending' | 'completed';
type SortOption = 'default' | 'time' | 'priority' | 'date';

const SORT_OPTIONS: { key: SortOption; label: string; icon: string }[] = [
  { key: 'default',  label: 'Default',  icon: 'swap-vertical-outline' },
  { key: 'time',     label: 'Time',     icon: 'alarm-outline' },
  { key: 'priority', label: 'Priority', icon: 'arrow-up-circle-outline' },
  { key: 'date',     label: 'Date',     icon: 'calendar-outline' },
];

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

function parseTimeMinutes(t: string): number {
  const m = t.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!m) return Infinity;
  let h = parseInt(m[1]);
  const min = parseInt(m[2]);
  const period = m[3].toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

function sortTasks(list: Task[], sort: SortOption): Task[] {
  if (sort === 'default') return list;
  const out = [...list];
  if (sort === 'time') {
    out.sort((a, b) => {
      const aT = a.suggestedTimes.length ? parseTimeMinutes(a.suggestedTimes[0]) : Infinity;
      const bT = b.suggestedTimes.length ? parseTimeMinutes(b.suggestedTimes[0]) : Infinity;
      return aT - bT;
    });
  } else if (sort === 'priority') {
    out.sort((a, b) => {
      const aR = a.priority != null ? (PRIORITY_RANK[a.priority] ?? 3) : 3;
      const bR = b.priority != null ? (PRIORITY_RANK[b.priority] ?? 3) : 3;
      return aR - bR;
    });
  } else if (sort === 'date') {
    out.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
  }
  return out;
}

const CATEGORIES: { key: Task['category']; label: string }[] = [
  { key: 'creative', label: 'Creative' },
  { key: 'financial', label: 'Financial' },
  { key: 'communication', label: 'Comms' },
  { key: 'health', label: 'Health' },
  { key: 'travel', label: 'Travel' },
  { key: 'learning', label: 'Learning' },
];

const DURATIONS = ['15 min', '30 min', '45 min', '1 hr', '2 hr', '3 hr', '4 hr+'];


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
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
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

  const handleAdd = async () => {
    if (!title.trim() || adding) return;
    if (dueDate.trim() && !validateDate(dueDate)) return;
    setAddError(null);
    setAdding(true);
    try {
      await addTask(
        title.trim(),
        category,
        description,
        dueDate.trim() || undefined,
        duration || undefined,
        priority || undefined
      );
      resetForm();
      onClose();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err: any) {
      setAddError(err.message || 'Failed to create task. Please try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setAdding(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('creative');
    setDueDate('');
    setDueDateError('');
    setDuration(null);
    setPriority(null);
    setAddError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const isDateValid = !dueDate.trim() || validateDate(dueDate);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      {/* Full-screen overlay — lives outside the KAV so it always covers the screen */}
      <Pressable
        style={[StyleSheet.absoluteFill, styles.modalOverlay]}
        onPress={handleClose}
      />

      <KeyboardAvoidingView
        style={styles.kavContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable
          style={[styles.modalSheet, { paddingBottom: insets.bottom + 8 }]}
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

                {addError && (
                  <View style={styles.addErrorRow}>
                    <Ionicons name="alert-circle-outline" size={14} color="#FF5E5E" />
                    <Text style={styles.addErrorText}>{addError}</Text>
                  </View>
                )}
                <PrimaryButton
                  onPress={handleAdd}
                  label="Align Intention"
                  loading={adding}
                  disabled={!title.trim() || !isDateValid || adding}
                  style={styles.addButton}
                />
              </View>
            </ScrollView>
          </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function TasksScreen() {
  const { tasks, toggleTask, deleteTask, apiProfile } = useApp();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<SortOption>('default');
  const [showAdd, setShowAdd] = useState(false);
  const [showPremium, setShowPremium] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const filtered = tasks.filter(t => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const displayed = sortTasks(filtered, sort);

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
              if (!apiProfile?.isPaid && tasks.length >= 1) {
                setShowPremium(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                return;
              }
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

        <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.sortRow}>
          <Ionicons name="funnel-outline" size={12} color={COLORS.textDim} />
          {SORT_OPTIONS.map(opt => {
            const active = sort === opt.key;
            return (
              <Pressable
                key={opt.key}
                style={[styles.sortChip, active && styles.sortChipActive]}
                onPress={() => {
                  setSort(opt.key);
                  Haptics.selectionAsync();
                }}
              >
                <Ionicons
                  name={opt.icon as any}
                  size={11}
                  color={active ? COLORS.accentLight : COLORS.textDim}
                />
                <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>

        <FlatList
          data={displayed}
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
        <PremiumModal visible={showPremium} onClose={() => setShowPremium(false)} />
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
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'transparent',
  },
  sortChipActive: {
    backgroundColor: COLORS.accent + '18',
    borderColor: COLORS.accentLight + '60',
  },
  sortChipText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
  },
  sortChipTextActive: {
    color: COLORS.accentLight,
    fontFamily: 'Inter_600SemiBold',
  },
  list: { paddingTop: 4 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 12 },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  kavContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlay: {
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: Platform.OS !== 'ios' ? COLORS.backgroundLight : 'transparent',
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
  addErrorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    padding: 10, borderRadius: 10, marginBottom: 8,
    backgroundColor: 'rgba(255,94,94,0.08)',
  },
  addErrorText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#FF5E5E' },
  addButton: { marginTop: 4 },
});
