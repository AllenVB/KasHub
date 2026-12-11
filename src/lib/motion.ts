import { FadeInDown, LinearTransition } from 'react-native-reanimated';

/** Spring used for press feedback and sliding indicators. */
export const SPRING = { damping: 18, stiffness: 260, mass: 0.6 } as const;

/** Staggered "feed" entrance: each item rises in slightly after the previous one. */
export function enterFromBelow(index = 0) {
  return FadeInDown.delay(Math.min(index, 12) * 35)
    .springify()
    .damping(SPRING.damping)
    .stiffness(SPRING.stiffness);
}

/** Smoothly moves siblings when an item is added or removed. */
export const layoutSpring = LinearTransition.springify().damping(SPRING.damping).stiffness(SPRING.stiffness);
