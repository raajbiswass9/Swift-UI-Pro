import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  FlatList,
  Platform,
  Modal,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { CosmicBackground } from '@/components/CosmicBackground';
import { PrimaryButton } from '@/components/PrimaryButton';
import { CosmicCard } from '@/components/CosmicCard';
import { WheelPicker, PICKER_HEIGHT } from '@/components/WheelPicker';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const START_YEAR = 1940;
const END_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: END_YEAR - START_YEAR + 1 }, (_, i) => String(START_YEAR + i));
const HOURS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, ' '));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const PERIODS = ['AM', 'PM'];

const CITIES = [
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

function parseSavedDate(s: string | undefined) {
  const defaultYr = Math.max(0, Math.min(YEARS.length - 1, 2000 - START_YEAR));
  if (!s) return { monthIdx: 0, dayIdx: 0, yearIdx: defaultYr };
  const p = s.split('-');
  if (p.length !== 3) return { monthIdx: 0, dayIdx: 0, yearIdx: defaultYr };
  const [y, m, d] = p.map(Number);
  return {
    monthIdx: Math.max(0, Math.min(11, m - 1)),
    dayIdx: Math.max(0, d - 1),
    yearIdx: Math.max(0, Math.min(YEARS.length - 1, y - START_YEAR)),
  };
}

function parseSavedTime(s: string | undefined) {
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

function formatStorageDate(mi: number, di: number, yi: number): string {
  return `${START_YEAR + yi}-${String(mi + 1).padStart(2, '0')}-${String(di + 1).padStart(2, '0')}`;
}

function formatStorageTime(hi: number, mi: number, pi: number): string {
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
    ? CITIES.filter(c => c.toLowerCase().includes(query.toLowerCase()))
    : CITIES;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={pickerStyles.overlay} onPress={onClose}>
        <Pressable style={[pickerStyles.sheet, { paddingBottom: insets.bottom + 16 }]} onPress={() => {}}>
          {Platform.OS === 'ios' && (
            <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          )}
          <View style={pickerStyles.content}>
            <View style={pickerStyles.handle} />
            <View style={pickerStyles.cityHeader}>
              <Text style={pickerStyles.cityTitle}>Select City</Text>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <View style={pickerStyles.searchBox}>
              <Ionicons name="search-outline" size={16} color={COLORS.textDim} />
              <TextInput
                style={pickerStyles.searchInput}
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
              style={pickerStyles.cityList}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  style={pickerStyles.cityRow}
                  onPress={() => { onSelect(item); Haptics.selectionAsync(); onClose(); }}
                >
                  <Ionicons
                    name={item === current ? 'location' : 'location-outline'}
                    size={16}
                    color={item === current ? COLORS.accent : COLORS.textDim}
                  />
                  <Text style={[pickerStyles.cityName, item === current && pickerStyles.cityNameActive]}>
                    {item}
                  </Text>
                  {item === current && <Ionicons name="checkmark" size={16} color={COLORS.accent} />}
                </Pressable>
              )}
              ItemSeparatorComponent={() => <View style={pickerStyles.sep} />}
              ListEmptyComponent={
                <View style={pickerStyles.empty}>
                  <Text style={pickerStyles.emptyText}>No cities found</Text>
                </View>
              }
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function BirthInfoScreen() {
  const { user, setUser, setHasOnboarded } = useApp();
  const insets = useSafeAreaInsets();

  const initDate = parseSavedDate(user?.birthProfile?.date);
  const initTime = parseSavedTime(user?.birthProfile?.time);

  const [name, setName] = useState(user?.name || '');
  const [monthIdx, setMonthIdx] = useState(initDate.monthIdx);
  const [dayIdx, setDayIdx] = useState(initDate.dayIdx);
  const [yearIdx, setYearIdx] = useState(initDate.yearIdx);
  const [hourIdx, setHourIdx] = useState(initTime.hourIdx);
  const [minuteIdx, setMinuteIdx] = useState(initTime.minuteIdx);
  const [periodIdx, setPeriodIdx] = useState(initTime.periodIdx);
  const [city, setCity] = useState(user?.birthProfile?.city || '');
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;

  const days = getDaysInMonth(monthIdx, yearIdx);

  const handleMonthChange = useCallback((idx: number) => {
    setMonthIdx(idx);
    const nd = getDaysInMonth(idx, yearIdx);
    if (dayIdx >= nd.length) setDayIdx(nd.length - 1);
  }, [yearIdx, dayIdx]);

  const handleYearChange = useCallback((idx: number) => {
    setYearIdx(idx);
    const nd = getDaysInMonth(monthIdx, idx);
    if (dayIdx >= nd.length) setDayIdx(nd.length - 1);
  }, [monthIdx, dayIdx]);

  const handleSave = async () => {
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setUser({
      ...(user as any),
      name: name.trim() || 'Seeker',
      birthProfile: {
        date: formatStorageDate(monthIdx, dayIdx, yearIdx),
        time: formatStorageTime(hourIdx, minuteIdx, periodIdx),
        city: city.trim(),
        latitude: user?.birthProfile?.latitude ?? 0,
        longitude: user?.birthProfile?.longitude ?? 0,
        timezone: user?.birthProfile?.timezone ?? null,
      },
    });
    await setHasOnboarded(true);
    setLoading(false);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <CosmicBackground>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 80 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <Ionicons name="chevron-back" size={24} color={COLORS.text} />
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.titleSection}>
          <Text style={styles.title}>Your Cosmic{'\n'}Blueprint</Text>
          <Text style={styles.subtitle}>
            Birth data unlocks personalized planetary alignments for your intentions.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.form}>

          {/* NAME */}
          <CosmicCard style={styles.card} glowColor={COLORS.accent}>
            <View style={styles.fieldLabel}>
              <Ionicons name="person-outline" size={14} color={COLORS.accent} />
              <Text style={styles.fieldLabelText}>Your Name</Text>
            </View>
            <View style={[styles.inputWrap, nameFocused && styles.inputFocused]}>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={t => setName(t.replace(/[^a-zA-Z\s]/g, ''))}
                placeholder="Seeker"
                placeholderTextColor={COLORS.textDim}
                autoCapitalize="words"
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
                returnKeyType="done"
              />
            </View>
          </CosmicCard>

          {/* BIRTH DATE */}
          <CosmicCard style={styles.card} glowColor={COLORS.accent}>
            <View style={styles.fieldLabel}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.accent} />
              <Text style={styles.fieldLabelText}>Birth Date <Text style={styles.required}>*</Text></Text>
            </View>
            <View style={styles.pickerHeaders}>
              <Text style={[styles.colHeader, { flex: 3 }]}>Month</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Day</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Year</Text>
            </View>
            <View style={[styles.wheelRow, { height: PICKER_HEIGHT }]}>
              <WheelPicker flex={3} items={SHORT_MONTHS} selectedIndex={monthIdx} onSelect={handleMonthChange} />
              <View style={styles.wheelDiv} />
              <WheelPicker
                key={`d-${monthIdx}-${yearIdx}`}
                flex={2}
                items={days}
                selectedIndex={Math.min(dayIdx, days.length - 1)}
                onSelect={setDayIdx}
              />
              <View style={styles.wheelDiv} />
              <WheelPicker flex={2} items={YEARS} selectedIndex={yearIdx} onSelect={handleYearChange} />
            </View>
          </CosmicCard>

          {/* BIRTH TIME */}
          <CosmicCard style={styles.card} glowColor={COLORS.accent}>
            <View style={styles.fieldLabel}>
              <Ionicons name="time-outline" size={14} color={COLORS.accent} />
              <Text style={styles.fieldLabelText}>
                Birth Time <Text style={styles.optional}>(optional)</Text>
              </Text>
            </View>
            <View style={styles.pickerHeaders}>
              <Text style={[styles.colHeader, { flex: 2 }]}>Hour</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Min</Text>
              <Text style={[styles.colHeader, { flex: 2 }]}>Period</Text>
            </View>
            <View style={[styles.wheelRow, { height: PICKER_HEIGHT }]}>
              <WheelPicker flex={2} items={HOURS_12} selectedIndex={hourIdx} onSelect={setHourIdx} />
              <View style={styles.wheelDiv} />
              <WheelPicker flex={2} items={MINUTES} selectedIndex={minuteIdx} onSelect={setMinuteIdx} />
              <View style={styles.wheelDiv} />
              <WheelPicker flex={2} items={PERIODS} selectedIndex={periodIdx} onSelect={setPeriodIdx} />
            </View>
          </CosmicCard>

          {/* CITY */}
          <CosmicCard style={styles.card} glowColor={COLORS.accent}>
            <View style={styles.fieldLabel}>
              <Ionicons name="location-outline" size={14} color={COLORS.accent} />
              <Text style={styles.fieldLabelText}>
                Birth Location <Text style={styles.optional}>(optional)</Text>
              </Text>
            </View>
            <Pressable
              style={styles.cityBtn}
              onPress={() => {
                setShowCityPicker(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Ionicons name="globe-outline" size={16} color={COLORS.accent} />
              <Text style={[styles.cityBtnText, !city && styles.cityBtnPlaceholder]}>
                {city || 'Select your city'}
              </Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textDim} />
            </Pressable>
          </CosmicCard>

        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.infoCard}>
          <Ionicons name="lock-closed-outline" size={14} color={COLORS.textDim} />
          <Text style={styles.infoText}>All data is stored locally on your device and never shared.</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.btnWrap}>
          <PrimaryButton onPress={handleSave} label="Enter the Cosmos" loading={loading} />
        </Animated.View>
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
  scroll: { paddingHorizontal: 24 },
  header: { marginBottom: 28 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  titleSection: { marginBottom: 24, gap: 10 },
  title: {
    fontSize: 36, fontFamily: 'Inter_600SemiBold',
    color: COLORS.text, lineHeight: 44, letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14, fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary, lineHeight: 22,
  },
  form: { gap: 12 },
  card: { gap: 10 },
  fieldLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fieldLabelText: {
    fontSize: 11, fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary, letterSpacing: 1, textTransform: 'uppercase',
  },
  required: { color: '#FF5E5E' },
  optional: {
    fontSize: 10, fontFamily: 'Inter_400Regular',
    color: COLORS.textDim, textTransform: 'none', letterSpacing: 0,
  },
  inputWrap: {
    backgroundColor: 'rgba(15,26,61,0.6)',
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  inputFocused: { borderColor: COLORS.accent + '70' },
  input: {
    paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, fontFamily: 'Inter_400Regular', color: COLORS.text,
  },
  pickerHeaders: {
    flexDirection: 'row', paddingHorizontal: 4, paddingBottom: 4,
  },
  colHeader: {
    textAlign: 'center', fontSize: 10, fontFamily: 'Inter_500Medium',
    color: COLORS.textDim, letterSpacing: 0.6, textTransform: 'uppercase',
  },
  wheelRow: { flexDirection: 'row', alignItems: 'center' },
  wheelDiv: {
    width: StyleSheet.hairlineWidth, height: '55%', backgroundColor: COLORS.separator,
  },
  cityBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(15,26,61,0.6)',
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 14, paddingVertical: 13,
  },
  cityBtnText: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', color: COLORS.text },
  cityBtnPlaceholder: { color: COLORS.textDim },
  infoCard: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 16, padding: 12, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  infoText: {
    fontSize: 12, fontFamily: 'Inter_400Regular',
    color: COLORS.textDim, flex: 1, lineHeight: 18,
  },
  btnWrap: { marginTop: 24 },
});

const pickerStyles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: Platform.OS !== 'ios' ? COLORS.backgroundMid : 'transparent',
    borderWidth: 1, borderBottomWidth: 0, borderColor: COLORS.cardBorder,
    maxHeight: '85%',
  },
  content: { flex: 1, padding: 20, gap: 14 },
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
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: COLORS.separator },
  empty: { alignItems: 'center', paddingTop: 32 },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: COLORS.textDim },
});
