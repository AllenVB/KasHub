import { Stack } from 'expo-router';

import { colors } from '../../theme/colors';

export default function GuideLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ title: 'Rehber' }} />
      <Stack.Screen name="muscle/[id]" options={{ title: 'Kas' }} />
      <Stack.Screen name="technique/[id]" options={{ title: 'Teknik' }} />
      <Stack.Screen name="basics/[id]" options={{ title: 'Anatomi' }} />
    </Stack>
  );
}
