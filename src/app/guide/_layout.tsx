import { Stack } from 'expo-router';

import { stackOptions } from '../../lib/navigation';

// Deep links (e.g. home's ⓘ to /guide/about) still get the guide list underneath to go back to.
export const unstable_settings = { initialRouteName: 'index' };

export default function GuideLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: 'Rehber' }} />
      <Stack.Screen name="muscle/[id]" options={{ title: 'Kas', headerLargeTitle: false }} />
      <Stack.Screen name="technique/[id]" options={{ title: 'Teknik', headerLargeTitle: false }} />
      <Stack.Screen name="basics/[id]" options={{ title: 'Anatomi', headerLargeTitle: false }} />
      <Stack.Screen name="about" options={{ title: 'Nasıl hesaplanıyor?', headerLargeTitle: false }} />
    </Stack>
  );
}
