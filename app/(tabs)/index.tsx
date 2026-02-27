import React, { useEffect, useState } from 'react';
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
import { getDailyEnergy, getPlanetaryHours, DailyEnergy, PlanetaryHour, CATEGORY_PLANET_MAP } from '@/services/mockApi';
import { COLORS } from '@/constants/colors';
import { Ionicons } from '@expo/vector-icons';

function getCurrentHour(hours: PlanetaryHour[]): PlanetaryHour | null {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return hours.find(h => currentTime >= h.start && currentTime < h.end) || hours[0];
}

function getSuggestedTask(tasks: ReturnType<typeof useApp>['tasks'], currentPlanet: string) {
  const pending = tasks.filter(t => !t.completed);
  const aligned = pending.find(t => t.suggestedPlanet === currentPlanet);
  return aligned || pending[0] || null;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, tasks } = useApp();
  const [energy, setEnergy] = useState<DailyEnergy | null>(null);
  const [hours, setHours] = useState<PlanetaryHour[]>([]);
  const [currentHour, setCurrentHour] = useState<PlanetaryHour | null>(null);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  useEffect(() => {
    getDailyEnergy().then(setEnergy);
    getPlanetaryHours().then(h => {
      setHours(h);
      setCurrentHour(getCurrentHour(h));
    });
  }, []);

  const suggestedTask = currentHour ? getSuggestedTask(tasks, currentHour.planet) : null;
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const displayName = user?.name || 'Seeker';

  const energyPlanetColors = energy
    ? COLORS.planets[energy.highlightPlanet as keyof typeof COLORS.planets]
    : null;

  return (
    <CosmicBackground>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 }]}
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
                <View style={[
                  styles.intensityBadge,
                  { backgroundColor: energyPlanetColors?.bg || COLORS.accentGlow }
                ]}>
                  <Text style={[styles.intensityText, { color: energyPlanetColors?.color || COLORS.accent }]}>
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
            <CosmicCard glowColor={COLORS.planets[currentHour.planet as keyof typeof COLORS.planets]?.color}>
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
                  <Text style={styles.hourTime}>{currentHour.start} – {currentHour.end}</Text>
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
          <SectionHeader title="Suggested Task" />
          {suggestedTask ? (
            <CosmicCard glowColor={COLORS.categories[suggestedTask.category as keyof typeof COLORS.categories]?.color}>
              <View style={styles.suggestRow}>
                <Ionicons name="bulb-outline" size={20} color={COLORS.gold} />
                <View style={styles.suggestContent}>
                  <Text style={styles.suggestTitle}>{suggestedTask.title}</Text>
                  <View style={styles.suggestMeta}>
                    <GlowTag label={suggestedTask.category} category={suggestedTask.category} />
                    {currentHour && (
                      <Text style={styles.suggestTime}>
                        Best now — {currentHour.planet} Hour
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            </CosmicCard>
          ) : (
            <CosmicCard>
              <Text style={styles.emptyText}>No tasks yet — align your first intention.</Text>
            </CosmicCard>
          )}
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
  suggestRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  suggestContent: {
    flex: 1,
    gap: 8,
  },
  suggestTitle: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
    lineHeight: 22,
  },
  suggestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  suggestTime: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.gold,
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
