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
  KeyboardAvoidingView,
} from 'react-native';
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
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const START_YEAR = 1940;
const END_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: END_YEAR - START_YEAR + 1 }, (_, i) =>
  String(START_YEAR + i)
);

const HOURS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const PERIODS = ['AM', 'PM'];

function getDaysInMonth(monthIdx: number, yearIdx: number): string[] {
  const year = START_YEAR + yearIdx;
  const count = new Date(year, monthIdx + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => String(i + 1));
}

function parseBirthDate(dateStr: string) {
  if (!dateStr) return { monthIdx: 0, dayIdx: 0, yearIdx: 50 };
  const parts = dateStr.split('-');
  if (parts.length !== 3) return { monthIdx: 0, dayIdx: 0, yearIdx: 50 };
  const [y, m, d] = parts.map(Number);
  return {
    monthIdx: Math.max(0, Math.min(11, m - 1)),
    dayIdx: Math.max(0, d - 1),
    yearIdx: Math.max(0, Math.min(YEARS.length - 1, y - START_YEAR)),
  };
}

function formatBirthDate(monthIdx: number, dayIdx: number, yearIdx: number): string {
  const year = START_YEAR + yearIdx;
  const month = String(monthIdx + 1).padStart(2, '0');
  const day = String(dayIdx + 1).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseBirthTime(timeStr: string) {
  if (!timeStr) return { hourIdx: 7, minuteIdx: 0, periodIdx: 0 };
  const parts = timeStr.split(':');
  if (parts.length < 2) return { hourIdx: 7, minuteIdx: 0, periodIdx: 0 };
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const period = h >= 12 ? 1 : 0;
  const hour12 = h % 12 || 12;
  return {
    hourIdx: Math.max(0, Math.min(11, hour12 - 1)),
    minuteIdx: Math.max(0, Math.min(59, m)),
    periodIdx: period,
  };
}

function formatBirthTime(hourIdx: number, minuteIdx: number, periodIdx: number): string {
  const hour12 = hourIdx + 1;
  let hour24: number;
  if (periodIdx === 0) {
    hour24 = hour12 === 12 ? 0 : hour12;
  } else {
    hour24 = hour12 === 12 ? 12 : hour12 + 12;
  }
  return `${String(hour24).padStart(2, '0')}:${String(minuteIdx).padStart(2, '0')}`;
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

  const initialDate = parseBirthDate(user?.birthDate || '');
  const initialTime = parseBirthTime(user?.birthTime || '');

  const [monthIdx, setMonthIdx] = useState(initialDate.monthIdx);
  const [dayIdx, setDayIdx] = useState(initialDate.dayIdx);
  const [yearIdx, setYearIdx] = useState(initialDate.yearIdx);
  const [hourIdx, setHourIdx] = useState(initialTime.hourIdx);
  const [minuteIdx, setMinuteIdx] = useState(initialTime.minuteIdx);
  const [periodIdx, setPeriodIdx] = useState(initialTime.periodIdx);
  const [location, setLocation] = useState(user?.location || '');
  const [saving, setSaving] = useState(false);

  const days = getDaysInMonth(monthIdx, yearIdx);

  const handleMonthChange = useCallback((idx: number) => {
    setMonthIdx(idx);
    const newDays = getDaysInMonth(idx, yearIdx);
    if (dayIdx >= newDays.length) {
      setDayIdx(newDays.length - 1);
    }
  }, [yearIdx, dayIdx]);

  const handleYearChange = useCallback((idx: number) => {
    setYearIdx(idx);
    const newDays = getDaysInMonth(monthIdx, idx);
    if (dayIdx >= newDays.length) {
      setDayIdx(newDays.length - 1);
    }
  }, [monthIdx, dayIdx]);

  const handleShow = () => {
    const d = parseBirthDate(user?.birthDate || '');
    const t = parseBirthTime(user?.birthTime || '');
    setMonthIdx(d.monthIdx);
    setDayIdx(d.dayIdx);
    setYearIdx(d.yearIdx);
    setHourIdx(t.hourIdx);
    setMinuteIdx(t.minuteIdx);
    setPeriodIdx(t.periodIdx);
    setLocation(user?.location || '');
  };

  const handleSave = async () => {
    setSaving(true);
    await setUser({
      name: user?.name || 'Seeker',
      birthDate: formatBirthDate(monthIdx, dayIdx, yearIdx),
      birthTime: formatBirthTime(hourIdx, minuteIdx, periodIdx),
      location: location.trim(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      onShow={handleShow}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={[styles.modalSheet, { paddingBottom: insets.bottom + 20 }]}
          onPress={() => {}}
        >
          {Platform.OS === 'ios' && (
            <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          )}

          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Birth Info</Text>
                <Pressable onPress={onClose} hitSlop={10}>
                  <Ionicons name="close" size={22} color={COLORS.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.pickerSection}>
                <View style={styles.pickerLabelRow}>
                  <View style={styles.pickerLabelIcon}>
                    <Ionicons name="calendar-outline" size={14} color={COLORS.accent} />
                  </View>
                  <Text style={styles.pickerLabel}>BIRTH DATE</Text>
                </View>

                <View style={styles.pickerRow}>
                  <View style={styles.pickerColLabels}>
                    <Text style={styles.colLabel}>Month</Text>
                    <Text style={styles.colLabel}>Day</Text>
                    <Text style={styles.colLabel}>Year</Text>
                  </View>
                  <View style={styles.pickerWheels}>
                    <WheelPicker
                      flex={3}
                      items={MONTHS}
                      selectedIndex={monthIdx}
                      onSelect={handleMonthChange}
                    />
                    <View style={styles.pickerDivider} />
                    <WheelPicker
                      key={`day-${monthIdx}-${yearIdx}`}
                      flex={2}
                      items={days}
                      selectedIndex={Math.min(dayIdx, days.length - 1)}
                      onSelect={setDayIdx}
                    />
                    <View style={styles.pickerDivider} />
                    <WheelPicker
                      flex={2}
                      items={YEARS}
                      selectedIndex={yearIdx}
                      onSelect={handleYearChange}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.sectionDivider} />

              <View style={styles.pickerSection}>
                <View style={styles.pickerLabelRow}>
                  <View style={styles.pickerLabelIcon}>
                    <Ionicons name="time-outline" size={14} color={COLORS.accent} />
                  </View>
                  <Text style={styles.pickerLabel}>BIRTH TIME</Text>
                </View>

                <View style={styles.pickerRow}>
                  <View style={styles.pickerColLabels}>
                    <Text style={styles.colLabel}>Hour</Text>
                    <Text style={styles.colLabel}>Min</Text>
                    <Text style={styles.colLabel}>AM/PM</Text>
                  </View>
                  <View style={styles.pickerWheels}>
                    <WheelPicker
                      flex={2}
                      items={HOURS_12}
                      selectedIndex={hourIdx}
                      onSelect={setHourIdx}
                    />
                    <View style={styles.pickerDivider} />
                    <WheelPicker
                      flex={2}
                      items={MINUTES}
                      selectedIndex={minuteIdx}
                      onSelect={setMinuteIdx}
                    />
                    <View style={styles.pickerDivider} />
                    <WheelPicker
                      flex={2}
                      items={PERIODS}
                      selectedIndex={periodIdx}
                      onSelect={setPeriodIdx}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.sectionDivider} />

              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              >
                <View style={styles.locationField}>
                  <View style={styles.pickerLabelRow}>
                    <View style={styles.pickerLabelIcon}>
                      <Ionicons name="location-outline" size={14} color={COLORS.accent} />
                    </View>
                    <Text style={styles.pickerLabel}>LOCATION</Text>
                  </View>
                  <TextInput
                    style={styles.locationInput}
                    value={location}
                    onChangeText={setLocation}
                    placeholder="City, Country (e.g. London, UK)"
                    placeholderTextColor={COLORS.textDim}
                    returnKeyType="done"
                    onSubmitEditing={handleSave}
                  />
                </View>
              </KeyboardAvoidingView>

              <PrimaryButton
                onPress={handleSave}
                label="Save Changes"
                loading={saving}
                style={styles.saveButton}
              />
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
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

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [year, month, day] = parts;
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const m = parseInt(month, 10);
    if (m < 1 || m > 12) return dateStr;
    return `${months[m - 1]} ${parseInt(day, 10)}, ${year}`;
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '—';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    const h = parseInt(parts[0], 10);
    const m = parts[1];
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${m} ${period}`;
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
              value={user?.birthDate ? formatDate(user.birthDate) : '—'}
            />
            <View style={styles.rowDivider} />
            <InfoRow
              icon="time-outline"
              label="Birth Time"
              value={user?.birthTime ? formatTime(user.birthTime) : '—'}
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

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20 },
  header: { marginBottom: 24 },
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
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 28 },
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
  statCardMiddle: { borderColor: COLORS.success + '30' },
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
  section: { marginBottom: 16 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.accent + '18',
    borderWidth: 1,
    borderColor: COLORS.accent + '35',
  },
  editBtnText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.accentLight,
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
  infoContent: { flex: 1, gap: 2 },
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
  settingTextGroup: { flex: 1 },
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: Platform.OS !== 'ios' ? COLORS.backgroundMid : 'transparent',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COLORS.cardBorder,
    maxHeight: '92%',
  },
  modalContent: {
    padding: 24,
    gap: 20,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textDim,
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  pickerSection: { gap: 12 },
  pickerLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  pickerLabelIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  pickerRow: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pickerColLabels: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  colLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  pickerWheels: {
    flexDirection: 'row',
    alignItems: 'center',
    height: PICKER_HEIGHT,
  },
  pickerDivider: {
    width: 1,
    height: '60%',
    backgroundColor: COLORS.separator,
    marginHorizontal: 2,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: COLORS.separator,
  },
  locationField: { gap: 10 },
  locationInput: {
    backgroundColor: 'rgba(15,26,61,0.6)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  saveButton: {},
});
