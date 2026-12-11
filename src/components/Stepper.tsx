import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { clamp } from '../domain/program';
import { colors } from '../theme/colors';
import { PressableScale } from './PressableScale';

interface Props {
  label: string;
  value: number;
  limits: { min: number; max: number };
  onChange: (value: number) => void;
}

export function Stepper({ label, value, limits, onChange }: Props) {
  const button = (symbol: string, delta: number, action: string) => {
    const next = clamp(value + delta, limits);
    return (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${label} ${action}`}
        accessibilityState={{ disabled: next === value }}
        // No tick at the limit, so the finger feels the end of the range.
        haptic={next === value ? 'none' : 'select'}
        scaleTo={0.86}
        onPress={() => next !== value && onChange(next)}
        style={[styles.button, next === value && styles.disabled]}>
        <Text style={styles.symbol}>{symbol}</Text>
      </PressableScale>
    );
  };

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {button('−', -1, 'azalt')}
      {/* Re-keyed on change so each new number pops in. */}
      <Animated.Text key={value} entering={ZoomIn.duration(160)} style={styles.value}>
        {value}
      </Animated.Text>
      {button('+', 1, 'artır')}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { color: colors.muted, fontSize: 13, minWidth: 48 },
  button: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
  symbol: { color: colors.text, fontSize: 20 },
  value: { color: colors.text, fontSize: 16, fontWeight: '700', minWidth: 28, textAlign: 'center' },
});
