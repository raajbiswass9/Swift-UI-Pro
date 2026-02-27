import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CosmicBackground } from '@/components/CosmicBackground';
import { PrimaryButton } from '@/components/PrimaryButton';
import { CosmicCard } from '@/components/CosmicCard';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';

interface FieldProps {
  label: string;
  icon: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'numeric';
  hint?: string;
}

function CosmicField({ label, icon, value, onChange, placeholder, keyboardType = 'default', hint }: FieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.fieldWrap}>
      <View style={styles.fieldLabel}>
        <Ionicons name={icon as any} size={14} color={COLORS.accent} />
        <Text style={styles.fieldLabelText}>{label}</Text>
      </View>
      <View style={[styles.inputWrap, focused && styles.inputWrapFocused]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textDim}
          keyboardType={keyboardType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          returnKeyType="next"
        />
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export default function BirthInfoScreen() {
  const { setUser, setHasOnboarded } = useApp();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom;

  const isValid = birthDate.length >= 8;

  const handleSave = async () => {
    if (!isValid) return;
    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    await setUser({
      name: name.trim() || 'Seeker',
      birthDate: birthDate.trim(),
      birthTime: birthTime.trim(),
      location: location.trim(),
    });
    await setHasOnboarded(true);

    setLoading(false);
    router.replace('/(tabs)');
  };

  return (
    <CosmicBackground>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 40 }
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={12}
          >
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
            <CosmicField
              label="Your Name"
              icon="person-outline"
              value={name}
              onChange={setName}
              placeholder="Seeker"
            />

            <View style={styles.divider} />

            <CosmicField
              label="Birth Date"
              icon="calendar-outline"
              value={birthDate}
              onChange={setBirthDate}
              placeholder="YYYY-MM-DD"
              hint="Required for planetary calculations"
            />

            <View style={styles.divider} />

            <CosmicField
              label="Birth Time"
              icon="time-outline"
              value={birthTime}
              onChange={setBirthTime}
              placeholder="HH:MM (e.g. 14:30)"
              hint="Optional — adds natal chart accuracy"
            />

            <View style={styles.divider} />

            <CosmicField
              label="Birth Location"
              icon="location-outline"
              value={location}
              onChange={setLocation}
              placeholder="City, Country"
            />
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
      </ScrollView>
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
  inputWrap: {
    backgroundColor: 'rgba(15,26,61,0.6)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputWrapFocused: {
    borderColor: COLORS.accent + '70',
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
