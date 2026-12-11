import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';


interface Props {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Glass that reacts to touch (iOS 26 liquid glass only). */
  interactive?: boolean;
  tint?: string;
}

const liquid = Platform.OS === 'ios' && isLiquidGlassAvailable();

/**
 * iOS 26 Liquid Glass surface. Older iOS, Android and web get a frosted blur with
 * a thin highlight border, so the layout looks the same everywhere.
 */
export function Glass({ style, children, interactive, tint }: Props) {
  if (liquid) {
    return (
      <GlassView glassEffectStyle="regular" colorScheme="dark" isInteractive={interactive} tintColor={tint} style={style}>
        {children}
      </GlassView>
    );
  }
  return (
    <BlurView intensity={45} tint="dark" experimentalBlurMethod="dimezisBlurView" style={[styles.fallback, style]}>
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  fallback: {
    overflow: 'hidden',
    backgroundColor: 'rgba(21, 27, 38, 0.55)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
});

