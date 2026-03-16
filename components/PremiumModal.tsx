import React from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/colors';

const FEATURES = [
  { icon: 'infinite-outline',   text: 'Unlimited task intentions' },
  { icon: 'flash-outline',      text: 'Daily Cosmic Energy readings' },
  { icon: 'planet-outline',     text: 'Update your Cosmic Blueprint' },
  { icon: 'notifications-outline', text: 'Planetary hora alerts' },
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function PremiumModal({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: bottomPad + 24 }]} onPress={() => {}}>
          {Platform.OS === 'ios' && (
            <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          )}
          <View style={styles.content}>
            <View style={styles.handle} />

            <LinearGradient
              colors={['rgba(123,111,240,0.25)', 'rgba(255,179,71,0.12)', 'transparent']}
              style={styles.gradientBg}
              pointerEvents="none"
            />

            <View style={styles.iconRing}>
              <LinearGradient
                colors={[COLORS.gold, '#E8A020']}
                style={styles.iconGradient}
              >
                <Ionicons name="crown" size={28} color="#1a1200" />
              </LinearGradient>
            </View>

            <Text style={styles.title}>CosmicDo Premium</Text>
            <Text style={styles.subtitle}>
              Unlock the full power of cosmic alignment
            </Text>

            <View style={styles.featureList}>
              {FEATURES.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <View style={styles.featureIcon}>
                    <Ionicons name={f.icon as any} size={16} color={COLORS.gold} />
                  </View>
                  <Text style={styles.featureText}>{f.text}</Text>
                </View>
              ))}
            </View>

            <View style={styles.lockNote}>
              <Ionicons name="lock-closed" size={13} color={COLORS.textDim} />
              <Text style={styles.lockText}>
                Contact your administrator to upgrade your account
              </Text>
            </View>

            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>Maybe Later</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: Platform.OS === 'ios' ? 'transparent' : 'rgba(8,15,35,0.97)',
    borderWidth: 1,
    borderColor: 'rgba(255,179,71,0.18)',
    borderBottomWidth: 0,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
    alignItems: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginBottom: 24,
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: 'rgba(255,179,71,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    backgroundColor: 'rgba(255,179,71,0.08)',
  },
  iconGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: COLORS.gold,
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 20,
  },
  featureList: {
    width: '100%',
    gap: 14,
    marginBottom: 28,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,179,71,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,179,71,0.2)',
  },
  featureText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.text,
    flex: 1,
  },
  lockNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  lockText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    textAlign: 'center',
    flex: 1,
    lineHeight: 16,
  },
  closeBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: COLORS.textSecondary,
  },
});
