import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  FlatList,
  Platform,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import DatePicker from 'react-native-date-picker';
import { CosmicBackground } from '@/components/CosmicBackground';
import { PrimaryButton } from '@/components/PrimaryButton';
import { CosmicCard } from '@/components/CosmicCard';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

const CITIES = [
  'Abu Dhabi', 'Accra', 'Addis Ababa', 'Amsterdam', 'Ankara', 'Athens',
  'Atlanta', 'Auckland', 'Baghdad', 'Bangkok', 'Barcelona', 'Beijing',
  'Beirut', 'Belgrade', 'Berlin', 'Bogotá', 'Brussels', 'Budapest',
  'Buenos Aires', 'Cairo', 'Cape Town', 'Casablanca', 'Chicago', 'Copenhagen',
  'Dallas', 'Dhaka', 'Dubai', 'Dublin', 'Frankfurt', 'Geneva',
  'Guangzhou', 'Helsinki', 'Ho Chi Minh City', 'Hong Kong', 'Houston',
  'Hyderabad', 'Istanbul', 'Jakarta', 'Johannesburg', 'Karachi',
  'Kathmandu', 'Kolkata', 'Kuala Lumpur', 'Lagos', 'Lima',
  'Lisbon', 'London', 'Los Angeles', 'Madrid', 'Manila',
  'Melbourne', 'Mexico City', 'Miami', 'Milan', 'Montréal',
  'Moscow', 'Mumbai', 'Nairobi', 'New Delhi', 'New York',
  'Oslo', 'Ottawa', 'Paris', 'Prague', 'Riyadh',
  'Rome', 'San Francisco', 'Santiago', 'São Paulo', 'Seoul',
  'Shanghai', 'Singapore', 'Stockholm', 'Sydney', 'Taipei',
  'Tehran', 'Tel Aviv', 'Tokyo', 'Toronto', 'Vancouver',
  'Vienna', 'Warsaw', 'Washington DC', 'Zurich',
];

function parseSavedDate(dateStr: string | undefined): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

