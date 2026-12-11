import { Platform } from 'react-native';
import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';

import { colors } from '../theme/colors';

const ios = Platform.OS === 'ios';

/**
 * Stack options shared by every tab. On iOS the header is left without a background
 * colour, so iOS 26 draws it as transparent Liquid Glass and content scrolls under it.
 * Other platforms keep a solid dark header.
 */
export const stackOptions = {
  headerTintColor: colors.text,
  headerShadowVisible: false,
  headerLargeTitle: ios,
  headerLargeTitleShadowVisible: false,
  headerStyle: ios ? undefined : { backgroundColor: colors.background },
  contentStyle: { backgroundColor: colors.background },
  // iOS keeps its native push with the interactive swipe-back; Android gets a
  // fade-up like Instagram's detail screens.
  animation: ios ? ('default' as const) : ('fade_from_bottom' as const),
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
};

/**
 * Tab switch: the old screen slides a little towards the side it came from, shrinks
 * and fades while the new one glides in from the other side. progress is -1 for tabs
 * left of the active one, 0 for the active tab and 1 for tabs to its right.
 */
export const tabTransition: Pick<BottomTabNavigationOptions, 'animation' | 'sceneStyleInterpolator' | 'transitionSpec'> = {
  animation: 'shift',
  transitionSpec: { animation: 'spring', config: { stiffness: 220, damping: 26, mass: 0.9, overshootClamping: true } },
  sceneStyleInterpolator: ({ current }) => ({
    sceneStyle: {
      opacity: current.progress.interpolate({ inputRange: [-1, -0.4, 0, 0.4, 1], outputRange: [0, 0.2, 1, 0.2, 0] }),
      transform: [
        { translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-60, 0, 60] }) },
        { scale: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.92, 1, 0.92] }) },
      ],
    },
  }),
};
