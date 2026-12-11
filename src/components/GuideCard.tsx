import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { enterFromBelow } from '../lib/motion';
import { colors } from '../theme/colors';
import { PressableScale } from './PressableScale';

interface Props {
  href: Href;
  /** Position in its list, for the staggered entrance. */
  index: number;
  accent?: string;
  children: ReactNode;
}

/**
 * Card that rises in with its list and, on iOS 18+, zooms open into the screen it
 * links to (the detail screen zooms back into the card on swipe-down).
 */
export function GuideCard({ href, index, accent, children }: Props) {
  return (
    <Animated.View entering={enterFromBelow(index)}>
      <Link href={href} asChild>
        <Link.AppleZoom>
          {/* Link's Slot rejects style arrays, so pass one flat style object. */}
          <PressableScale accessibilityRole="link" scaleTo={0.97} style={StyleSheet.flatten([styles.card, accent ? { borderColor: accent } : null])}>
            {children}
          </PressableScale>
        </Link.AppleZoom>
      </Link>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
