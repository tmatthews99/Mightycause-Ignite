// ============================================================
// Mightycause Ignite — App Entry Point
// ============================================================
import React, { useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, useColorScheme } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import TabNavigator from './src/navigation/TabNavigator';
import WelcomeScreen from './src/screens/WelcomeScreen';
import ConfettiOverlay from './src/components/ConfettiOverlay';
import DonationToast from './src/components/DonationToast';
import ErrorBoundary from './src/components/ErrorBoundary';
import { useActionCable } from './src/hooks/useActionCable';
import { useDonationSimulator } from './src/hooks/useDonationSimulator';
import { useFirstLaunch } from './src/hooks/useFirstLaunch';
import { COLORS } from './src/constants/theme';

// ── TanStack Query Client ───────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
    },
  },
});

// ── Custom Navigation Themes ────────────────────────────────
const LightNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary[600],
    background: COLORS.surface.light,
    card: COLORS.white,
    text: COLORS.text.dark,
    border: 'rgba(15,23,42,0.06)',
    notification: COLORS.accent[500],
  },
};

const DarkNavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: COLORS.primary[500],
    background: COLORS.surface.dark,
    card: COLORS.surface.dark,
    text: COLORS.text.primary,
    border: 'rgba(148,163,184,0.1)',
    notification: COLORS.accent[400],
  },
};

// ── Inner App (uses hooks that need providers above) ────────
function AppInner() {
  const isFirstLaunch = useFirstLaunch();
  const [showWelcome, setShowWelcome] = useState(true);

  // Connect to Action Cable for realtime donation updates
  useActionCable();

  // Demo mode: simulate incoming donations every 8–25 seconds
  useDonationSimulator(true);

  const handleGetStarted = useCallback(() => {
    setShowWelcome(false);
  }, []);

  // Show welcome screen on first launch
  if (isFirstLaunch === null) return null; // still loading
  if (isFirstLaunch && showWelcome) {
    return <WelcomeScreen onGetStarted={handleGetStarted} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <TabNavigator />
      <DonationToast />
      <ConfettiOverlay />
    </View>
  );
}

// ── Main App ────────────────────────────────────────────────
export default function App() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <NavigationContainer
              theme={isDark ? DarkNavTheme : LightNavTheme}
            >
              <StatusBar style="auto" />
              <AppInner />
            </NavigationContainer>
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
