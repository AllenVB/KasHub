import { Pressable, StyleSheet, Text, View } from 'react-native';

import { clamp } from '../domain/program';
import { colors } from '../theme/colors';

interface Props {
  label: string;
  value: number;
  limits: { min: number; max: number };
  onChange: (value: number) => void;
}

export function Stepper({ label, value, limits, onChange }: Props) {
  const button = (symbol: string, delta: number, action: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${action}`}
      onPress={() => onChange(clamp(value + delta, limits))}
      style={styles.button}>
      <Text style={styles.symbol}>{symbol}</Text>
    </Pressable>
  );

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {button('−', -1, 'azalt')}
      <Text style={styles.value}>{value}</Text>
      {button('+', 1, 'artır')}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { color: colors.muted, fontSize: 13, minWidth: 48 },
  button: { width: 36, height: 36, borderRadius: 8, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  symbol: { color: colors.text, fontSize: 20 },
  value: { color: colors.text, fontSize: 16, fontWeight: '700', minWidth: 28, textAlign: 'center' },
});
