import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  FlatList,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { CosmicBackground } from '@/components/CosmicBackground';
import { PrimaryButton } from '@/components/PrimaryButton';
import { WheelPicker, PICKER_HEIGHT } from '@/components/WheelPicker';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const START_YEAR = 1940;
const END_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: END_YEAR - START_YEAR + 1 }, (_, i) => String(START_YEAR + i));
const HOURS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, ' '));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const PERIODS = ['AM', 'PM'];

const WORLD_CITIES = [
  'Abu Dhabi', 'Amsterdam', 'Ankara', 'Athens', 'Atlanta', 'Auckland',
  'Baghdad', 'Bangkok', 'Barcelona', 'Beijing', 'Beirut', 'Berlin',
  'Bogotá', 'Brussels', 'Buenos Aires', 'Cairo', 'Calgary', 'Casablanca',
  'Chennai', 'Chicago', 'Colombo', 'Copenhagen', 'Dallas', 'Delhi',
  'Dhaka', 'Dubai', 'Dublin', 'Edinburgh', 'Frankfurt', 'Geneva',
  'Hanoi', 'Helsinki', 'Hong Kong', 'Houston', 'Istanbul', 'Jakarta',
  'Johannesburg', 'Kabul', 'Karachi', 'Kathmandu', 'Kiev', 'Kolkata',
  'Kuala Lumpur', 'Kuwait City', 'Lagos', 'Lahore', 'Lima', 'Lisbon',
  'London', 'Los Angeles', 'Luxembourg', 'Madrid', 'Manama', 'Manila',
  'Melbourne', 'Mexico City', 'Miami', 'Milan', 'Minneapolis', 'Montreal',
  'Moscow', 'Mumbai', 'Muscat', 'Nairobi', 'New York', 'Oslo', 'Ottawa',
  'Paris', 'Perth', 'Prague', 'Riyadh', 'Rome', 'San Francisco',
  'Santiago', 'São Paulo', 'Seattle', 'Seoul', 'Shanghai', 'Singapore',
  'Sofia', 'Stockholm', 'Sydney', 'Taipei', 'Tehran', 'Tel Aviv',
  'Tokyo', 'Toronto', 'Vancouver', 'Vienna', 'Warsaw', 'Washington DC', 'Zurich',
].sort();

function getDaysInMonth(monthIdx: number, yearIdx: number): string[] {
  const year = START_YEAR + yearIdx;
  const count = new Date(year, monthIdx + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => String(i + 1));
}

function parseBirthDate(s: string) {
  if (!s) return { monthIdx: 0, dayIdx: 0, yearIdx: Math.floor(YEARS.length / 2) };
  const p = s.split('-');
  if (p.length !== 3) return { monthIdx: 0, dayIdx: 0, yearIdx: Math.floor(YEARS.length / 2) };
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
      <Pressable style={styles.cityOverlay} onPress={onClose}>
        <Pressable style={[styles.citySheet, { paddingBottom: insets.bottom + 16 }]} onPress={() => {}}>
          {Platform.OS === 'ios' && (
            <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          )}
          <View style={styles.cityContent}>
            <View style={styles.handle} />
            <View style={styles.cityHeader}>
              <Text style={styles.cityTitle}>Select City</Text>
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
                    <Text style={[styles.cityName, isSelected && styles.cityNameActive]}>{item}</Text>
                    {isSelected && <Ionicons name="checkmark" size={16} color={COLORS.accent} />}
                  </Pressable>
                );
              }}
              ItemSeparatorComponent={() => <View style={styles.citySep} />}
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

