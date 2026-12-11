import { Stack } from 'expo-router';

import { stackOptions } from '../../lib/navigation';

export default function ProgramLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: 'Programım' }} />
    </Stack>
  );
}
