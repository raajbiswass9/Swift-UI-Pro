import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CosmicBackground } from '@/components/CosmicBackground';
import { PlanetOrb } from '@/components/PlanetBadge';
import { getPlanetaryHours, PlanetaryHour } from '@/services/mockApi';
import { COLORS } from '@/constants/colors';
import { Ionicons } from '@expo/vector-icons';

function getCurrentHourIndex(hours: PlanetaryHour[]): number {
  const now = Date.now();
  const idx = hours.findIndex(h => now >= h.startMs && now < h.endMs);
  return idx >= 0 ? idx : -1;
}

function CategoryChip({ label }: { label: string }) {
  return (
    <View style={chipStyles.chip}>
      <Text style={chipStyles.label}>{label}</Text>
    </View>
  );
}

const chipStyles = StyleSheet.create({
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(123, 111, 240, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(123, 111, 240, 0.3)',
  },
  label: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.accentLight,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});

function PlanetaryHourItem({ item, isActive, index }: { item: PlanetaryHour; isActive: boolean; index: number }) {
  const planetColors = COLORS.planets[item.planet as keyof typeof COLORS.planets] || {
    color: COLORS.accent,
    glow: COLORS.accentGlow,
    bg: 'rgba(123,111,240,0.12)',
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index * 30, 400)).springify()}
      style={[
        styles.hourItem,
        isActive && [styles.hourItemActive, { borderColor: planetColors.color + '50', backgroundColor: planetColors.bg }],
      ]}
    >
      <View style={styles.timeCol}>
        <Text style={[styles.timeText, isActive && { color: COLORS.text }]}>{item.start}</Text>
        <View style={styles.timeLine} />
        <Text style={[styles.timeText, isActive && { color: COLORS.text }]}>{item.end}</Text>
      </View>

      <PlanetOrb planet={item.planet} size={42} />

      <View style={styles.hourContent}>
        <View style={styles.hourHeader}>
          <Text style={[styles.planetName, { color: planetColors.color }]}>{item.planet}</Text>
          {isActive && (
            <View style={styles.nowBadge}>
              <View style={styles.nowDot} />
              <Text style={styles.nowText}>NOW</Text>
            </View>
          )}
        </View>
        <View style={styles.categoryRow}>
          {item.suggestedCategories.map(cat => (
            <CategoryChip key={cat} label={cat} />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

export default function PlanetaryScreen() {
  const insets = useSafeAreaInsets();
  const [hours, setHours] = useState<PlanetaryHour[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(true);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const refreshActive = useCallback((loadedHours: PlanetaryHour[]) => {
    setActiveIndex(getCurrentHourIndex(loadedHours));
  }, []);

  useEffect(() => {
    getPlanetaryHours().then(h => {
      setHours(h);
      setActiveIndex(getCurrentHourIndex(h));
      setLoading(false);
    });
  }, []);

  // 60-second fallback poll
  useEffect(() => {
    if (hours.length === 0) return;
    const interval = setInterval(() => refreshActive(hours), 60 * 1000);
    return () => clearInterval(interval);
  }, [hours, refreshActive]);

  // Precise timeout: fires exactly when the active hour ends
  useEffect(() => {
    if (activeIndex < 0 || activeIndex >= hours.length) return;
    const msUntilEnd = hours[activeIndex].endMs - Date.now();
    if (msUntilEnd <= 0) return;
    const timeout = setTimeout(() => refreshActive(hours), msUntilEnd + 500);
    return () => clearTimeout(timeout);
  }, [activeIndex, hours, refreshActive]);

  const currentHour = hours[activeIndex];
  const currentPlanetColors = currentHour
    ? COLORS.planets[currentHour.planet as keyof typeof COLORS.planets]
    : null;

  return (
    <CosmicBackground>
      <FlatList
        data={hours}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item, index }) => (
          <PlanetaryHourItem
            item={item}
            isActive={index === activeIndex}
            index={index}
          />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Animated.View entering={FadeInDown.delay(0).springify()}>
              <Text style={styles.screenTitle}>Planetary Hours</Text>
              <Text style={styles.screenSubtitle}>Cosmic timing for every intention</Text>
            </Animated.View>

            {currentHour && (
              <Animated.View
                entering={FadeInDown.delay(80).springify()}
                style={[
                  styles.currentCard,
                  {
                    borderColor: currentPlanetColors?.color + '40' || COLORS.cardBorder,
                    shadowColor: currentPlanetColors?.color || COLORS.accent,
                  }
                ]}
              >
                <View style={styles.currentCardInner}>
                  <PlanetOrb planet={currentHour.planet} size={56} />
                  <View style={styles.currentInfo}>
                    <Text style={styles.currentLabel}>Active Now</Text>
                    <Text style={[styles.currentPlanet, { color: currentPlanetColors?.color }]}>
                      {currentHour.planet} Hour
                    </Text>
                    <Text style={styles.currentTime}>{currentHour.start} – {currentHour.end}</Text>
                    <View style={styles.currentCategoryRow}>
                      {currentHour.suggestedCategories.map(cat => (
                        <CategoryChip key={cat} label={cat} />
                      ))}
                    </View>
                    <Text style={styles.currentMeaning}>{currentHour.meaning}</Text>
                  </View>
                </View>
              </Animated.View>
            )}

            <Text style={styles.allHoursLabel}>ALL HOURS</Text>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingState}>
              <Ionicons name="sparkles-outline" size={36} color={COLORS.textDim} />
              <Text style={styles.loadingText}>Reading celestial positions...</Text>
            </View>
          ) : null
        }
      />
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
  },
  listHeader: {
    marginBottom: 8,
  },
  screenTitle: {
    fontSize: 32,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  currentCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  currentCardInner: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  currentInfo: {
    flex: 1,
    gap: 5,
  },
  currentLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textDim,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  currentPlanet: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 2,
  },
  currentTime: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textSecondary,
  },
  currentCategoryRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  currentMeaning: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    lineHeight: 18,
    marginTop: 2,
  },
  allHoursLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textDim,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  hourItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 14,
    marginBottom: 8,
  },
  hourItemActive: {
    borderWidth: 1.5,
  },
  timeCol: {
    width: 52,
    alignItems: 'center',
    gap: 3,
  },
  timeText: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
    letterSpacing: 0.2,
  },
  timeLine: {
    width: 1,
    height: 10,
    backgroundColor: COLORS.separator,
  },
  hourContent: {
    flex: 1,
    gap: 6,
  },
  hourHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  planetName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  nowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  nowDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  nowText: {
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.success,
    letterSpacing: 0.5,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  loadingState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    fontStyle: 'italic',
  },
});
