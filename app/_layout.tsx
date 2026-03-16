import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { queryClient } from '@/lib/query-client';
import { AppProvider, useApp } from '@/context/AppContext';
import { setupNotificationHandler } from '@/services/notificationService';

setupNotificationHandler();

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { isRegistered, hasOnboarded, isLoading } = useApp();

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync();
      if (!isRegistered) {
        router.replace('/register');
      } else if (!hasOnboarded) {
        router.replace('/birth-info');
      } else {
        router.replace('/init');
      }
    }
  }, [isLoading, isRegistered, hasOnboarded]);

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="register" options={{ animation: 'fade' }} />
      <Stack.Screen name="verify-otp" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="welcome" />
      <Stack.Screen name="birth-info" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="login" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="login-otp" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="init" options={{ animation: 'fade' }} />
      <Stack.Screen name="edit-birth-info" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <KeyboardProvider>
            <AppProvider>
              <RootLayoutNav />
            </AppProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
