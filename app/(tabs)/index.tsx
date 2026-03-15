import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CosmicBackground } from '@/components/CosmicBackground';
import { CosmicCard } from '@/components/CosmicCard';
import { PlanetBadge, PlanetOrb } from '@/components/PlanetBadge';
import { GlowTag } from '@/components/GlowTag';
import { SectionHeader } from '@/components/SectionHeader';
import { useApp } from '@/context/AppContext';
import {
  getDailyEnergy,
  getPlanetaryHours,
  DailyEnergy,
  PlanetaryHour,
  Task,
  PRIORITY_CONFIG,
  TaskPriority,
} from '@/services/mockApi';
import { COLORS } from '@/constants/colors';
import { Ionicons } from '@expo/vector-icons';

function timeStrToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + (m || 0);
}

function getCurrentHour(hours: PlanetaryHour[]): PlanetaryHour | null {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const found = hours.find(h => {
    const start = timeStrToMinutes(h.start);
    const end = timeStrToMinutes(h.end);

    if (end === 0) {
      return currentMinutes >= start;
    }
    if (start > end) {
      return currentMinutes >= start || currentMinutes < end;
    }
    return currentMinutes >= start && currentMinutes < end;
  });

  return found || hours[0] || null;
}

function getTodayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

function getSuggestedTasks(tasks: Task[], currentPlanet: string): Task[] {
  const today = getTodayString();
  const planet = currentPlanet.toUpperCase();

  const matched = tasks.filter(
    t =>
      !t.completed &&
      t.dueDate === today &&
      t.suggestedPlanet.toUpperCase() === planet
  );

  matched.sort((a, b) => {
    const aR = a.priority != null ? (PRIORITY_RANK[a.priority] ?? 3) : 3;
    const bR = b.priority != null ? (PRIORITY_RANK[b.priority] ?? 3) : 3;
    return aR - bR;
  });

  return matched;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, tasks } = useApp();
  const [energy, setEnergy] = useState<DailyEnergy | null>(null);
  const [hours, setHours] = useState<PlanetaryHour[]>([]);
  const [currentHour, setCurrentHour] = useState<PlanetaryHour | null>(null);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const refreshCurrentHour = useCallback((loadedHours: PlanetaryHour[]) => {
    setCurrentHour(getCurrentHour(loadedHours));
  }, []);

  useEffect(() => {
    getDailyEnergy().then(setEnergy);
    getPlanetaryHours().then(h => {
      setHours(h);
      setCurrentHour(getCurrentHour(h));
    });
  }, []);

  // 60-second fallback poll
  useEffect(() => {
    if (hours.length === 0) return;
    const interval = setInterval(() => {
      refreshCurrentHour(hours);
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [hours, refreshCurrentHour]);

  // Precise timeout: fires exactly when the current hour's end time passes
  useEffect(() => {
    if (!currentHour || hours.length === 0) return;
    const msUntilEnd = currentHour.endMs - Date.now();
    if (msUntilEnd <= 0) return;
    const timeout = setTimeout(() => {
      refreshCurrentHour(hours);
    }, msUntilEnd + 500);
    return () => clearTimeout(timeout);
  }, [currentHour, hours, refreshCurrentHour]);

  const suggestedTasks = currentHour
    ? getSuggestedTasks(tasks, currentHour.planet)
    : [];

  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? 'Good morning'
      : now.getHours() < 17
      ? 'Good afternoon'
      : 'Good evening';
  const displayName = user?.name || 'Seeker';

  const energyPlanetColors = energy
    ? COLORS.planets[energy.highlightPlanet as keyof typeof COLORS.planets]
    : null;

  return (
    <CosmicBackground>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
        ]}
      >
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.name}>{displayName}</Text>
          </View>
          <View style={styles.starIcon}>
            <Ionicons name="star-outline" size={22} color={COLORS.gold} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).springify()}>
          <SectionHeader title="Daily Cosmic Energy" />
          {energy ? (
            <CosmicCard style={styles.energyCard} glowColor={energyPlanetColors?.color}>
              <View style={styles.energyTop}>
                <View style={styles.energyText}>
                  <Text style={styles.energyTitle}>{energy.title}</Text>
                  <Text style={styles.energySummary}>{energy.summary}</Text>
                </View>
                <PlanetOrb planet={energy.highlightPlanet} size={52} />
              </View>
              <View style={styles.energyBottom}>
                <View
                  style={[
                    styles.intensityBadge,
                    { backgroundColor: energyPlanetColors?.bg || COLORS.accentGlow },
                  ]}
                >
                  <Text
                    style={[
                      styles.intensityText,
                      { color: energyPlanetColors?.color || COLORS.accent },
                    ]}
                  >
                    {energy.intensity} intensity
                  </Text>
                </View>
                <PlanetBadge planet={energy.highlightPlanet} size="sm" />
              </View>
            </CosmicCard>
          ) : (
            <CosmicCard>
              <Text style={styles.loadingText}>Aligning cosmic data...</Text>
            </CosmicCard>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.section}>
          <SectionHeader title="Current Planetary Hour" />
          {currentHour ? (
            <CosmicCard
              glowColor={
                COLORS.planets[currentHour.planet as keyof typeof COLORS.planets]?.color
              }
            >
              <View style={styles.hourRow}>
                <PlanetOrb planet={currentHour.planet} size={48} />
                <View style={styles.hourInfo}>
                  <View style={styles.hourHeader}>
                    <Text style={styles.hourPlanet}>{currentHour.planet} Hour</Text>
                    <View style={styles.nowBadge}>
                      <View style={styles.nowDot} />
                      <Text style={styles.nowText}>NOW</Text>
                    </View>
                  </View>
                  <Text style={styles.hourTime}>
                    {currentHour.start} – {currentHour.end}
                  </Text>
                  <Text style={styles.hourMeaning}>{currentHour.meaning}</Text>
                </View>
              </View>
            </CosmicCard>
          ) : (
            <CosmicCard>
              <Text style={styles.loadingText}>Reading the heavens...</Text>
            </CosmicCard>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.section}>
          <SectionHeader title="Suggested Tasks" />
          <CosmicCard style={styles.suggestCard}>
            {/* Hour label inside card */}
            {currentHour && (
              <View style={styles.suggestHourRow}>
                <View style={styles.nowDot} />
                <Text style={styles.suggestHourLabel}>
                  {currentHour.planet} Hour · {currentHour.start} – {currentHour.end}
                </Text>
              </View>
            )}

            {suggestedTasks.length > 0 ? (
              <View style={styles.suggestList}>
                {suggestedTasks.map((task, idx) => {
                  const priCfg = task.priority
                    ? PRIORITY_CONFIG[task.priority as TaskPriority]
                    : null;
                  return (
                    <View
                      key={task.id}
                      style={[
                        styles.suggestItem,
                        idx < suggestedTasks.length - 1 && styles.suggestItemBorder,
                      ]}
                    >
                      {/* Priority bar */}
                      <View
                        style={[
                          styles.suggestPriBar,
                          { backgroundColor: priCfg?.color ?? COLORS.textDim },
                        ]}
                      />
                      <View style={styles.suggestItemContent}>
                        <Text style={styles.suggestTitle} numberOfLines={1}>
                          {task.title}
                        </Text>
                        {task.description ? (
                          <Text style={styles.suggestDescription} numberOfLines={1}>
                            {task.description}
                          </Text>
                        ) : null}
                        <View style={styles.suggestMeta}>
                          <GlowTag label={task.category} category={task.category} />
                          {priCfg && (
                            <View style={[styles.priChip, { backgroundColor: priCfg.bg }]}>
                              <Text style={[styles.priChipText, { color: priCfg.color }]}>
                                {priCfg.label}
                              </Text>
                            </View>
                          )}
                          {task.suggestedTimes.length > 0 && (
                            <Text style={styles.suggestTime}>
                              {task.suggestedTimes[0]}
                            </Text>
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.suggestEmpty}>
                <Ionicons name="moon-outline" size={22} color={COLORS.textDim} />
                <Text style={styles.emptyText}>
                  No intentions aligned to this hour today.
                </Text>
              </View>
            )}
          </CosmicCard>
        </Animated.View>
      </ScrollView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  greeting: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    letterSpacing: 0.3,
  },
  name: {
    fontSize: 28,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
    marginTop: 2,
  },
  starIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.goldGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gold + '30',
  },
  section: {
    marginTop: 24,
  },
  energyCard: {
    gap: 14,
  },
  energyTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  energyText: {
    flex: 1,
    gap: 6,
  },
  energyTitle: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
    lineHeight: 26,
  },
  energySummary: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  energyBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  intensityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  intensityText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
  hourRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  hourInfo: {
    flex: 1,
    gap: 4,
  },
  hourHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hourPlanet: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  nowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  nowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  nowText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.success,
    letterSpacing: 0.5,
  },
  hourTime: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textSecondary,
  },
  hourMeaning: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    lineHeight: 19,
    marginTop: 2,
  },
  suggestCard: { gap: 0, padding: 0 },
  suggestHourRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  suggestHourLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: COLORS.success,
    letterSpacing: 0.3,
  },
  suggestList: { gap: 0 },
  suggestItem: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  suggestItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  suggestPriBar: {
    width: 3,
    borderRadius: 2,
    marginRight: 12,
    alignSelf: 'stretch',
  },
  suggestItemContent: { flex: 1, gap: 5 },
  suggestTitle: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
    lineHeight: 21,
  },
  suggestDescription: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  suggestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 1,
  },
  suggestTime: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: COLORS.gold,
  },
  priChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priChipText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.3,
  },
  suggestEmpty: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    textAlign: 'center',
    paddingVertical: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    textAlign: 'center',
    paddingVertical: 8,
    fontStyle: 'italic',
  },
});
