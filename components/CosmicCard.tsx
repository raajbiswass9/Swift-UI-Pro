import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS } from '@/constants/colors';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  glowColor?: string;
}

export function CosmicCard({ children, style, glowColor }: Props) {
  return (
    <View style={[styles.card, style, glowColor ? { shadowColor: glowColor, borderColor: glowColor + '30' } : null]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 18,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
});
