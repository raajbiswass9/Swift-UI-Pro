import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';

interface Props {
  label: string;
  category: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  creative: 'Creative',
  financial: 'Financial',
  communication: 'Comms',
  health: 'Health',
  travel: 'Travel',
  learning: 'Learning',
};

export function GlowTag({ label, category }: Props) {
  const catColors = COLORS.categories[category as keyof typeof COLORS.categories] || {
    color: COLORS.accent,
    bg: COLORS.accentGlow,
  };

  return (
    <View style={[styles.tag, { backgroundColor: catColors.bg, borderColor: catColors.color + '40' }]}>
      <Text style={[styles.text, { color: catColors.color }]}>
        {CATEGORY_LABELS[category] || label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  text: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