export default function EditBirthInfoScreen() {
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
  const [city, setCity] = useState(user?.birthProfile?.city || '');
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

  const handleSave = async () => {
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setUser({
      ...(user as any),
      birthProfile: {
        ...(user?.birthProfile as any),
        date: formatBirthDate(monthIdx, dayIdx, yearIdx),
        time: formatBirthTime(hourIdx, minuteIdx, periodIdx),
        city,
      },
    });
    setSaving(false);
    router.back();
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <CosmicBackground>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn} hitSlop={12}>
          <Ionicons name="close" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Birth Info</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        bounces={false}
      >
        {/* BIRTH DATE */}
        <View style={styles.section}>
          <View style={styles.sectionLabel}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.accent} />
            <Text style={styles.sectionTitle}>BIRTH DATE</Text>
          </View>
          <View style={styles.pickerCard}>
            <View style={styles.pickerHeaders}>
              <Text style={[styles.colHeader, { flex: 3 }]}>Month</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Day</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Year</Text>
            </View>
            <View style={[styles.wheelRow, { height: PICKER_HEIGHT }]}>
              <WheelPicker
                flex={3}
                items={SHORT_MONTHS}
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

        {/* BIRTH TIME */}
        <View style={styles.section}>
          <View style={styles.sectionLabel}>
            <Ionicons name="time-outline" size={14} color={COLORS.accent} />
            <Text style={styles.sectionTitle}>BIRTH TIME</Text>
          </View>
          <View style={styles.pickerCard}>
            <View style={styles.pickerHeaders}>
              <Text style={[styles.colHeader, { flex: 2 }]}>Hour</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Min</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Period</Text>
            </View>
            <View style={[styles.wheelRow, { height: PICKER_HEIGHT }]}>
              <WheelPicker flex={2} items={HOURS_12} selectedIndex={hourIdx} onSelect={setHourIdx} />
              <View style={styles.wheelDivider} />
              <WheelPicker flex={2} items={MINUTES} selectedIndex={minuteIdx} onSelect={setMinuteIdx} />
              <View style={styles.wheelDivider} />
              <WheelPicker flex={2} items={PERIODS} selectedIndex={periodIdx} onSelect={setPeriodIdx} />
            </View>
          </View>
        </View>

        {/* CITY */}
        <View style={styles.section}>
          <View style={styles.sectionLabel}>
            <Ionicons name="location-outline" size={14} color={COLORS.accent} />
            <Text style={styles.sectionTitle}>BIRTH LOCATION</Text>
          </View>
          <Pressable
            style={styles.cityBtn}
            onPress={() => {
              setShowCityPicker(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Ionicons name="globe-outline" size={18} color={COLORS.accent} />
            <Text style={[styles.cityBtnText, !city && styles.cityBtnPlaceholder]}>
              {city || 'Select your city'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={COLORS.textDim} />
          </Pressable>
        </View>

        <View style={styles.saveWrap}>
          <PrimaryButton onPress={handleSave} label="Save Changes" loading={saving} />
        </View>
      </ScrollView>

      <CityPickerModal
        visible={showCityPicker}
        current={city}
        onSelect={setCity}
        onClose={() => setShowCityPicker(false)}
      />
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  scroll: {
    paddingHorizontal: 20,
    gap: 24,
  },
  section: { gap: 10 },
  sectionLabel: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  pickerCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingBottom: 8,
  },
  pickerHeaders: {
    flexDirection: 'row',
    paddingTop: 10,
    paddingBottom: 4,
    paddingHorizontal: 4,
  },
  colHeader: {
    textAlign: 'center',
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textDim,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  wheelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wheelDivider: {
    width: StyleSheet.hairlineWidth,
    height: '55%',
    backgroundColor: COLORS.separator,
  },
  cityBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  cityBtnText: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
  },
  cityBtnPlaceholder: {
    color: COLORS.textDim,
    fontFamily: 'Inter_400Regular',
  },
  saveWrap: { marginTop: 8 },

  cityOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end',
  },
  citySheet: {
    height: '78%',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: Platform.OS !== 'ios' ? COLORS.backgroundMid : COLORS.backgroundMid,
    borderWidth: 1, borderBottomWidth: 0, borderColor: COLORS.cardBorder,
  },
  cityContent: { flex: 1, padding: 20, paddingTop: 12, gap: 12 },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: COLORS.textDim, alignSelf: 'center', marginBottom: 4,
  },
  cityHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  cityTitle: { fontSize: 20, fontFamily: 'Inter_600SemiBold', color: COLORS.text },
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
  citySep: { height: StyleSheet.hairlineWidth, backgroundColor: COLORS.separator },
  cityEmpty: { alignItems: 'center', paddingTop: 32 },
  cityEmptyText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: COLORS.textDim },
});
