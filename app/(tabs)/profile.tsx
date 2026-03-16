import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  Platform,
  Modal,
  Pressable,
  TextInput,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import DatePicker from 'react-native-date-picker';
import { CosmicBackground } from '@/components/CosmicBackground';
import { CosmicCard } from '@/components/CosmicCard';
import { SectionHeader } from '@/components/SectionHeader';
import { PlanetOrb } from '@/components/PlanetBadge';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

const WORLD_CITIES = [
  'Abu Dhabi', 'Amsterdam', 'Ankara', 'Athens', 'Atlanta',
  'Auckland', 'Baghdad', 'Bangkok', 'Barcelona', 'Beijing',
  'Beirut', 'Berlin', 'Bogotá', 'Brussels', 'Buenos Aires',
  'Cairo', 'Calgary', 'Casablanca', 'Chennai', 'Chicago',
  'Colombo', 'Copenhagen', 'Dallas', 'Delhi', 'Dhaka',
  'Dubai', 'Dublin', 'Edinburgh', 'Frankfurt', 'Geneva',
  'Hanoi', 'Helsinki', 'Hong Kong', 'Houston', 'Istanbul',
  'Jakarta', 'Johannesburg', 'Kabul', 'Karachi', 'Kathmandu',
  'Kiev', 'Kolkata', 'Kuala Lumpur', 'Kuwait City', 'Lagos',
  'Lahore', 'Lima', 'Lisbon', 'London', 'Los Angeles',
  'Luxembourg', 'Madrid', 'Manama', 'Manila', 'Melbourne',
  'Mexico City', 'Miami', 'Milan', 'Minneapolis', 'Montreal',
  'Moscow', 'Mumbai', 'Muscat', 'Nairobi', 'New York',
  'Oslo', 'Ottawa', 'Paris', 'Perth', 'Prague',
  'Riyadh', 'Rome', 'San Francisco', 'Santiago', 'São Paulo',
  'Seattle', 'Seoul', 'Shanghai', 'Singapore', 'Sofia',
  'Stockholm', 'Sydney', 'Taipei', 'Tehran', 'Tel Aviv',
  'Tokyo', 'Toronto', 'Vancouver', 'Vienna', 'Warsaw',
  'Washington DC', 'Zurich',
].sort();

function parseDateStr(s: string | undefined): Date {
  if (!s) return new Date(2000, 0, 1);
  const d = new Date(s);
  return isNaN(d.getTime()) ? new Date(2000, 0, 1) : d;
}

function parseTimeStr(s: string | undefined): Date {
  const base = new Date();
  if (!s) return base;
  const [hh, mm] = s.split(':').map(Number);
  if (isNaN(hh) || isNaN(mm)) return base;
  base.setHours(hh, mm, 0, 0);
  return base;
}

function fmtStorageDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fmtStorageTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function CityPickerModal({
  visible,
  current,
  onSelect,
  onClose,
}: {
  visible: boolean;
  current: string;
  onSelect: (city: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const filtered = query.trim()
    ? WORLD_CITIES.filter(c => c.toLowerCase().includes(query.toLowerCase()))
    : WORLD_CITIES;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={[styles.citySheet, { paddingBottom: insets.bottom + 16 }]}
          onPress={() => {}}
        >
          {Platform.OS === 'ios' && (
            <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          )}
          <View style={styles.cityContent}>
            <View style={styles.modalHandle} />
            <View style={styles.cityHeader}>
              <Text style={styles.modalTitle}>Select City</Text>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={16} color={COLORS.textDim} />
              <TextInput
                style={styles.searchInput}
                value={query}
                onChangeText={setQuery}
                placeholder="Search cities..."
                placeholderTextColor={COLORS.textDim}
                autoFocus
                returnKeyType="search"
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={16} color={COLORS.textDim} />
                </Pressable>
              )}
            </View>
            <FlatList
              data={filtered}
              keyExtractor={item => item}
              style={styles.cityList}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isSelected = item === current;
                return (
                  <Pressable
                    style={styles.cityRow}
                    onPress={() => { onSelect(item); Haptics.selectionAsync(); onClose(); }}
                  >
                    <Ionicons
                      name={isSelected ? 'location' : 'location-outline'}
                      size={16}
                      color={isSelected ? COLORS.accent : COLORS.textDim}
                    />
                    <Text style={[styles.cityName, isSelected && styles.cityNameActive]}>
                      {item}
                    </Text>
                    {isSelected && <Ionicons name="checkmark" size={16} color={COLORS.accent} />}
                  </Pressable>
                );
              }}
              ItemSeparatorComponent={() => <View style={styles.citySeparator} />}
              ListEmptyComponent={
                <View style={styles.cityEmpty}>
                  <Text style={styles.cityEmptyText}>No cities found</Text>
                </View>
              }
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
  onEdit?: () => void;
}

