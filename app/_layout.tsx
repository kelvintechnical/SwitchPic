/**
 * Root layout for SwitchPic.
 * Wraps app with GestureHandler, Reanimated, SafeAreaProvider, and BottomSheetModalProvider.
 * Persists user preferences on load.
 */

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { usePreferencesPersistence } from '@/store';

export default function RootLayout() {
  usePreferencesPersistence();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: true,
            headerLargeTitle: true,
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen name="index" options={{ title: 'SwitchPic' }} />
          <Stack.Screen name="results" options={{ title: 'Results' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