function parseSavedTime(timeStr: string | undefined): Date | null {
  if (!timeStr) return null;
  const [hh, mm] = timeStr.split(':').map(Number);
  if (isNaN(hh) || isNaN(mm)) return null;
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  return d;
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatDisplayTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function formatStorageDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatStorageTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function CityPickerModal({
  visible,
  query,
  onQueryChange,
  onSelect,
  onClose,
}: {
  visible: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  onSelect: (city: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const filtered = query.length === 0
    ? CITIES
    : CITIES.filter(c => c.toLowerCase().includes(query.toLowerCase()));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={pickerStyles.overlay} onPress={onClose} />
      <View style={[pickerStyles.sheet, { paddingBottom: insets.bottom + 8 }]}>
        <View style={pickerStyles.handle} />
        <Text style={pickerStyles.title}>Select City</Text>

        <View style={pickerStyles.searchWrap}>
          <Ionicons name="search-outline" size={16} color={COLORS.textDim} style={pickerStyles.searchIcon} />
          <TextInput
            style={pickerStyles.searchInput}
            value={query}
            onChangeText={onQueryChange}
            placeholder="Search cities..."
            placeholderTextColor={COLORS.textDim}
            autoFocus
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => onQueryChange('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={COLORS.textDim} />
            </Pressable>
          )}
        </View>

        <FlatList
          data={filtered}
          keyExtractor={item => item}
          style={pickerStyles.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              style={pickerStyles.cityRow}
              onPress={() => {
                Haptics.selectionAsync();
                onSelect(item);
              }}
            >
              <Ionicons name="location-outline" size={14} color={COLORS.accent} />
              <Text style={pickerStyles.cityText}>{item}</Text>
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={pickerStyles.emptyWrap}>
              <Text style={pickerStyles.emptyText}>No cities found for "{query}"</Text>
            </View>
          }
        />
      </View>
    </Modal>
  );
}

export default function BirthInfoScreen() {
  const { user, setUser, setHasOnboarded } = useApp();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(user?.name || '');
  const [dateObj, setDateObj] = useState<Date | null>(parseSavedDate(user?.birthProfile?.date));
  const [timeObj, setTimeObj] = useState<Date | null>(parseSavedTime(user?.birthProfile?.time));
  const [city, setCity] = useState(user?.birthProfile?.city || '');
  const [cityQuery, setCityQuery] = useState('');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const [nameFocused, setNameFocused] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const isValid = dateObj !== null;

  const handleSave = async () => {
    if (!isValid || !dateObj) return;
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setUser({
      ...(user as any),
      name: name.trim() || 'Seeker',
      birthProfile: {
        date: formatStorageDate(dateObj),
        time: timeObj ? formatStorageTime(timeObj) : '',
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
      <KeyboardAwareScrollView
        bottomOffset={24}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPadding + 16, paddingBottom: insets.bottom + 60 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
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

        <Animated.View entering={FadeInDown.delay(160).springify()}>
          <CosmicCard style={styles.card} glowColor={COLORS.accent}>

            {/* NAME */}
            <View style={styles.fieldWrap}>
              <View style={styles.fieldLabel}>
                <Ionicons name="person-outline" size={14} color={COLORS.accent} />
                <Text style={styles.fieldLabelText}>Your Name</Text>
              </View>
              <View style={[styles.inputWrap, nameFocused && styles.inputWrapFocused]}>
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
            </View>

            <View style={styles.divider} />

            {/* BIRTH DATE — native picker */}
            <View style={styles.fieldWrap}>
              <View style={styles.fieldLabel}>
                <Ionicons name="calendar-outline" size={14} color={COLORS.accent} />
                <Text style={styles.fieldLabelText}>Birth Date</Text>
                <Text style={styles.required}>*</Text>
              </View>
              <Pressable
                style={[styles.inputWrap, styles.pickerRow, !dateObj && styles.inputWrapEmpty]}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={[styles.pickerValueText, !dateObj && styles.pickerPlaceholderText]}>
                  {dateObj ? formatDisplayDate(dateObj) : 'Select birth date'}
                </Text>
                <Ionicons name="calendar" size={16} color={dateObj ? COLORS.accent : COLORS.textDim} style={styles.pickerIcon} />
              </Pressable>
              {!dateObj && (
                <Text style={styles.hint}>Required for planetary calculations</Text>
              )}
            </View>

            <View style={styles.divider} />

            {/* BIRTH TIME — native picker */}
            <View style={styles.fieldWrap}>
              <View style={styles.fieldLabel}>
                <Ionicons name="time-outline" size={14} color={COLORS.accent} />
                <Text style={styles.fieldLabelText}>Birth Time</Text>
                <Text style={styles.optional}>(optional)</Text>
              </View>
              <Pressable
                style={[styles.inputWrap, styles.pickerRow]}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={[styles.pickerValueText, !timeObj && styles.pickerPlaceholderText]}>
                  {timeObj ? formatDisplayTime(timeObj) : 'Select birth time'}
                </Text>
                <Ionicons name="time" size={16} color={timeObj ? COLORS.accent : COLORS.textDim} style={styles.pickerIcon} />
              </Pressable>
              {timeObj ? (
                <Pressable onPress={() => setTimeObj(null)} hitSlop={8}>
                  <Text style={styles.clearText}>Clear time</Text>
                </Pressable>
              ) : (
                <Text style={styles.hint}>Optional — adds natal chart accuracy</Text>
              )}
            </View>

            <View style={styles.divider} />

            {/* BIRTH LOCATION — city picker */}
            <View style={styles.fieldWrap}>
              <View style={styles.fieldLabel}>
                <Ionicons name="location-outline" size={14} color={COLORS.accent} />
                <Text style={styles.fieldLabelText}>Birth Location</Text>
                <Text style={styles.optional}>(optional)</Text>
              </View>
              <Pressable
                style={[styles.inputWrap, styles.pickerRow]}
                onPress={() => {
                  setCityQuery(city);
                  setShowCityPicker(true);
                }}
              >
                <Text style={[styles.pickerValueText, !city && styles.pickerPlaceholderText]}>
                  {city || 'Select city'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={COLORS.textDim} style={styles.pickerIcon} />
              </Pressable>
              {city ? (
                <Pressable onPress={() => setCity('')} hitSlop={8}>
                  <Text style={styles.clearText}>Clear city</Text>
                </Pressable>
              ) : null}
            </View>

          </CosmicCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.infoCard}>
          <Ionicons name="lock-closed-outline" size={14} color={COLORS.textDim} />
          <Text style={styles.infoText}>All data is stored locally on your device and never shared.</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.buttonSection}>
          <PrimaryButton
            onPress={handleSave}
            label="Enter the Cosmos"
            loading={loading}
            disabled={!isValid}
          />
        </Animated.View>
      </KeyboardAwareScrollView>

      {/* Native Date Picker */}
      {Platform.OS !== 'web' && (
        <DatePicker
          modal
          open={showDatePicker}
          date={dateObj ?? new Date(2000, 0, 1)}
          mode="date"
          maximumDate={new Date()}
          title="Select Birth Date"
          confirmText="Confirm"
          cancelText="Cancel"
          theme="dark"
          onConfirm={(date) => {
            setShowDatePicker(false);
            setDateObj(date);
            Haptics.selectionAsync();
          }}
          onCancel={() => setShowDatePicker(false)}
        />
      )}

      {/* Native Time Picker */}
      {Platform.OS !== 'web' && (
        <DatePicker
          modal
          open={showTimePicker}
          date={timeObj ?? new Date()}
          mode="time"
          title="Select Birth Time"
          confirmText="Confirm"
          cancelText="Cancel"
          theme="dark"
          onConfirm={(date) => {
            setShowTimePicker(false);
            setTimeObj(date);
            Haptics.selectionAsync();
          }}
          onCancel={() => setShowTimePicker(false)}
        />
      )}

      <CityPickerModal
        visible={showCityPicker}
        query={cityQuery}
        onQueryChange={setCityQuery}
        onSelect={(selected) => {
          setCity(selected);
          setShowCityPicker(false);
        }}
        onClose={() => setShowCityPicker(false)}
      />
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 28,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  titleSection: {
    marginBottom: 28,
    gap: 10,
  },
  title: {
    fontSize: 36,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  card: {
    gap: 4,
  },
  fieldWrap: {
    gap: 7,
    paddingVertical: 4,
  },
  fieldLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fieldLabelText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  required: {
    fontSize: 12,
    color: '#FF5E5E',
    fontFamily: 'Inter_600SemiBold',
  },
  optional: {
    fontSize: 10,
    color: COLORS.textDim,
    fontFamily: 'Inter_400Regular',
    textTransform: 'none',
    letterSpacing: 0,
  },
  inputWrap: {
    backgroundColor: 'rgba(15,26,61,0.6)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputWrapEmpty: {
    borderColor: COLORS.border,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  pickerValueText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
    flex: 1,
  },
  pickerPlaceholderText: {
    color: COLORS.textDim,
  },
  pickerIcon: {
    marginLeft: 8,
  },
  clearText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: COLORS.accent,
    marginTop: -2,
  },
  hint: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    marginTop: -2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.separator,
    marginVertical: 6,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  infoText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    flex: 1,
    lineHeight: 18,
  },
  buttonSection: {
    marginTop: 24,
  },
});

const pickerStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: '#0d1530',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '75%',
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textDim,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
    marginBottom: 14,
    textAlign: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  list: {
    flexGrow: 0,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.separator,
  },
  cityText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  emptyWrap: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    fontStyle: 'italic',
  },
});
