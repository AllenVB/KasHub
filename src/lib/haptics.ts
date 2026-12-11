import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Haptics are a nicety: a failure (web, simulator, low power mode) must never break an action.
function run(effect: () => Promise<void>) {
  if (Platform.OS === 'web') return;
  effect().catch(() => undefined);
}

export const haptic = {
  /** Light tap for ordinary buttons. */
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Tick for changing a value or a selection. */
  select: () => run(() => Haptics.selectionAsync()),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
