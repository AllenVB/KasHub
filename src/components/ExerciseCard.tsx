import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomOut } from 'react-native-reanimated';

import type { Exercise } from '../data/exercises';
import { REP_LIMITS, SET_LIMITS, type Entry } from '../domain/program';
import { enterFromBelow, layoutSpring } from '../lib/motion';
import { colors } from '../theme/colors';
import { PressableScale } from './PressableScale';
import { Stepper } from './Stepper';
import { WorkedMuscles } from './WorkedMuscles';

interface Props {
  entry: Entry;
  exercise: Exercise | undefined;
  /** 1-based position in the day, shown like a workout log. */
  position: number;
  /** Colour of the main muscle's weekly volume tier. */
  accent: string;
  onChange: (sets: number, reps: number) => void;
  onRemove: () => void;
}

/** Shows at most this many set chips; the rest collapse into "+n". */
const MAX_CHIPS = 6;

/** One exercise in the day, laid out like a workout-log card. */
export function ExerciseCard({ entry, exercise, position, accent, onChange, onRemove }: Props) {
  const name = exercise?.name ?? entry.exerciseId;
  const chips = Math.min(entry.sets, MAX_CHIPS);

  return (
    <Animated.View
      entering={enterFromBelow(position)}
      exiting={ZoomOut.duration(180)}
      layout={layoutSpring}
      style={styles.card}>
      <View style={[styles.stripe, { backgroundColor: accent }]} />

      <View style={styles.header}>
        <View style={[styles.badge, { borderColor: accent }]}>
          <Text style={[styles.badgeText, { color: accent }]}>{position}</Text>
        </View>
        <View style={styles.titleBox}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {exercise && <WorkedMuscles exercise={exercise} />}
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`${name} sil`}
          hitSlop={10}
          scaleTo={0.85}
          onPress={onRemove}
          style={styles.remove}>
          <Ionicons name="trash-outline" size={17} color={colors.danger} />
        </PressableScale>
      </View>

      {/* Each planned set as a chip, like the set rows of a training log. */}
      <View style={styles.sets} accessibilityLabel={`${entry.sets} set, ${entry.reps} tekrar`}>
        {Array.from({ length: chips }, (_, i) => (
          <Animated.View key={i} entering={FadeIn} layout={layoutSpring} style={styles.setChip}>
            <Text style={styles.setIndex}>{i + 1}</Text>
            <Text style={styles.setReps}>{entry.reps}</Text>
          </Animated.View>
        ))}
        {entry.sets > MAX_CHIPS && (
          <View style={[styles.setChip, styles.more]}>
            <Text style={styles.setReps}>+{entry.sets - MAX_CHIPS}</Text>
          </View>
        )}
        <Text style={styles.summary}>
          {entry.sets} × {entry.reps}
        </Text>
      </View>

      <View style={styles.controls}>
        <Stepper label="Set" value={entry.sets} limits={SET_LIMITS} onChange={(sets) => onChange(sets, entry.reps)} />
        <Stepper label="Tekrar" value={entry.reps} limits={REP_LIMITS} onChange={(reps) => onChange(entry.sets, reps)} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 14,
    paddingLeft: 18,
    gap: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 13, fontWeight: '800' },
  titleBox: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  remove: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  sets: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  setChip: {
    minWidth: 38,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: colors.border,
    alignItems: 'center',
  },
  more: { justifyContent: 'center' },
  setIndex: { color: colors.muted, fontSize: 9, fontWeight: '700' },
  setReps: { color: colors.text, fontSize: 14, fontWeight: '700' },
  summary: { color: colors.muted, fontSize: 13, fontWeight: '600', marginLeft: 'auto' },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
