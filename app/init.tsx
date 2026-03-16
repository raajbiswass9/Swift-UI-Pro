import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  withRepeat,
  withTiming,
  useAnimatedStyle,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '@/context/AppContext';
import { apiGet, saveTasksApiData, saveHoraApiData } from '@/lib/api';
import { setHoraCache } from '@/services/mockApi';
import { setNotifHoraCache } from '@/services/notificationService';

const ORBIT_R1 = 52;
const ORBIT_R2 = 85;
const ORBIT_R3 = 118;
const SUN_SIZE = 30;
const PLANET_SIZES = { p1: 9, p2: 11, p3: 10 };
const SIZE = (ORBIT_R3 + 18) * 2;

function PulsingDot({ delay }: { delay: number }) {
  const opacity = useSharedValue(0.3);
  useEffect(() => {
    const t = setTimeout(() => {
      opacity.value = withRepeat(
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        -1, true
      );
    }, delay);
    return () => clearTimeout(t);
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.dot, style]} />;
}

export default function InitScreen() {
  const { apiProfile, refreshTasksFromApi } = useApp();
  const insets = useSafeAreaInsets();
  const hasNavigated = useRef(false);

  const rot1 = useSharedValue(0);
  const rot2 = useSharedValue(0);
  const rot3 = useSharedValue(0);
  const sunPulse = useSharedValue(1);
  const fadeIn = useSharedValue(0);

  useEffect(() => {
    rot1.value = withRepeat(withTiming(360, { duration: 3200, easing: Easing.linear }), -1, false);
    rot2.value = withRepeat(withTiming(360, { duration: 7500, easing: Easing.linear }), -1, false);
    rot3.value = withRepeat(withTiming(360, { duration: 14000, easing: Easing.linear }), -1, false);
    sunPulse.value = withRepeat(
      withTiming(1.35, { duration: 1800, easing: Easing.inOut(Easing.ease) }), -1, true
    );
    fadeIn.value = withTiming(1, { duration: 900 });
  }, []);

  const anim1 = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot1.value}deg` }] }));
  const anim2 = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot2.value}deg` }] }));
  const anim3 = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot3.value}deg` }] }));
  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sunPulse.value }],
    opacity: interpolate(sunPulse.value, [1, 1.35], [0.45, 0.85]),
  }));
  const textFade = useAnimatedStyle(() => ({ opacity: fadeIn.value }));

  useEffect(() => {
    const navigate = () => {
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        router.replace('/(tabs)');
      }
    };

    const fetchAll = async () => {
      const today = new Date().toISOString().split('T')[0];
      const city = apiProfile?.currentCity || apiProfile?.birthProfile?.city || 'London';

      const [tasksResult, horaResult] = await Promise.allSettled([
        apiGet<{ success: boolean; data: any[] }>('/api/v1/tasks/all/me'),
        apiGet<{ success: boolean; data: any[] }>(
          `/api/v1/astrology/hora?date=${today}&cityName=${encodeURIComponent(city)}`
        ),
      ]);

      const rawHora =
        horaResult.status === 'fulfilled' && horaResult.value?.success
          ? horaResult.value.data : null;

      const rawTasks =
        tasksResult.status === 'fulfilled' && tasksResult.value?.success
          ? tasksResult.value.data : null;

      if (rawHora) {
        setHoraCache(rawHora);
        setNotifHoraCache(rawHora);
        await saveHoraApiData(rawHora);
      }

      if (rawTasks) {
        await saveTasksApiData(rawTasks);
        refreshTasksFromApi(rawTasks);
      }
    };

    const safetyTimeout = setTimeout(navigate, 10000);
    fetchAll().catch(() => {}).finally(navigate);
    return () => clearTimeout(safetyTimeout);
  }, [apiProfile]);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const half = SIZE / 2;

  const p1offset = { top: half - ORBIT_R1 - PLANET_SIZES.p1 / 2, left: half - PLANET_SIZES.p1 / 2 };
  const p2offset = { top: half - ORBIT_R2 - PLANET_SIZES.p2 / 2, left: half - PLANET_SIZES.p2 / 2 };
  const p3offset = { top: half - ORBIT_R3 - PLANET_SIZES.p3 / 2, left: half - PLANET_SIZES.p3 / 2 };

  return (
    <LinearGradient
      colors={['#030810', '#080f20', '#030810']}
      style={[styles.container, { paddingTop: topPad }]}
    >
      <View style={[styles.system, { width: SIZE, height: SIZE }]}>
        <View style={[styles.ring, { width: ORBIT_R1 * 2, height: ORBIT_R1 * 2, borderRadius: ORBIT_R1, top: half - ORBIT_R1, left: half - ORBIT_R1, borderColor: 'rgba(168,196,224,0.18)' }]} />
        <View style={[styles.ring, { width: ORBIT_R2 * 2, height: ORBIT_R2 * 2, borderRadius: ORBIT_R2, top: half - ORBIT_R2, left: half - ORBIT_R2, borderColor: 'rgba(232,168,124,0.18)' }]} />
        <View style={[styles.ring, { width: ORBIT_R3 * 2, height: ORBIT_R3 * 2, borderRadius: ORBIT_R3, top: half - ORBIT_R3, left: half - ORBIT_R3, borderColor: 'rgba(224,82,82,0.14)' }]} />

        <Animated.View style={[StyleSheet.absoluteFill, anim1]}>
          <View style={[styles.planet, { width: PLANET_SIZES.p1, height: PLANET_SIZES.p1, borderRadius: PLANET_SIZES.p1 / 2, backgroundColor: '#A8C4E0', shadowColor: '#A8C4E0', ...p1offset }]} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, anim2]}>
          <View style={[styles.planet, { width: PLANET_SIZES.p2, height: PLANET_SIZES.p2, borderRadius: PLANET_SIZES.p2 / 2, backgroundColor: '#E8A87C', shadowColor: '#E8A87C', ...p2offset }]} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, anim3]}>
          <View style={[styles.planet, { width: PLANET_SIZES.p3, height: PLANET_SIZES.p3, borderRadius: PLANET_SIZES.p3 / 2, backgroundColor: '#E05252', shadowColor: '#E05252', ...p3offset }]} />
        </Animated.View>

        <Animated.View style={[styles.sunGlow, { top: half - 30, left: half - 30 }, glowStyle]} />
        <LinearGradient
          colors={['#FFF0A0', '#FFB347', '#FF8C00']}
          style={[styles.sun, { top: half - SUN_SIZE / 2, left: half - SUN_SIZE / 2 }]}
        />
        <View style={[styles.sunCore, { top: half - 5, left: half - 5 }]} />
      </View>

      <Animated.View style={[styles.textBlock, textFade]}>
        <Text style={styles.title}>Aligning the cosmos</Text>
        <Text style={styles.subtitle}>Reading your planetary hours...</Text>
        <View style={styles.dotsRow}>
          <PulsingDot delay={0} />
          <PulsingDot delay={250} />
          <PulsingDot delay={500} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.stars, textFade]}>
        {['✦', '✧', '✦', '✧', '✦'].map((s, i) => (
          <Text key={i} style={[styles.starText, { opacity: 0.15 + i * 0.08 }]}>{s}</Text>
        ))}
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  system: {
    position: 'relative',
    marginBottom: 52,
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
  },
  planet: {
    position: 'absolute',
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
  sunGlow: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,179,71,0.28)',
  },
  sun: {
    position: 'absolute',
    width: SUN_SIZE,
    height: SUN_SIZE,
    borderRadius: SUN_SIZE / 2,
    shadowColor: '#FFB347',
    shadowOpacity: 1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  sunCore: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFDE0',
  },
  textBlock: {
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_600SemiBold',
    color: '#E8DFB8',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(220,210,180,0.5)',
    letterSpacing: 0.3,
    marginBottom: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#7B6FF0',
  },
  stars: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 52,
  },
  starText: {
    fontSize: 14,
    color: '#B8C8E8',
  },
});
