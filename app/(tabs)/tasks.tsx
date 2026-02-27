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
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { CosmicBackground } from '@/components/CosmicBackground';
import { TaskItem } from '@/components/TaskItem';
import { useApp } from '@/context/AppContext';
import { Task } from '@/services/mockApi';
import { COLORS } from '@/constants/colors';
import { PrimaryButton } from '@/components/PrimaryButton';

type Filter = 'all' | 'pending' | 'completed';

const CATEGORIES: { key: Task['category']; label: string }[] = [
  { key: 'creative', label: 'Creative' },
  { key: 'financial', label: 'Financial' },
  { key: 'communication', label: 'Comms' },
  { key: 'health', label: 'Health' },
];

function AddTaskModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { addTask } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Task['category']>('creative');
  const insets = useSafeAreaInsets();

  const handleAdd = () => {
    if (!title.trim()) return;
    addTask(title.trim(), category);
    setTitle('');
    setCategory('creative');
    onClose();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={[styles.modalSheet, { paddingBottom: insets.bottom + 24 }]} onPress={() => {}}>
          {Platform.OS === 'ios' && (
            <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          )}
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>New Intention</Text>

            <TextInput
              style={styles.textInput}
              placeholder="What do you intend to do?"
              placeholderTextColor={COLORS.textDim}
              value={title}
              onChangeText={setTitle}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleAdd}
            />

            <Text style={styles.categoryLabel}>Category</Text>
            <View style={styles.categoryRow}>
              {CATEGORIES.map(c => (
                <Pressable
                  key={c.key}
                  style={[
                    styles.categoryChip,
                    category === c.key && styles.categoryChipActive,
                  ]}
                  onPress={() => {
                    setCategory(c.key);
                    Haptics.selectionAsync();
                  }}
                >
                  <Text style={[
                    styles.categoryChipText,
                    category === c.key && styles.categoryChipTextActive,
                  ]}>
                    {c.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <PrimaryButton
              onPress={handleAdd}
              label="Align Intention"
              disabled={!title.trim()}
              style={styles.addButton}
            />
          </View>
        </Pressable>
      </Pressable>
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
            <Text style={styles.screenSubtitle}>{pendingCount} pending alignment{pendingCount !== 1 ? 's' : ''}</Text>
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
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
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
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  screenTitle: {
    fontSize: 32,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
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
  filterScroll: {
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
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
  filterText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.accentLight,
  },
  list: {
    paddingTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    gap: 12,
  },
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
  },
  modalContent: {
    padding: 24,
    gap: 16,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textDim,
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  textInput: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  categoryLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: {
    backgroundColor: COLORS.accent + '25',
    borderColor: COLORS.accent,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textSecondary,
  },
  categoryChipTextActive: {
    color: COLORS.accentLight,
  },
  addButton: {
    marginTop: 4,
  },
});
