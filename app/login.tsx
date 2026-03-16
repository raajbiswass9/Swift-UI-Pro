import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { CosmicBackground } from '@/components/CosmicBackground';
import { useApp } from '@/context/AppContext';
import { apiPost } from '@/lib/api';
import { COLORS } from '@/constants/colors';

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function LoginScreen() {
  const { setPendingEmail } = useApp();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [email, setEmail] = useState('');
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = isValidEmail(email) && !loading;

  const handleLogin = async () => {
    if (!canSubmit) return;
    setError(null);
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await apiPost('/api/v1/auth/login/request', { email: email.trim().toLowerCase() });
      setPendingEmail(email.trim().toLowerCase());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push('/login-otp');
    } catch (err: any) {
      setError(err.message || 'Account not found. Please check your email.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <CosmicBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: topPad + 24, paddingBottom: bottomPad + 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeIn.delay(0).duration(600)} style={styles.orbWrap}>
            <LinearGradient colors={['rgba(96,192,240,0.14)', 'transparent']} style={styles.orbLarge} />
            <LinearGradient colors={['rgba(123,111,240,0.1)', 'transparent']} style={styles.orbSmall} />
          </Animated.View>

          <Animated.View entering={FadeIn.delay(0).duration(400)}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <Ionicons name="chevron-back" size={22} color={COLORS.text} />
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeIn.delay(100).duration(700)} style={styles.logoSection}>
            <LinearGradient
              colors={['rgba(96,192,240,0.25)', 'rgba(123,111,240,0.08)']}
              style={styles.logoRing}
            >
              <View style={styles.logoInner}>
                <Ionicons name="planet-outline" size={38} color="#60C0F0" />
              </View>
            </LinearGradient>
            <Text style={styles.appName}>CosmicDo</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.titleSection}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Enter your email and we'll send you a one-time code to sign in.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(320).springify()} style={styles.inputSection}>
            <Text style={styles.label}>Email Address</Text>
            <View style={[styles.inputWrap, focused && styles.inputFocused, !!error && styles.inputError]}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={error ? '#FF5E5E' : focused ? '#60C0F0' : COLORS.textDim}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={t => { setEmail(t); if (error) setError(null); }}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.textDim}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                returnKeyType="done"
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onSubmitEditing={handleLogin}
                editable={!loading}
              />
              {email.length > 0 && isValidEmail(email) && (
                <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              )}
            </View>
            {error && (
              <Animated.View entering={FadeInDown.duration(250)} style={styles.errorRow}>
                <Ionicons name="alert-circle-outline" size={14} color="#FF5E5E" />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            )}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(420).springify()} style={styles.btnSection}>
            <Pressable
              style={[styles.btn, !canSubmit && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={!canSubmit}
            >
              <LinearGradient
                colors={canSubmit ? ['#3BA8D8', '#2979a8'] : ['rgba(59,168,216,0.3)', 'rgba(41,121,168,0.3)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btnGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Text style={styles.btnText}>Send Login Code</Text>
                    <Ionicons name="arrow-forward" size={18} color={canSubmit ? '#fff' : COLORS.textDim} />
                  </>
                )}
              </LinearGradient>
            </Pressable>

            <View style={styles.infoRow}>
              <Ionicons name="shield-checkmark-outline" size={13} color={COLORS.textDim} />
              <Text style={styles.infoText}>We'll send a 5-digit code to verify your identity</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(520).springify()} style={styles.switchRow}>
            <Text style={styles.switchLabel}>Don't have an account? </Text>
            <Pressable onPress={() => router.back()} hitSlop={8}>
              <Text style={styles.switchLink}>Create one</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 28, gap: 0 },
  orbWrap: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 350,
    overflow: 'hidden', pointerEvents: 'none',
  } as object,
  orbLarge: {
    position: 'absolute', width: 320, height: 320,
    borderRadius: 160, top: -80, right: -80,
  },
  orbSmall: {
    position: 'absolute', width: 200, height: 200,
    borderRadius: 100, top: 40, left: -60,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 32,
  },
  logoSection: { alignItems: 'center', marginBottom: 40, gap: 16 },
  logoRing: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(96,192,240,0.4)',
  },
  logoInner: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: 'rgba(96,192,240,0.12)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(96,192,240,0.3)',
  },
  appName: {
    fontSize: 22, fontFamily: 'Inter_600SemiBold',
    color: COLORS.text, letterSpacing: 0.3,
  },
  titleSection: { marginBottom: 36, gap: 10 },
  title: {
    fontSize: 36, fontFamily: 'Inter_600SemiBold',
    color: COLORS.text, letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15, fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary, lineHeight: 24,
  },
  inputSection: { marginBottom: 28, gap: 8 },
  label: {
    fontSize: 12, fontFamily: 'Inter_600SemiBold',
    color: COLORS.textSecondary, letterSpacing: 0.8, textTransform: 'uppercase',
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16, borderWidth: 1, borderColor: COLORS.cardBorder,
    paddingHorizontal: 16, paddingVertical: 14, gap: 10,
  },
  inputFocused: { borderColor: '#60C0F080' },
  inputError: { borderColor: '#FF5E5E60' },
  inputIcon: {},
  input: {
    flex: 1, fontSize: 16, fontFamily: 'Inter_400Regular',
    color: COLORS.text, padding: 0,
  },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  errorText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#FF5E5E' },
  btnSection: { gap: 16, marginBottom: 32 },
  btn: { borderRadius: 16, overflow: 'hidden' },
  btnDisabled: { opacity: 0.6 },
  btnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, paddingHorizontal: 28, gap: 8,
  },
  btnText: { fontSize: 17, fontFamily: 'Inter_600SemiBold', color: '#fff', letterSpacing: 0.2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  infoText: { fontSize: 12, fontFamily: 'Inter_400Regular', color: COLORS.textDim },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  switchLabel: { fontSize: 14, fontFamily: 'Inter_400Regular', color: COLORS.textSecondary },
  switchLink: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: COLORS.accentLight },
});
