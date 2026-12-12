import { DarkTheme, ThemeProvider } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LiquidTabBar } from '../components/LiquidTabBar';
import { tabTransition } from '../lib/navigation';
import { HistoryProvider } from '../state/HistoryContext';
import { ProgramProvider } from '../state/ProgramContext';
import { colors } from '../theme/colors';

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.background, card: colors.card, primary: colors.accent },
};

export const unstable_settings = { initialRouteName: '(home)' };

export default function RootLayout() {
  return (
    // The dark theme stops liquid glass header buttons from flickering on iOS 26.
    <ThemeProvider value={theme}>
      <SafeAreaProvider>
        <ProgramProvider>
          <HistoryProvider>
            <StatusBar style="light" />
            {/* Order matters: it sets the slide direction (Program left, Rehber right of home). */}
            <Tabs
              tabBar={(props) => <LiquidTabBar {...props} />}
              screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background }, ...tabTransition }}>
              <Tabs.Screen name="program" options={{ title: 'Program' }} />
              <Tabs.Screen name="(home)" options={{ title: 'Ana Sayfa' }} />
              <Tabs.Screen name="guide" options={{ title: 'Rehber' }} />
            </Tabs>
          </HistoryProvider>
        </ProgramProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
