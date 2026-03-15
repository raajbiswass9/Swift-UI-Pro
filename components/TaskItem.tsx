import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Task, PRIORITY_CONFIG } from '@/services/mockApi';
import { GlowTag } from '@/components/GlowTag';
import { PlanetBadge } from '@/components/PlanetBadge';
import { COLORS } from '@/constants/colors';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function isTimePast(timeStr: string): boolean {
  const match = timeStr.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!match) return false;
  let hours = parseInt(match[1]);
  const mins = parseInt(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  const now = new Date();
  return hours * 60 + mins < now.getHours() * 60 + now.getMinutes();
}

function formatDueDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = parseInt(month, 10);
  if (m < 1 || m > 12) return dateStr;
  return `${months[m - 1]} ${parseInt(day, 10)}, ${year}`;
}

export function TaskItem({ task, onToggle, onDelete }: Props) {
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(task.completed ? 1 : 0);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: task.completed ? 0.55 : 1,
  }));

  const checkAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const handleToggle = () => {
    scale.value = withSpring(0.97, { damping: 15 }, () => {
      scale.value = withSpring(1);
    });
    checkScale.value = withSpring(task.completed ? 0 : 1, { damping: 12 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(task.id);
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete(task.id);
  };

  const priorityCfg = task.priority ? PRIORITY_CONFIG[task.priority] : null;

  return (
    <Animated.View style={[styles.container, animStyle]}>
      {priorityCfg && (
        <View style={[styles.priorityBar, { backgroundColor: priorityCfg.color }]} />
      )}
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <Pressable style={styles.checkbox} onPress={handleToggle}>
            <View style={[
              styles.checkboxInner,
              task.completed && styles.checkboxChecked,
            ]}>
              <Animated.View style={checkAnimStyle}>
                {task.completed && (
                  <Ionicons name="checkmark" size={13} color="#fff" />
                )}
              </Animated.View>
            </View>
          </Pressable>

          <View style={styles.content}>
            <Text style={[styles.title, task.completed && styles.titleDone]}>
              {task.title}
            </Text>
            <View style={styles.meta}>
              <GlowTag label={task.category} category={task.category} />
              <PlanetBadge planet={task.suggestedPlanet} size="sm" />
              {priorityCfg && (
                <View style={[styles.priorityChip, { backgroundColor: priorityCfg.bg }]}>
                  <Text style={[styles.priorityText, { color: priorityCfg.color }]}>
                    {priorityCfg.label}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <Pressable onPress={handleDelete} style={styles.deleteBtn} hitSlop={8}>
            <Ionicons name="trash-outline" size={16} color={COLORS.textDim} />
          </Pressable>
        </View>

        {(task.description || task.dueDate || task.duration || task.suggestedTimes.length > 0) && (
          <View style={styles.extraSection}>
            {task.description ? (
              <Text style={[styles.description, task.completed && styles.descriptionDone]}>
                {task.description}
              </Text>
            ) : null}
            {task.suggestedTimes.length > 0 && (
              <View style={styles.timesRow}>
                <Ionicons name="alarm-outline" size={11} color={COLORS.accentLight} />
                {task.suggestedTimes.map((t, i) => {
                  const past = isTimePast(t);
                  return (
                    <View key={i} style={[styles.timeChip, past && styles.timeChipPast]}>
                      {past && (
                        <Ionicons name="ban-outline" size={9} color={COLORS.textDim} />
                      )}
                      <Text style={[styles.timeChipText, past && styles.timeChipTextPast]}>
                        {t}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
            <View style={styles.extraMetaRow}>
              {task.dueDate ? (
                <View style={styles.metaPill}>
                  <Ionicons name="calendar-outline" size={11} color={COLORS.gold} />
                  <Text style={styles.metaPillText}>{formatDueDate(task.dueDate)}</Text>
                </View>
              ) : null}
              {task.duration ? (
                <View style={styles.metaPill}>
                  <Ionicons name="time-outline" size={11} color={COLORS.textSecondary} />
                  <Text style={[styles.metaPillText, { color: COLORS.textSecondary }]}>
                    {task.duration}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  priorityBar: {
    width: 3,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  inner: {
    flex: 1,
    padding: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    padding: 2,
  },
  checkboxInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.accent + '60',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
    lineHeight: 20,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textDim,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  priorityChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
  deleteBtn: {
    padding: 4,
    alignSelf: 'flex-start',
  },
  extraSection: {
    marginLeft: 36,
    gap: 6,
  },
  description: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  descriptionDone: {
    color: COLORS.textDim,
  },
  extraMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaPillText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: COLORS.gold,
  },
  timesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: COLORS.accent + '20',
    borderWidth: 1,
    borderColor: COLORS.accentLight + '50',
  },
  timeChipPast: {
    backgroundColor: 'rgba(150, 165, 220, 0.06)',
    borderColor: 'rgba(150, 165, 220, 0.15)',
  },
  timeChipText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.accentLight,
    letterSpacing: 0.2,
  },
  timeChipTextPast: {
    color: COLORS.textDim,
    textDecorationLine: 'line-through',
  },
});
