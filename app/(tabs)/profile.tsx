import React, { useState, useCallback } from 'react';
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
import { CosmicBackground } from '@/components/CosmicBackground';
import { CosmicCard } from '@/components/CosmicCard';
import { SectionHeader } from '@/components/SectionHeader';
import { PlanetOrb } from '@/components/PlanetBadge';
import { PrimaryButton } from '@/components/PrimaryButton';
import { WheelPicker, PICKER_HEIGHT } from '@/components/WheelPicker';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
const START_YEAR = 1940;
const END_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: END_YEAR - START_YEAR + 1 }, (_, i) => String(START_YEAR + i));
const HOURS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const PERIODS = ['AM', 'PM'];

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

function getDaysInMonth(monthIdx: number, yearIdx: number): string[] {
  const year = START_YEAR + yearIdx;
  const count = new Date(year, monthIdx + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => String(i + 1));
}

function parseBirthDate(s: string) {
  if (!s) return { monthIdx: 0, dayIdx: 0, yearIdx: 50 };
  const p = s.split('-');
  if (p.length !== 3) return { monthIdx: 0, dayIdx: 0, yearIdx: 50 };
  const [y, m, d] = p.map(Number);
  return {
    monthIdx: Math.max(0, Math.min(11, m - 1)),
    dayIdx: Math.max(0, d - 1),
    yearIdx: Math.max(0, Math.min(YEARS.length - 1, y - START_YEAR)),
  };
}

function formatBirthDate(mi: number, di: number, yi: number): string {
  return `${START_YEAR + yi}-${String(mi + 1).padStart(2, '0')}-${String(di + 1).padStart(2, '0')}`;
}

function parseBirthTime(s: string) {
  if (!s) return { hourIdx: 7, minuteIdx: 0, periodIdx: 0 };
  const p = s.split(':');
  if (p.length < 2) return { hourIdx: 7, minuteIdx: 0, periodIdx: 0 };
  const h = parseInt(p[0], 10), m = parseInt(p[1], 10);
  const period = h >= 12 ? 1 : 0;
  const hour12 = h % 12 || 12;
  return {
    hourIdx: Math.max(0, Math.min(11, hour12 - 1)),
    minuteIdx: Math.max(0, Math.min(59, m)),
    periodIdx: period,
  };
}