function InfoRow({ icon, label, value, onEdit }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon as any} size={16} color={COLORS.accent} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || '—'}</Text>
      </View>
      {onEdit && (
        <Pressable onPress={onEdit} hitSlop={10} style={styles.rowEditBtn}>
          <Ionicons name="pencil-outline" size={15} color={COLORS.accentLight} />
        </Pressable>
      )}
    </View>
  );
}

export default function ProfileScreen() {
  const { user, setUser, notificationsEnabled, setNotificationsEnabled, tasks } = useApp();
  const insets = useSafeAreaInsets();

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);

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

  const saveDate = async (date: Date) => {
    await setUser({
      ...(user as any),
      birthProfile: {
        ...(user?.birthProfile as any),
        date: fmtStorageDate(date),
      },
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const saveTime = async (date: Date) => {
    await setUser({
      ...(user as any),
      birthProfile: {
        ...(user?.birthProfile as any),
        time: fmtStorageTime(date),
      },
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const saveCity = async (city: string) => {
    await setUser({
      ...(user as any),
      birthProfile: {
        ...(user?.birthProfile as any),
        city,
      },
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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
          <SectionHeader title="Birth Information" />
          <CosmicCard glowColor={COLORS.accent}>
            <InfoRow
              icon="calendar-outline"
              label="Birth Date"
              value={user?.birthProfile?.date ? formatDate(user.birthProfile.date) : '—'}
              onEdit={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowDatePicker(true);
              }}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="time-outline"
              label="Birth Time"
              value={user?.birthProfile?.time ? formatTime(user.birthProfile.time) : '—'}
              onEdit={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowTimePicker(true);
              }}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="location-outline"
              label="City"
              value={user?.birthProfile?.city || '—'}
              onEdit={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowCityPicker(true);
              }}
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
      </ScrollView>

      {/* Native Date Picker */}
      {Platform.OS !== 'web' && (
        <DatePicker
          modal
          open={showDatePicker}
          date={parseDateStr(user?.birthProfile?.date)}
          mode="date"
          maximumDate={new Date()}
          title="Birth Date"
          confirmText="Save"
          cancelText="Cancel"
          theme="dark"
          onConfirm={(date) => {
            setShowDatePicker(false);
            saveDate(date);
          }}
          onCancel={() => setShowDatePicker(false)}
        />
      )}

      {/* Native Time Picker */}
      {Platform.OS !== 'web' && (
        <DatePicker
          modal
          open={showTimePicker}
          date={parseTimeStr(user?.birthProfile?.time)}
          mode="time"
          title="Birth Time"
          confirmText="Save"
          cancelText="Cancel"
          theme="dark"
          onConfirm={(date) => {
            setShowTimePicker(false);
            saveTime(date);
          }}
          onCancel={() => setShowTimePicker(false)}
        />
      )}

      {/* City Picker */}
      <CityPickerModal
        visible={showCityPicker}
        current={user?.birthProfile?.city || ''}
        onSelect={saveCity}
        onClose={() => setShowCityPicker(false)}
      />
    </CosmicBackground>
  );
}

const MODAL_BG = Platform.OS !== 'ios' ? COLORS.backgroundMid : 'transparent';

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
  rowEditBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.accent + '18',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.accent + '35',
  },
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

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end',
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: COLORS.textDim, alignSelf: 'center', marginBottom: 4,
  },
  modalTitle: { fontSize: 22, fontFamily: 'Inter_600SemiBold', color: COLORS.text },

  citySheet: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    overflow: 'hidden', backgroundColor: MODAL_BG,
    borderWidth: 1, borderBottomWidth: 0, borderColor: COLORS.cardBorder,
    maxHeight: '85%',
  },
  cityContent: { flex: 1, padding: 20, gap: 14 },
  cityHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.card, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.cardBorder,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  searchInput: {
    flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular',
    color: COLORS.text, padding: 0,
  },
  cityList: { flex: 1 },
  cityRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 13, paddingHorizontal: 4,
  },
  cityName: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', color: COLORS.text },
  cityNameActive: { fontFamily: 'Inter_600SemiBold', color: COLORS.accentLight },
  citySeparator: { height: StyleSheet.hairlineWidth, backgroundColor: COLORS.separator },
  cityEmpty: { alignItems: 'center', paddingTop: 32 },
  cityEmptyText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: COLORS.textDim },
});
