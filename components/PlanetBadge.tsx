import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { COLORS } from '@/constants/colors';

const PLANET_SYMBOLS: Record<string, string> = {
  Sun: '☀',
  Moon: '☽',
  Mars: '♂',
  Mercury: '☿',
  Jupiter: '♃',
  Venus: '♀',
  Saturn: '♄',
};

interface Props {
  planet: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function PlanetBadge({ planet, size = 'md', showLabel = true }: Props) {
  const planetColors = COLORS.planets[planet as keyof typeof COLORS.planets] || {
    color: COLORS.accent,
    glow: COLORS.accentGlow,
    bg: 'rgba(123,111,240,0.12)',
  };

  const sizeConfig = {
    sm: { dot: 8, symbol: 14, gap: 5, fontSize: 11 },
    md: { dot: 12, symbol: 18, gap: 8, fontSize: 13 },
    lg: { dot: 16, symbol: 22, gap: 10, fontSize: 15 },
  }[size];

  return (
    <View style={styles.container}>
      <View style={[
        styles.dot,
        {
          width: sizeConfig.dot,
          height: sizeConfig.dot,
          borderRadius: sizeConfig.dot / 2,
          backgroundColor: planetColors.color,
          shadowColor: planetColors.color,
        }
      ]} />
      {showLabel && (
        <Text style={[styles.label, { color: planetColors.color, fontSize: sizeConfig.fontSize }]}>
          {planet}
        </Text>
      )}
    </View>
  );
}

export function PlanetOrb({ planet, size = 40 }: { planet: string; size?: number }) {
  const planetColors = COLORS.planets[planet as keyof typeof COLORS.planets] || {
    color: COLORS.accent,
    glow: COLORS.accentGlow,
    bg: 'rgba(123,111,240,0.12)',
  };

  return (
    <View style={[
      styles.orb,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: planetColors.bg,
        borderColor: planetColors.color + '50',
        shadowColor: planetColors.color,
      }
    ]}>
      <Text style={[styles.orbSymbol, { color: planetColors.color, fontSize: size * 0.45 }]}>
        {PLANET_SYMBOLS[planet] || '✦'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  label: {
    fontFamily: 'Inter_500Medium',
    letterSpacing: 0.3,
  },
  orb: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 6,
  },
  orbSymbol: {
    fontFamily: 'Inter_600SemiBold',
  },
});
