import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Platform,
  Modal,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { CosmicBackground } from '@/components/CosmicBackground';
import { CosmicCard } from '@/components/CosmicCard';
import { PlanetBadge, PlanetOrb } from '@/components/PlanetBadge';
import { GlowTag } from '@/components/GlowTag';
import { SectionHeader } from '@/components/SectionHeader';
import { useApp } from '@/context/AppContext';
import { PremiumModal } from '@/components/PremiumModal';
import {
  getDailyEnergy,
  getPlanetaryHours,
  DailyEnergy,
  CosmicTransit,
  PlanetaryHour,
  Task,
  PRIORITY_CONFIG,
  TaskPriority,
} from '@/services/mockApi';
import { COLORS } from '@/constants/colors';
import { Ionicons } from '@expo/vector-icons';

function getCurrentHour(hours: PlanetaryHour[]): PlanetaryHour | null {
  const now = Date.now();
  return hours.find(h => now >= h.startMs && now < h.endMs) ?? null;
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

function CosmicEnergyModal({
  energy,
  visible,
  onClose,
  planetColors,
}: {
  energy: DailyEnergy;
  visible: boolean;
  onClose: () => void;
  planetColors: { color: string; bg: string } | null;
}) {
  const insets = useSafeAreaInsets();
  const accent = planetColors?.color ?? COLORS.accent;
  const accentBg = planetColors?.bg ?? COLORS.accentGlow;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={modalStyles.overlay} onPress={onClose} />
      <View style={[modalStyles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        {Platform.OS === 'ios' && (
          <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
        )}
        <View style={modalStyles.content}>
          {/* Handle */}
          <View style={modalStyles.handle} />

          <ScrollView showsVerticalScrollIndicator={false} bounces={false} style={{ flex: 1 }}>
            {/* Header */}
            <View style={modalStyles.header}>
              <PlanetOrb planet={energy.highlightPlanet} size={60} />
              <View style={modalStyles.headerText}>
                <Text style={[modalStyles.headerTitle, { color: accent }]}>{energy.title}</Text>
                <View style={[modalStyles.intensityPill, { backgroundColor: accentBg }]}>
                  <Text style={[modalStyles.intensityLabel, { color: accent }]}>
                    {energy.intensity} intensity
                  </Text>
                </View>
                <Text style={modalStyles.adviceText}>✦ {energy.advice}</Text>
              </View>
            </View>

            <View style={[modalStyles.divider, { backgroundColor: accent + '25' }]} />

            {/* Full Reading */}
            {energy.fullReading && (
              <View style={modalStyles.section}>
                <Text style={modalStyles.sectionTitle}>Cosmic Reading</Text>
                <Text style={modalStyles.bodyText}>{energy.fullReading}</Text>
              </View>
            )}

            {/* Planetary Transits */}
            {energy.transits && energy.transits.length > 0 && (
              <View style={modalStyles.section}>
                <Text style={modalStyles.sectionTitle}>Planetary Transits</Text>
                {energy.transits.map((t: CosmicTransit, i: number) => {
                  const pc = COLORS.planets[t.planet as keyof typeof COLORS.planets];
                  return (
                    <View key={i} style={modalStyles.transitRow}>
                      <PlanetOrb planet={t.planet} size={32} />
                      <View style={modalStyles.transitText}>
                        <Text style={[modalStyles.transitPlanet, { color: pc?.color ?? COLORS.accent }]}>
                          {t.planet} · {t.position}
                        </Text>
                        <Text style={modalStyles.transitEffect}>{t.effect}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Dos */}
            {energy.dos && energy.dos.length > 0 && (
              <View style={modalStyles.section}>
                <Text style={modalStyles.sectionTitle}>Dos</Text>
                {energy.dos.map((item: string, i: number) => (
                  <View key={i} style={modalStyles.listRow}>
                    <View style={modalStyles.doIcon}>
                      <Ionicons name="checkmark" size={12} color={COLORS.success} />
                    </View>
                    <Text style={modalStyles.listText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Don'ts */}
            {energy.donts && energy.donts.length > 0 && (
              <View style={modalStyles.section}>
                <Text style={modalStyles.sectionTitle}>Don'ts</Text>
                {energy.donts.map((item: string, i: number) => (
                  <View key={i} style={modalStyles.listRow}>
                    <View style={modalStyles.dontIcon}>
                      <Ionicons name="close" size={12} color={COLORS.error ?? '#FF5E5E'} />
                    </View>
                    <Text style={modalStyles.listText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Close */}
          <Pressable
            style={[modalStyles.closeBtn, { backgroundColor: accent + '20', borderColor: accent + '40' }]}
            onPress={onClose}
          >
            <Text style={[modalStyles.closeBtnText, { color: accent }]}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    backgroundColor: Platform.OS !== 'ios' ? COLORS.backgroundLight ?? '#0d1530' : 'transparent',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    maxHeight: '85%',
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textDim,
    alignSelf: 'center',
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 16,
  },
  headerText: {
    flex: 1,
    gap: 6,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    lineHeight: 28,
  },
  intensityPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  intensityLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
  adviceText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.gold,
    letterSpacing: 0.3,
  },
  divider: {
    height: 1,
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textDim,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  bodyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  transitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  transitText: {
    flex: 1,
    gap: 3,
    paddingTop: 2,
  },
  transitPlanet: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  transitEffect: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  doIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(74,222,128,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  dontIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,94,94,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  listText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  closeBtn: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, tasks, apiProfile } = useApp();
  const [energy, setEnergy] = useState<DailyEnergy | null>(null);
  const [hours, setHours] = useState<PlanetaryHour[]>([]);
  const [currentHour, setCurrentHour] = useState<PlanetaryHour | null>(null);
  const [showEnergyDetail, setShowEnergyDetail] = useState(false);
  const [showPremium, setShowPremium] = useState(false);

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
            <Pressable
              onPress={() => {
                if (!apiProfile?.isPaid) { setShowPremium(true); return; }
                setShowEnergyDetail(true);
              }}
              style={styles.energyPressable}
            >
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
                  <View style={styles.readMoreRow}>
                    <Text style={styles.readMoreText}>Full reading</Text>
                    <Ionicons name="chevron-forward" size={13} color={COLORS.textDim} />
                  </View>
                </View>
              </CosmicCard>
            </Pressable>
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

      {energy && (
        <CosmicEnergyModal
          energy={energy}
          visible={showEnergyDetail}
          onClose={() => setShowEnergyDetail(false)}
          planetColors={energyPlanetColors}
        />
      )}

      <PremiumModal visible={showPremium} onClose={() => setShowPremium(false)} />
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
  energyPressable: { borderRadius: 20 },
  energyCard: {
    gap: 14,
  },
  readMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  readMoreText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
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
