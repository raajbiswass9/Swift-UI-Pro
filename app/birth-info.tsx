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

function formatDateInput(prev: string, next: string): string {
  const prevDigits = prev.replace(/\D/g, '');
  const nextDigits = next.replace(/\D/g, '');
  const deleting = nextDigits.length < prevDigits.length;

  const digits = nextDigits.slice(0, 8);
  if (deleting) {
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return digits.slice(0, 4) + '-' + digits.slice(4);
    return digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6);
  }
  let out = digits;
  if (digits.length > 4) out = digits.slice(0, 4) + '-' + digits.slice(4);
  if (digits.length > 6) out = digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6);
  return out;
}

function formatTimeInput(prev: string, next: string): string {
  const prevDigits = prev.replace(/\D/g, '');
  const nextDigits = next.replace(/\D/g, '');
  const deleting = nextDigits.length < prevDigits.length;

  const digits = nextDigits.slice(0, 4);
  if (deleting) {
    if (digits.length <= 2) return digits;
    return digits.slice(0, 2) + ':' + digits.slice(2);
  }
  if (digits.length <= 2) return digits;
  return digits.slice(0, 2) + ':' + digits.slice(2);
}

function isValidDate(val: string): boolean {
  if (val.length < 10) return false;
  const match = val.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const [, y, m, d] = match;
  const date = new Date(`${y}-${m}-${d}`);
  return !isNaN(date.getTime()) && date.getMonth() + 1 === parseInt(m);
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
  const [birthDate, setBirthDate] = useState(user?.birthProfile?.date || '');
  const [birthTime, setBirthTime] = useState(user?.birthProfile?.time || '');
  const [city, setCity] = useState(user?.birthProfile?.city || '');
  const [cityQuery, setCityQuery] = useState('');
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const [nameFocused, setNameFocused] = useState(false);
  const [dateFocused, setDateFocused] = useState(false);
  const [timeFocused, setTimeFocused] = useState(false);

  const [dateError, setDateError] = useState('');
  const [timeError, setTimeError] = useState('');

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;

  const isValid = isValidDate(birthDate);

  const handleNameChange = (text: string) => {
    setName(text.replace(/[^a-zA-Z\s]/g, ''));
  };

  const handleDateChange = (text: string) => {
    const formatted = formatDateInput(birthDate, text);
    setBirthDate(formatted);
    if (formatted.length === 10) {
      setDateError(isValidDate(formatted) ? '' : 'Invalid date — use YYYY-MM-DD');
    } else {
      setDateError('');
    }
  };

  const handleTimeChange = (text: string) => {
    const formatted = formatTimeInput(birthTime, text);
    setBirthTime(formatted);
    if (formatted.length === 5) {
      const [hh, mm] = formatted.split(':').map(Number);
      setTimeError(hh < 24 && mm < 60 ? '' : 'Invalid time — use HH:MM');
    } else {
      setTimeError('');
    }
  };

  const handleSave = async () => {
    if (!isValid) return;
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setUser({
      ...(user as any),
      name: name.trim() || 'Seeker',
      birthProfile: {
        date: birthDate.trim(),
        time: birthTime.trim(),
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
                  onChangeText={handleNameChange}
                  placeholder="Seeker"
                  placeholderTextColor={COLORS.textDim}
                  autoCapitalize="words"
                  onFocus={() => setNameFocused(true)}
                  onBlur={() => setNameFocused(false)}
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.divider} />

            {/* BIRTH DATE */}
            <View style={styles.fieldWrap}>
              <View style={styles.fieldLabel}>
                <Ionicons name="calendar-outline" size={14} color={COLORS.accent} />
                <Text style={styles.fieldLabelText}>Birth Date</Text>
                <Text style={styles.required}>*</Text>
              </View>
              <View style={[styles.inputWrap, dateFocused && styles.inputWrapFocused, dateError ? styles.inputWrapError : null]}>
                <TextInput
                  style={styles.input}
                  value={birthDate}
                  onChangeText={handleDateChange}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.textDim}
                  keyboardType="numeric"
                  onFocus={() => setDateFocused(true)}
                  onBlur={() => setDateFocused(false)}
                  returnKeyType="next"
                  maxLength={10}
                />
              </View>
              {dateError
                ? <Text style={styles.errorHint}>{dateError}</Text>
                : <Text style={styles.hint}>Required for planetary calculations</Text>
              }
            </View>

            <View style={styles.divider} />

            {/* BIRTH TIME */}
            <View style={styles.fieldWrap}>
              <View style={styles.fieldLabel}>
                <Ionicons name="time-outline" size={14} color={COLORS.accent} />
                <Text style={styles.fieldLabelText}>Birth Time</Text>
                <Text style={styles.optional}>(optional)</Text>
              </View>
              <View style={[styles.inputWrap, timeFocused && styles.inputWrapFocused, timeError ? styles.inputWrapError : null]}>
                <TextInput
                  style={styles.input}
                  value={birthTime}
                  onChangeText={handleTimeChange}
                  placeholder="HH:MM  (e.g. 14:30)"
                  placeholderTextColor={COLORS.textDim}
                  keyboardType="numeric"
                  onFocus={() => setTimeFocused(true)}
                  onBlur={() => setTimeFocused(false)}
                  returnKeyType="next"
                  maxLength={5}
                />
              </View>
              {timeError
                ? <Text style={styles.errorHint}>{timeError}</Text>
                : <Text style={styles.hint}>Optional — adds natal chart accuracy</Text>
              }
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
                <Text style={[styles.input, city ? styles.pickerValue : styles.pickerPlaceholder]}>
                  {city || 'Select city'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={COLORS.textDim} style={styles.pickerChevron} />
              </Pressable>
              {city ? (
                <Pressable
                  style={styles.clearCity}
                  onPress={() => setCity('')}
                  hitSlop={8}
                >
                  <Text style={styles.clearCityText}>Clear</Text>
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
  inputWrapFocused: {
    borderColor: COLORS.accent + '70',
  },
  inputWrapError: {
    borderColor: '#FF5E5E60',
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.text,
  },
  hint: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    marginTop: -2,
  },
  errorHint: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#FF5E5E',
    marginTop: -2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.separator,
    marginVertical: 6,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerValue: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  pickerPlaceholder: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 14,
    color: COLORS.textDim,
  },
  pickerChevron: {
    marginRight: 14,
  },
  clearCity: {
    alignSelf: 'flex-start',
    marginTop: -4,
  },
  clearCityText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: COLORS.accent,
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
