import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Task } from '@/services/mockApi';
import { GlowTag } from '@/components/GlowTag';
import { PlanetBadge } from '@/components/PlanetBadge';
import { COLORS } from '@/constants/colors';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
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

  const hasExtra = !!(task.description || task.dueDate);

  return (
    <Animated.View style={[styles.container, animStyle]}>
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
          </View>
        </View>

        <Pressable onPress={handleDelete} style={styles.deleteBtn} hitSlop={8}>
          <Ionicons name="trash-outline" size={16} color={COLORS.textDim} />
        </Pressable>
      </View>

      {hasExtra && (
        <View style={styles.extraSection}>
          {task.description ? (
            <Text style={[styles.description, task.completed && styles.descriptionDone]}>
              {task.description}
            </Text>
          ) : null}
          {task.dueDate ? (
            <View style={styles.dueDateRow}>
              <Ionicons name="calendar-outline" size={12} color={COLORS.gold} />
              <Text style={styles.dueDateText}>{formatDueDate(task.dueDate)}</Text>
            </View>
          ) : null}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 14,
    marginBottom: 10,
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
    gap: 8,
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
  dueDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dueDateText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: COLORS.gold,
  },
});
