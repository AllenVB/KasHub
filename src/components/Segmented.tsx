import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { SPRING } from '../lib/motion';
import { colors } from '../theme/colors';
import { Glass } from './Glass';
import { PressableScale } from './PressableScale';

export interface Segment {
  key: string;
  label: string;
  /** Small second line, e.g. how many exercises a day has. */
  detail?: string;
  accessibilityLabel?: string;
}

interface Props {
  segments: Segment[];
  index: number;
  onChange: (index: number) => void;
}

const PAD = 4;

/** Glass segmented control whose highlight slides between options on a spring. */
export function Segmented({ segments, index, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const segmentWidth = width > 0 ? (width - PAD * 2) / segments.length : 0;

  const indicator = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withSpring(index * segmentWidth, SPRING) }],
  }));

  return (
    <Glass style={styles.bar}>
      <View style={styles.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityRole="tablist">
        {segmentWidth > 0 && <Animated.View pointerEvents="none" style={[styles.indicator, indicator]} />}
        {segments.map((segment, i) => (
          <PressableScale
            key={segment.key}
            accessibilityRole="tab"
            accessibilityLabel={segment.accessibilityLabel}
            accessibilityState={{ selected: i === index }}
            haptic="select"
            scaleTo={0.92}
            style={styles.segment}
            onPress={() => i !== index && onChange(i)}>
            <Text style={[styles.label, i === index && styles.labelActive]}>{segment.label}</Text>
            {segment.detail !== undefined && <Text style={styles.detail}>{segment.detail}</Text>}
          </PressableScale>
        ))}
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  bar: { borderRadius: 18 },
  row: { flexDirection: 'row', padding: PAD },
  indicator: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.22)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(56, 189, 248, 0.6)',
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, minHeight: 36 },
  label: { color: colors.muted, fontWeight: '600', fontSize: 14 },
  labelActive: { color: colors.text },
  detail: { color: colors.muted, fontSize: 11, marginTop: 1 },
});
