import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/constants/colors';

interface Props {
  children: React.ReactNode;
  style?: object;
}

export function CosmicBackground({ children, style }: Props) {
  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.backgroundMid, '#0b1535']}
      locations={[0, 0.5, 1]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={[styles.container, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
