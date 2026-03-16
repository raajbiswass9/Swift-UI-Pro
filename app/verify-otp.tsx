import React, { useState, useRef } from 'react';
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

const OTP_LENGTH = 5;

export default function VerifyOtpScreen() {
  const { pendingEmail, completeRegistration, hasOnboarded } = useApp();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const digits = otp.padEnd(OTP_LENGTH, ' ').split('');
  const canSubmit = otp.length === OTP_LENGTH && !loading;

  const handleVerify = async () => {
    if (!canSubmit || !pendingEmail) return;
    setError(null);
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const response = await apiPost<{ success: boolean; data: string }>(
        '/api/v1/auth/register/verify',
        { email: pendingEmail, type: 'register', code: otp.trim() }
      );
      const token = response.data;
      await completeRegistration(pendingEmail, token);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (hasOnboarded) {
        router.replace('/init');
      } else {
        router.replace('/birth-info');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid code. Please try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resending || !pendingEmail) return;
    setResending(true);
    setError(null);
    try {
      await apiPost('/api/v1/auth/register/request', { email: pendingEmail });
      setResent(true);
      setOtp('');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => setResent(false), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to resend code. Please try again.');
    } finally {
      setResending(false);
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
            <LinearGradient
              colors={['rgba(123,111,240,0.18)', 'transparent']}
              style={styles.orbLarge}
            />
          </Animated.View>

          {/* Back */}
          <Animated.View entering={FadeIn.delay(0).duration(400)}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <Ionicons name="chevron-back" size={22} color={COLORS.text} />
            </Pressable>
          </Animated.View>

          {/* Icon */}
          <Animated.View entering={FadeIn.delay(120).duration(700)} style={styles.iconSection}>
            <LinearGradient
              colors={['rgba(155,143,245,0.3)', 'rgba(123,111,240,0.08)']}
              style={styles.iconRing}
            >
              <View style={styles.iconInner}>
                <Ionicons name="mail-unread-outline" size={36} color={COLORS.accentLight} />
              </View>
            </LinearGradient>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.titleSection}>
            <Text style={styles.title}>Check your inbox</Text>
            <Text style={styles.subtitle}>
              We sent a 5-digit code to{'\n'}
              <Text style={styles.emailHighlight}>{pendingEmail || 'your email'}</Text>
            </Text>
          </Animated.View>

          {/* OTP Input */}
          <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.otpSection}>
            <Pressable style={styles.digitRow} onPress={() => inputRef.current?.focus()}>
              {digits.map((d, i) => (
                <View
                  key={i}
                  style={[
                    styles.digitBox,
                    i < otp.length && styles.digitFilled,
                    i === otp.length && styles.digitActive,
                  ]}
                >
                  <Text style={styles.digitText}>{d.trim()}</Text>
                </View>
              ))}
            </Pressable>

            <TextInput
              ref={inputRef}
              value={otp}
              onChangeText={t => {
                const digits = t.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH);
                setOtp(digits);
                if (error) setError(null);
              }}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              style={styles.hiddenInput}
              autoFocus
              caretHidden
            />

            {error && (
              <Animated.View entering={FadeInDown.duration(250)} style={styles.errorRow}>
                <Ionicons name="alert-circle-outline" size={14} color="#FF5E5E" />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            )}

            {resent && (
              <Animated.View entering={FadeInDown.duration(250)} style={styles.resentRow}>
                <Ionicons name="checkmark-circle-outline" size={14} color={COLORS.success} />
                <Text style={styles.resentText}>New code sent to your email</Text>
              </Animated.View>
            )}
          </Animated.View>

          {/* Verify Button */}
          <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.btnSection}>
            <Pressable
              style={[styles.btn, !canSubmit && styles.btnDisabled]}
              onPress={handleVerify}
              disabled={!canSubmit}
            >
              <LinearGradient
                colors={
                  canSubmit
                    ? [COLORS.accent, '#5a52c8']
                    : ['rgba(123,111,240,0.3)', 'rgba(100,90,200,0.3)']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btnGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Text style={styles.btnText}>Verify & Continue</Text>
                    <Ionicons name="arrow-forward" size={18} color={canSubmit ? '#fff' : COLORS.textDim} />
                  </>
                )}
              </LinearGradient>
            </Pressable>

            <View style={styles.resendRow}>
              <Text style={styles.resendLabel}>Didn't receive it? </Text>
              <Pressable onPress={handleResend} disabled={resending} hitSlop={8}>
                {resending ? (
                  <ActivityIndicator size="small" color={COLORS.accentLight} />
                ) : (
                  <Text style={styles.resendLink}>Resend code</Text>
                )}
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 28, gap: 0 },
  orbWrap: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 300,
    overflow: 'hidden', pointerEvents: 'none',
  } as object,
  orbLarge: {
    position: 'absolute', width: 320, height: 320,
    borderRadius: 160, top: -80, right: -80,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 32,
  },
  iconSection: { alignItems: 'center', marginBottom: 32 },
  iconRing: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(123,111,240,0.4)',
  },
  iconInner: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: 'rgba(123,111,240,0.15)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(123,111,240,0.3)',
  },
  titleSection: { marginBottom: 40, gap: 10 },
  title: {
    fontSize: 34, fontFamily: 'Inter_600SemiBold',
    color: COLORS.text, letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15, fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary, lineHeight: 24,
  },
  emailHighlight: { fontFamily: 'Inter_600SemiBold', color: COLORS.accentLight },
  otpSection: { marginBottom: 32, gap: 16, alignItems: 'center' },
  digitRow: {
    flexDirection: 'row', gap: 10, justifyContent: 'center',
  },
  digitBox: {
    width: 46, height: 56, borderRadius: 14,
    borderWidth: 1.5, borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.card,
    alignItems: 'center', justifyContent: 'center',
  },
  digitFilled: { borderColor: COLORS.accent + '60', backgroundColor: COLORS.accent + '15' },
  digitActive: { borderColor: COLORS.accentLight },
  digitText: {
    fontSize: 22, fontFamily: 'Inter_600SemiBold', color: COLORS.text,
  },
  hiddenInput: {
    position: 'absolute', width: 1, height: 1, opacity: 0,
  },
  errorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  errorText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#FF5E5E' },
  resentRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  resentText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: COLORS.success },
  btnSection: { gap: 20 },
  btn: { borderRadius: 16, overflow: 'hidden' },
  btnDisabled: { opacity: 0.6 },
  btnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, paddingHorizontal: 28, gap: 8,
  },
  btnText: {
    fontSize: 17, fontFamily: 'Inter_600SemiBold', color: '#fff', letterSpacing: 0.2,
  },
  resendRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  resendLabel: { fontSize: 14, fontFamily: 'Inter_400Regular', color: COLORS.textSecondary },
  resendLink: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: COLORS.accentLight },
});
