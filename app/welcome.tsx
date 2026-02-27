import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { CosmicBackground } from '@/components/CosmicBackground';
import { PrimaryButton } from '@/components/PrimaryButton';
import { COLORS } from '@/constants/colors';

function PulsingOrb({ color, size, delay = 0, style }: {
  color: string;
  size: number;
  delay?: number;
  style?: object;
}) {
  const opacity = useSharedValue(0.3);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.7, { duration: 2500 + delay, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    scale.value = withRepeat(
      withTiming(1.08, { duration: 3000 + delay, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        animStyle,
        style,
      ]}
    />
  );
}

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <CosmicBackground>
      <View style={[styles.container, { paddingTop: topPadding + 20, paddingBottom: bottomPadding + 24 }]}>
        <View style={styles.orbContainer}>
          <PulsingOrb color="rgba(123,111,240,0.15)" size={280} delay={0} style={{ top: -60, right: -80 }} />
          <PulsingOrb color="rgba(240,192,96,0.08)" size={200} delay={500} style={{ top: 20, left: -60 }} />
          <PulsingOrb color="rgba(123,111,240,0.1)" size={160} delay={1000} style={{ top: 60, right: 0 }} />
        </View>

        <Animated.View entering={FadeIn.delay(200).duration(800)} style={styles.logoSection}>
          <LinearGradient
            colors={['rgba(155,143,245,0.3)', 'rgba(123,111,240,0.1)']}
            style={styles.logoRing}
          >
            <View style={styles.logoInner}>
              <Text style={styles.logoSymbol}>✦</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={styles.textSection}>
          <Animated.Text entering={FadeInDown.delay(400).springify()} style={styles.appName}>
            CosmicDo
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(500).springify()} style={styles.tagline}>
            Align your tasks{'\n'}with the cosmos
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(600).springify()} style={styles.description}>
            Discover the optimal planetary hours for every intention you set. Let the universe guide your productivity.
          </Animated.Text>
        </View>

        <Animated.View entering={FadeInDown.delay(700).springify()} style={styles.footer}>
          <View style={styles.dots}>
            {['Sun', 'Moon', 'Venus', 'Mercury'].map((p) => (
              <View
                key={p}
                style={[
                  styles.dot,
                  { backgroundColor: COLORS.planets[p as keyof typeof COLORS.planets]?.color || COLORS.accent }
                ]}
              />
            ))}
          </View>

          <PrimaryButton
            onPress={() => router.push('/birth-info')}
            label="Begin Your Journey"
            style={styles.button}
          />

          <Text style={styles.disclaimer}>
            Your birth data never leaves your device
          </Text>
        </Animated.View>
      </View>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 28,
  },
  orbContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    overflow: 'hidden',
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 48,
  },
  logoRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(123,111,240,0.4)',
  },
  logoInner: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: 'rgba(123,111,240,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(123,111,240,0.3)',
  },
  logoSymbol: {
    fontSize: 40,
    color: COLORS.accentLight,
  },
  textSection: {
    flex: 1,
    gap: 14,
  },
  appName: {
    fontSize: 42,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 28,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.accentLight,
    lineHeight: 36,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginTop: 4,
  },
  footer: {
    gap: 20,
    paddingBottom: 8,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    opacity: 0.7,
  },
  button: {},
  disclaimer: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
    textAlign: 'center',
  },
});
