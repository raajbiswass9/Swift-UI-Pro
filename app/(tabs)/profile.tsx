import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { CosmicBackground } from '@/components/CosmicBackground';
import { CosmicCard } from '@/components/CosmicCard';
import { SectionHeader } from '@/components/SectionHeader';
import { PlanetOrb } from '@/components/PlanetBadge';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon as any} size={16} color={COLORS.accent} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, notificationsEnabled, setNotificationsEnabled, tasks } = useApp();
  const insets = useSafeAreaInsets();

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    const [year, month, day] = dateStr.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(month) - 1]} ${parseInt(day)}, ${year}`;
  };

  return (
    <CosmicBackground>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 }]}
      >
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
          <Text style={styles.screenTitle}>Profile</Text>
          <Text style={styles.screenSubtitle}>Your cosmic identity</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).springify()} style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <PlanetOrb planet="Moon" size={64} />
            </View>
          </View>
          <Text style={styles.displayName}>{user?.name || 'Cosmic Seeker'}</Text>
          <Text style={styles.displayLocation}>{user?.location || 'Unknown Realm'}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalCount}</Text>
            <Text style={styles.statLabel}>Intentions</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Text style={[styles.statNumber, { color: COLORS.success }]}>{completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.gold }]}>{totalCount - completedCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).springify()} style={styles.section}>
          <SectionHeader title="Birth Information" />
          <CosmicCard glowColor={COLORS.accent}>
            <InfoRow
              icon="calendar-outline"
              label="Birth Date"
              value={user?.birthDate ? formatDate(user.birthDate) : '—'}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="time-outline"
              label="Birth Time"
              value={user?.birthTime || '—'}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="location-outline"
              label="Location"
              value={user?.location || '—'}
            />
          </CosmicCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.section}>
          <SectionHeader title="Settings" />
          <CosmicCard>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIconWrap}>
                  <Ionicons name="notifications-outline" size={18} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Optimal Task Notifications</Text>
                  <Text style={styles.settingDescription}>Alert me during aligned planetary hours</Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: COLORS.border, true: COLORS.accent + '80' }}
                thumbColor={notificationsEnabled ? COLORS.accentLight : COLORS.textDim}
                ios_backgroundColor={COLORS.border}
              />
            </View>
          </CosmicCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
          <CosmicCard>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIconWrap, { backgroundColor: COLORS.goldGlow }]}>
                  <Ionicons name="sparkles-outline" size={18} color={COLORS.gold} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>CosmicDo</Text>
                  <Text style={styles.settingDescription}>Align your tasks with the cosmos</Text>
                </View>
              </View>
              <Text style={styles.versionText}>v1.0</Text>
            </View>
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
    marginBottom: 24,
  },
  screenTitle: {
    fontSize: 32,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  screenSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: COLORS.accent + '40',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayName: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  displayLocation: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 4,
  },
  statCardMiddle: {
    borderColor: COLORS.success + '30',
  },
  statNumber: {
    fontSize: 26,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
    letterSpacing: 0.3,
  },
  section: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  infoIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.separator,
    marginVertical: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
  },
  settingDescription: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    marginTop: 1,
  },
  versionText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
  },
});
