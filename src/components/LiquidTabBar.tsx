import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptic } from '../lib/haptics';
import { colors } from '../theme/colors';
import { Glass } from './Glass';
import { PressableScale } from './PressableScale';

type IconName = keyof typeof Ionicons.glyphMap;

interface Side {
  route: string;
  label: string;
  icon: IconName;
  activeIcon: IconName;
}

const LEFT: Side = { route: 'program', label: 'Program', icon: 'barbell-outline', activeIcon: 'barbell' };
const RIGHT: Side = { route: 'guide', label: 'Rehber', icon: 'book-outline', activeIcon: 'book' };
const HOME = '(home)';

export const BAR_HEIGHT = 64;
/** How far the home button rises above the bar. */
const LIFT = 22;
const HOME_SIZE = 70;
const BLOB_WIDTH = 92;
const BLOB_HEIGHT = 48;
const MAX_WIDTH = 440;

/** Room a scrolling screen must leave at the bottom so its last item clears the floating bar. */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 12) + BAR_HEIGHT + 24;
}

// Leading edge follows fast, trailing edge lags: the gap between them is the "stretch".
const LEAD = { damping: 20, stiffness: 320, mass: 0.6 };
const TRAIL = { damping: 22, stiffness: 140, mass: 0.9 };

/**
 * Floating glass tab bar: the home tab is a raised orb in the middle, the other
 * tabs sit either side. A liquid blob marks the active side tab; it stretches as it
 * travels and melts into the orb when home is selected.
 */
export function LiquidTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const active = state.routes[state.index]?.name;

  const press = (name: string) => {
    const route = state.routes.find((r) => r.name === name);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (name !== active && !event.defaultPrevented) {
      haptic.select();
      navigateToTab(route.key);
    }
  };

  // Blob centres: a quarter of the bar from each edge for the side tabs, the middle for home.
  const target = active === LEFT.route ? width * 0.2 : active === RIGHT.route ? width * 0.8 : width / 2;
  const lead = useSharedValue(target);
  const trail = useSharedValue(target);
  const melted = useSharedValue(active === HOME ? 1 : 0);

  const placed = useRef(false);
  useEffect(() => {
    if (width === 0) return;
    if (!placed.current) {
      // First layout: put the blob in place instead of flying it in from the edge.
      placed.current = true;
      lead.set(target);
      trail.set(target);
    } else {
      lead.set(withSpring(target, LEAD));
      trail.set(withSpring(target, TRAIL));
    }
    melted.set(withTiming(active === HOME ? 1 : 0, { duration: 260 }));
  }, [target, width, active, lead, trail, melted]);

  const stretch = useDerivedValue(() => Math.abs(lead.get() - trail.get()));
  const blob = useAnimatedStyle(() => {
    const left = Math.min(lead.get(), trail.get());
    const blobWidth = BLOB_WIDTH + stretch.get();
    return {
      width: blobWidth,
      // Gets thinner as it stretches, like a drop pulled across glass.
      height: BLOB_HEIGHT - Math.min(stretch.get() * 0.12, 14),
      transform: [
        { translateX: left - BLOB_WIDTH / 2 },
        { scale: interpolate(melted.get(), [0, 1], [1, 0.3]) },
      ],
      opacity: interpolate(melted.get(), [0, 1], [1, 0]),
    };
  });

  const orb = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(melted.get(), [0, 1], [0.9, 1.04]) }],
  }));
  const glow = useAnimatedStyle(() => ({
    opacity: melted.get(),
    transform: [{ scale: interpolate(melted.get(), [0, 1], [0.7, 1]) }],
  }));

  const homeRoute = state.routes.find((r) => r.name === HOME);
  const homeLabel = homeRoute ? descriptors[homeRoute.key]?.options.title : undefined;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.barBox} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Glass style={styles.bar}>
          {width > 0 && <Animated.View pointerEvents="none" style={[styles.blob, blob]} />}
          <TabButton side={LEFT} focused={active === LEFT.route} onPress={() => press(LEFT.route)} />
          <View style={styles.middle} />
          <TabButton side={RIGHT} focused={active === RIGHT.route} onPress={() => press(RIGHT.route)} />
        </Glass>

        <View pointerEvents="box-none" style={styles.orbSlot}>
          <Animated.View pointerEvents="none" style={[styles.glow, glow]} />
          <Animated.View style={orb}>
            <PressableScale
              accessibilityRole="tab"
              accessibilityLabel={homeLabel ?? 'Ana Sayfa'}
              accessibilityState={{ selected: active === HOME }}
              haptic="none"
              scaleTo={0.88}
              onPress={() => press(HOME)}
              style={styles.orb}>
              <View pointerEvents="none" style={styles.orbShine} />
              <Ionicons name={active === HOME ? 'body' : 'body-outline'} size={32} color={colors.background} />
            </PressableScale>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

function TabButton({ side, focused, onPress }: { side: Side; focused: boolean; onPress: () => void }) {
  const lit = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    lit.set(withSpring(focused ? 1 : 0, LEAD));
  }, [focused, lit]);
  const icon = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(lit.get(), [0, 1], [3, -1]) }, { scale: interpolate(lit.get(), [0, 1], [1, 1.12]) }],
  }));
  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityLabel={side.label}
      accessibilityState={{ selected: focused }}
      haptic="none"
      scaleTo={0.9}
      onPress={onPress}
      style={styles.tab}>
      <Animated.View style={icon}>
        <Ionicons name={focused ? side.activeIcon : side.icon} size={24} color={focused ? colors.text : colors.muted} />
      </Animated.View>
      <Text style={[styles.label, focused && styles.labelActive]}>{side.label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 20 },
  barBox: { width: '100%', maxWidth: MAX_WIDTH },
  bar: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  blob: {
    position: 'absolute',
    left: 0,
    borderRadius: BLOB_HEIGHT / 2,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(125, 211, 252, 0.55)',
  },
  tab: { flex: 1, height: BAR_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 2 },
  middle: { width: HOME_SIZE + 24 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  labelActive: { color: colors.text },
  orbSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -LIFT,
    alignItems: 'center',
  },
  glow: {
    position: 'absolute',
    top: -8,
    width: HOME_SIZE + 16,
    height: HOME_SIZE + 16,
    borderRadius: (HOME_SIZE + 16) / 2,
    backgroundColor: 'rgba(56, 189, 248, 0.28)',
  },
  orb: {
    width: HOME_SIZE,
    height: HOME_SIZE,
    borderRadius: HOME_SIZE / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.background,
    shadowColor: colors.accent,
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 14,
  },
  // A soft highlight on the top half gives the orb a glassy, convex look.
  orbShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HOME_SIZE / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
});
