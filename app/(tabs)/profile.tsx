import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  Platform,
  Alert,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { CosmicBackground } from '@/components/CosmicBackground';
import { CosmicCard } from '@/components/CosmicCard';
import { SectionHeader } from '@/components/SectionHeader';
import { PlanetOrb } from '@/components/PlanetBadge';
import { useApp } from '@/context/AppContext';
import { PremiumModal } from '@/components/PremiumModal';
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
  const { user, notificationsEnabled, setNotificationsEnabled, tasks, logout, apiProfile } = useApp();
  const insets = useSafeAreaInsets();
  const [loggingOut, setLoggingOut] = useState(false);
  const [showPremium, setShowPremium] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out? All locally stored data will be cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            try {
              await logout();
              router.replace('/register');
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  const formatDate = (s: string) => {
    if (!s) return '—';
    const p = s.split('-');
    if (p.length !== 3) return s;
    const [year, month, day] = p;
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const m = parseInt(month, 10);
    if (m < 1 || m > 12) return s;
    return `${months[m - 1]} ${parseInt(day, 10)}, ${year}`;
  };

  const formatTime = (s: string) => {
    if (!s) return '—';
    const p = s.split(':');
    if (p.length < 2) return s;
    const h = parseInt(p[0], 10);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${p[1]} ${period}`;
  };

  return (
    <CosmicBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
        ]}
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
          <Text style={styles.displayLocation}>{user?.birthProfile?.city || 'Unknown Realm'}</Text>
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
            <Text style={[styles.statNumber, { color: COLORS.gold }]}>
              {totalCount - completedCount}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </Animated.View>

        {/* Birth Information */}
        <Animated.View entering={FadeInDown.delay(180).springify()} style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <SectionHeader title="Birth Information" />
            <Pressable
              style={styles.editBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/edit-birth-info');
              }}
            >
              <Ionicons name="pencil-outline" size={14} color={COLORS.accentLight} />
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          </View>
          <CosmicCard glowColor={COLORS.accent}>
            <InfoRow
              icon="calendar-outline"
              label="Birth Date"
              value={user?.birthProfile?.date ? formatDate(user.birthProfile.date) : '—'}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="time-outline"
              label="Birth Time"
              value={user?.birthProfile?.time ? formatTime(user.birthProfile.time) : '—'}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="location-outline"
              label="City"
              value={user?.birthProfile?.city || '—'}
            />
          </CosmicCard>
        </Animated.View>

        {/* Settings */}
        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.section}>
          <SectionHeader title="Settings" />
          <CosmicCard>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIconWrap}>
                  <Ionicons name="notifications-outline" size={18} color={COLORS.accent} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={styles.settingLabel}>Optimal Task Notifications</Text>
                  <Text style={styles.settingDescription}>
                    Alert me during aligned planetary hours
                  </Text>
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

            <View style={styles.rowDivider} />

            <Pressable
              style={styles.settingRow}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (!apiProfile?.isPaid) { setShowPremium(true); return; }
                router.push('/birth-info');
              }}
            >
              <View style={styles.settingLeft}>
                <View style={[styles.settingIconWrap, { backgroundColor: COLORS.accent + '20' }]}>
                  <Ionicons name="planet-outline" size={18} color={COLORS.accent} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={styles.settingLabel}>Your Cosmic Blueprint</Text>
                  <Text style={styles.settingDescription}>Update your birth details</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textDim} />
            </Pressable>
          </CosmicCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
          <CosmicCard>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIconWrap, { backgroundColor: COLORS.goldGlow }]}>
                  <Ionicons name="sparkles-outline" size={18} color={COLORS.gold} />
                </View>
                <View style={styles.settingTextGroup}>
                  <Text style={styles.settingLabel}>CosmicDo</Text>
                  <Text style={styles.settingDescription}>Align your tasks with the cosmos</Text>
                </View>
              </View>
              <Text style={styles.versionText}>v1.0</Text>
            </View>
          </CosmicCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(360).springify()} style={styles.section}>
          <Pressable
            style={[styles.logoutBtn, loggingOut && styles.logoutBtnDisabled]}
            onPress={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color="#FF5E5E" />
            ) : (
              <Ionicons name="log-out-outline" size={20} color="#FF5E5E" />
            )}
            <Text style={styles.logoutText}>
              {loggingOut ? 'Signing out...' : 'Sign Out'}
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
      <PremiumModal visible={showPremium} onClose={() => setShowPremium(false)} />
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20 },
  header: { marginBottom: 24 },
  screenTitle: { fontSize: 32, fontFamily: 'Inter_600SemiBold', color: COLORS.text },
  screenSubtitle: {
    fontSize: 13, fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary, marginTop: 3,
  },
  avatarSection: { alignItems: 'center', marginBottom: 24, gap: 8 },
  avatarRing: {
    width: 96, height: 96, borderRadius: 48,
    borderWidth: 2, borderColor: COLORS.accent + '40',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 10,
  },
  avatar: {
    width: 86, height: 86, borderRadius: 43,
    backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center',
  },
  displayName: { fontSize: 22, fontFamily: 'Inter_600SemiBold', color: COLORS.text },
  displayLocation: { fontSize: 13, fontFamily: 'Inter_400Regular', color: COLORS.textSecondary },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 28 },
  statCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: 16,
    borderWidth: 1, borderColor: COLORS.cardBorder,
    paddingVertical: 16, alignItems: 'center', gap: 4,
  },
  statCardMiddle: { borderColor: COLORS.success + '30' },
  statNumber: { fontSize: 26, fontFamily: 'Inter_600SemiBold', color: COLORS.text },
  statLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: COLORS.textDim, letterSpacing: 0.3 },
  section: { marginBottom: 16 },
  sectionHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12,
    backgroundColor: COLORS.accent + '18',
    borderWidth: 1, borderColor: COLORS.accent + '35',
  },
  editBtnText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: COLORS.accentLight },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  infoIconWrap: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.accentGlow, alignItems: 'center', justifyContent: 'center',
  },
  infoContent: { flex: 1, gap: 2 },
  infoLabel: {
    fontSize: 11, fontFamily: 'Inter_500Medium', color: COLORS.textDim,
    letterSpacing: 0.5, textTransform: 'uppercase',
  },
  infoValue: { fontSize: 15, fontFamily: 'Inter_500Medium', color: COLORS.text },
  rowDivider: { height: 1, backgroundColor: COLORS.separator, marginVertical: 8 },
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 12,
  },
  settingLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingTextGroup: { flex: 1 },
  settingIconWrap: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.accentGlow, alignItems: 'center', justifyContent: 'center',
  },
  settingLabel: { fontSize: 15, fontFamily: 'Inter_500Medium', color: COLORS.text },
  settingDescription: { fontSize: 12, fontFamily: 'Inter_400Regular', color: COLORS.textDim, marginTop: 1 },
  versionText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: COLORS.textDim },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,94,94,0.3)',
    backgroundColor: 'rgba(255,94,94,0.08)',
  },
  logoutBtnDisabled: { opacity: 0.5 },
  logoutText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#FF5E5E',
    letterSpacing: 0.2,
  },
});