function formatBirthTime(hi: number, mi: number, pi: number): string {
  const h12 = hi + 1;
  const h24 = pi === 0 ? (h12 === 12 ? 0 : h12) : (h12 === 12 ? 12 : h12 + 12);
  return `${String(h24).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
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
                    style={[styles.cityRow, isSelected && styles.cityRowActive]}
                    onPress={() => {
                      onSelect(item);
                      Haptics.selectionAsync();
                      onClose();
                    }}
                  >
                    <Ionicons
                      name={isSelected ? 'location' : 'location-outline'}
                      size={16}
                      color={isSelected ? COLORS.accent : COLORS.textDim}
                    />
                    <Text style={[styles.cityName, isSelected && styles.cityNameActive]}>
                      {item}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={16} color={COLORS.accent} />
                    )}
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

function EditBirthInfoModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { user, setUser } = useApp();
  const insets = useSafeAreaInsets();

  const initDate = parseBirthDate(user?.birthProfile?.date || '');
  const initTime = parseBirthTime(user?.birthProfile?.time || '');

  const [monthIdx, setMonthIdx] = useState(initDate.monthIdx);
  const [dayIdx, setDayIdx] = useState(initDate.dayIdx);
  const [yearIdx, setYearIdx] = useState(initDate.yearIdx);
  const [hourIdx, setHourIdx] = useState(initTime.hourIdx);
  const [minuteIdx, setMinuteIdx] = useState(initTime.minuteIdx);
  const [periodIdx, setPeriodIdx] = useState(initTime.periodIdx);
  const [location, setLocation] = useState(user?.birthProfile?.city || '');
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const days = getDaysInMonth(monthIdx, yearIdx);

  const handleMonthChange = useCallback((idx: number) => {
    setMonthIdx(idx);
    const newDays = getDaysInMonth(idx, yearIdx);
    if (dayIdx >= newDays.length) setDayIdx(newDays.length - 1);
  }, [yearIdx, dayIdx]);

  const handleYearChange = useCallback((idx: number) => {
    setYearIdx(idx);
    const newDays = getDaysInMonth(monthIdx, idx);
    if (dayIdx >= newDays.length) setDayIdx(newDays.length - 1);
  }, [monthIdx, dayIdx]);

  const handleShow = () => {
    const d = parseBirthDate(user?.birthProfile?.date || '');
    const t = parseBirthTime(user?.birthProfile?.time || '');
    setMonthIdx(d.monthIdx);
    setDayIdx(d.dayIdx);
    setYearIdx(d.yearIdx);
    setHourIdx(t.hourIdx);
    setMinuteIdx(t.minuteIdx);
    setPeriodIdx(t.periodIdx);
    setLocation(user?.birthProfile?.city || '');
  };

  const handleSave = async () => {
    setSaving(true);
    await setUser({
      ...(user as any),
      name: user?.name || 'Seeker',
      birthProfile: {
        date: formatBirthDate(monthIdx, dayIdx, yearIdx),
        time: formatBirthTime(hourIdx, minuteIdx, periodIdx),
        city: location,
        latitude: user?.birthProfile?.latitude ?? 0,
        longitude: user?.birthProfile?.longitude ?? 0,
        timezone: user?.birthProfile?.timezone ?? null,
      },
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    onClose();
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
        onShow={handleShow}
      >
        <Pressable style={styles.modalOverlay} onPress={onClose}>
          <Pressable
            style={[styles.editSheet, { paddingBottom: insets.bottom + 20 }]}
            onPress={() => {}}
          >
            {Platform.OS === 'ios' && (
              <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
            )}
            <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
              <View style={styles.editContent}>
                <View style={styles.modalHandle} />
                <View style={styles.editHeader}>
                  <Text style={styles.modalTitle}>Edit Birth Info</Text>
                  <Pressable onPress={onClose} hitSlop={10}>
                    <Ionicons name="close" size={22} color={COLORS.textSecondary} />
                  </Pressable>
                </View>

                <View style={styles.pickerBlock}>
                  <View style={styles.pickerBlockLabel}>
                    <Ionicons name="calendar-outline" size={14} color={COLORS.accent} />
                    <Text style={styles.pickerBlockTitle}>BIRTH DATE</Text>
                  </View>
                  <View style={styles.pickerCard}>
                    <View style={styles.pickerHeaders}>
                      <Text style={[styles.pickerColHeader, { flex: 3 }]}>Month</Text>
                      <Text style={[styles.pickerColHeader, { flex: 2 }]}>Day</Text>
                      <Text style={[styles.pickerColHeader, { flex: 2 }]}>Year</Text>
                    </View>
                    <View style={styles.pickerWheelRow}>
                      <WheelPicker
                        flex={3}
                        items={MONTHS}
                        selectedIndex={monthIdx}
                        onSelect={handleMonthChange}
                      />
                      <View style={styles.wheelDivider} />
                      <WheelPicker
                        key={`d-${monthIdx}-${yearIdx}`}
                        flex={2}
                        items={days}
                        selectedIndex={Math.min(dayIdx, days.length - 1)}
                        onSelect={setDayIdx}
                      />
                      <View style={styles.wheelDivider} />
                      <WheelPicker
                        flex={2}
                        items={YEARS}
                        selectedIndex={yearIdx}
                        onSelect={handleYearChange}
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.pickerBlock}>
                  <View style={styles.pickerBlockLabel}>
                    <Ionicons name="time-outline" size={14} color={COLORS.accent} />
                    <Text style={styles.pickerBlockTitle}>BIRTH TIME</Text>
                  </View>
                  <View style={styles.pickerCard}>
                    <View style={styles.pickerHeaders}>
                      <Text style={[styles.pickerColHeader, { flex: 2 }]}>Hour</Text>
                      <Text style={[styles.pickerColHeader, { flex: 2 }]}>Min</Text>
                      <Text style={[styles.pickerColHeader, { flex: 2 }]}>Period</Text>
                    </View>
                    <View style={styles.pickerWheelRow}>
                      <WheelPicker
                        flex={2}
                        items={HOURS_12}
                        selectedIndex={hourIdx}
                        onSelect={setHourIdx}
                      />
                      <View style={styles.wheelDivider} />
                      <WheelPicker
                        flex={2}
                        items={MINUTES}
                        selectedIndex={minuteIdx}
                        onSelect={setMinuteIdx}
                      />
                      <View style={styles.wheelDivider} />
                      <WheelPicker
                        flex={2}
                        items={PERIODS}
                        selectedIndex={periodIdx}
                        onSelect={setPeriodIdx}
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.locationBlock}>
                  <View style={styles.pickerBlockLabel}>
                    <Ionicons name="location-outline" size={14} color={COLORS.accent} />
                    <Text style={styles.pickerBlockTitle}>LOCATION</Text>
                  </View>
                  <Pressable
                    style={styles.citySelectBtn}
                    onPress={() => {
                      setShowCityPicker(true);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  >
                    <Ionicons name="globe-outline" size={18} color={COLORS.accent} />
                    <Text style={[
                      styles.citySelectText,
                      !location && styles.citySelectPlaceholder,
                    ]}>
                      {location || 'Select your city'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={COLORS.textDim} />
                  </Pressable>
                </View>

                <PrimaryButton
                  onPress={handleSave}
                  label="Save Changes"
                  loading={saving}
                />
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <CityPickerModal
        visible={showCityPicker}
        current={location}
        onSelect={setLocation}
        onClose={() => setShowCityPicker(false)}
      />
    </>
  );
}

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
  const [showEditModal, setShowEditModal] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : 0;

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
        contentInsetAdjustmentBehavior="automatic"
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

        <Animated.View entering={FadeInDown.delay(180).springify()} style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <SectionHeader title="Birth Information" />
            <Pressable
              style={styles.editBtn}
              onPress={() => {
                setShowEditModal(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
                  <Text style={styles.settingDescription}>
                    Update your birth details
                  </Text>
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
                  <Text style={styles.settingDescription}>
                    Align your tasks with the cosmos
                  </Text>
                </View>
              </View>
              <Text style={styles.versionText}>v1.0</Text>
            </View>
          </CosmicCard>
        </Animated.View>
      </ScrollView>

      <EditBirthInfoModal visible={showEditModal} onClose={() => setShowEditModal(false)} />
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
  sectionHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12,
    backgroundColor: COLORS.accent + '18', borderWidth: 1, borderColor: COLORS.accent + '35',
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

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end',
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: COLORS.textDim, alignSelf: 'center', marginBottom: 4,
  },
  modalTitle: { fontSize: 22, fontFamily: 'Inter_600SemiBold', color: COLORS.text },

  editSheet: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    overflow: 'hidden', backgroundColor: MODAL_BG,
    borderWidth: 1, borderBottomWidth: 0, borderColor: COLORS.cardBorder,
    maxHeight: '90%',
  },
  editContent: { padding: 24, gap: 20 },
  editHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },

  pickerBlock: { gap: 10 },
  pickerBlockLabel: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  pickerBlockTitle: {
    fontSize: 11, fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary, letterSpacing: 1.2, textTransform: 'uppercase',
  },
  pickerCard: {
    backgroundColor: COLORS.card, borderRadius: 16,
    borderWidth: 1, borderColor: COLORS.cardBorder,
    overflow: 'hidden', paddingHorizontal: 10, paddingBottom: 8,
  },
  pickerHeaders: {
    flexDirection: 'row', paddingTop: 10, paddingBottom: 4, paddingHorizontal: 4,
  },
  pickerColHeader: {
    textAlign: 'center', fontSize: 10, fontFamily: 'Inter_500Medium',
    color: COLORS.textDim, letterSpacing: 0.6, textTransform: 'uppercase',
  },
  pickerWheelRow: {
    flexDirection: 'row', alignItems: 'center', height: PICKER_HEIGHT,
  },
  wheelDivider: {
    width: StyleSheet.hairlineWidth, height: '55%', backgroundColor: COLORS.separator,
  },

  locationBlock: { gap: 10 },
  citySelectBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.card, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.cardBorder,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  citySelectText: {
    flex: 1, fontSize: 15, fontFamily: 'Inter_500Medium', color: COLORS.text,
  },
  citySelectPlaceholder: { color: COLORS.textDim, fontFamily: 'Inter_400Regular' },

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
  cityRowActive: { opacity: 1 },
  cityName: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', color: COLORS.text },
  cityNameActive: { fontFamily: 'Inter_600SemiBold', color: COLORS.accentLight },
  citySeparator: { height: StyleSheet.hairlineWidth, backgroundColor: COLORS.separator },
  cityEmpty: { alignItems: 'center', paddingTop: 32 },
  cityEmptyText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: COLORS.textDim },
});
