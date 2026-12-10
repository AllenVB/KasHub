import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProgramProvider } from '../state/ProgramContext';
import { colors } from '../theme/colors';

function icon(symbol: string) {
  return function TabIcon() {
    return <Text style={{ fontSize: 17, lineHeight: 22 }}>{symbol}</Text>;
  };
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ProgramProvider>
        <StatusBar style="light" />
        <Tabs
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
            tabBarActiveTintColor: colors.accent,
            tabBarInactiveTintColor: colors.muted,
            sceneStyle: { backgroundColor: colors.background },
          }}>
          <Tabs.Screen name="index" options={{ title: 'Ana Sayfa', headerTitle: 'KasHub', tabBarIcon: icon('🧍') }} />
          <Tabs.Screen name="program" options={{ title: 'Program', headerTitle: 'Antrenman Programı', tabBarIcon: icon('📋') }} />
          <Tabs.Screen name="guide" options={{ title: 'Rehber', headerShown: false, tabBarIcon: icon('📚') }} />
          <Tabs.Screen name="about" options={{ title: 'Bilgi', headerTitle: 'Nasıl hesaplanıyor?', tabBarIcon: icon('ℹ️') }} />
        </Tabs>
      </ProgramProvider>
    </SafeAreaProvider>
  );
}
