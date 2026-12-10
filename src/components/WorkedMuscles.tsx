import { StyleSheet, Text } from 'react-native';

import type { Exercise } from '../data/exercises';
import { MUSCLE_LABELS } from '../data/muscles';
import { colors } from '../theme/colors';

/** One line such as "Çalıştırır: Göğüs · yardımcı: Triceps, Ön omuz". */
export function WorkedMuscles({ exercise }: { exercise: Exercise }) {
  const names = (ids: Exercise['primary']) => ids.map((id) => MUSCLE_LABELS[id]).join(', ');
  return (
    <Text style={styles.line}>
      <Text style={styles.label}>Çalıştırır: </Text>
      <Text style={styles.primary}>{names(exercise.primary)}</Text>
      {exercise.secondary.length > 0 && (
        <Text style={styles.label}>
          {' · yardımcı: '}
          <Text style={styles.secondary}>{names(exercise.secondary)}</Text>
        </Text>
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  line: { fontSize: 12, lineHeight: 17 },
  label: { color: colors.muted },
  primary: { color: colors.text, fontWeight: '600' },
  secondary: { color: colors.muted },
});
