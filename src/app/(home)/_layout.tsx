import { Stack } from 'expo-router';

import { stackOptions } from '../../lib/navigation';

export default function HomeLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      {/* The 3D model fills the screen and carries its own glass title bar. */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
