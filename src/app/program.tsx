import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ExercisePicker } from '../components/ExercisePicker';
import { Stepper } from '../components/Stepper';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_IDS, MUSCLE_LABELS } from '../data/muscles';
import { DAY_SHORT, REP_LIMITS, SET_LIMITS, addEntry, removeEntry, updateEntry } from '../domain/program';
import { formatSets, tierFor, volumeOf, warningsFor, weeklyVolume } from '../domain/volume';
import { useProgram } from '../state/ProgramContext';
import { colors } from '../theme/colors';

export default function ProgramScreen() {
  const { program, ready, error, change } = useProgram();
  const [day, setDay] = useState(0);
  const [picking, setPicking] = useState(false);

  const entries = program[day];
  const today = useMemo(() => volumeOf(entries), [entries]);
  const weekly = useMemo(() => weeklyVolume(program), [program]);
  const warnings = useMemo(() => warningsFor(program), [program]);
  const worked = MUSCLE_IDS.filter((id) => today[id] > 0);
  const dayWarnings = warnings.filter((w) => today[w.muscle] > 0);

  return (
    <View style={styles.screen}>
      <View style={styles.days}>
        {DAY_SHORT.map((label, i) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: i === day }}
            onPress={() => setDay(i)}
            style={[styles.day, i === day && styles.dayActive]}>
            <Text style={styles.text}>{label}</Text>
            <Text style={styles.muted}>{program[i].length || '·'}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {error && <Text style={styles.error}>{error}</Text>}
        {ready && entries.length === 0 && <Text style={styles.muted}>Bu gün boş. Hareket ekleyerek başla.</Text>}

        {entries.map((entry) => {
          const name = EXERCISE_BY_ID.get(entry.exerciseId)?.name ?? entry.exerciseId;
          return (
            <View key={entry.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.title}>{name}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${name} sil`}
                  hitSlop={12}
                  onPress={() => change((p) => removeEntry(p, day, entry.id))}>
                  <Text style={styles.delete}>Sil</Text>
                </Pressable>
              </View>
              <View style={styles.row}>
                <Stepper
                  label="Set"
                  value={entry.sets}
                  limits={SET_LIMITS}
                  onChange={(sets) => change((p) => updateEntry(p, day, entry.id, sets, entry.reps))}
                />
                <Stepper
                  label="Tekrar"
                  value={entry.reps}
                  limits={REP_LIMITS}
                  onChange={(reps) => change((p) => updateEntry(p, day, entry.id, entry.sets, reps))}
                />
              </View>
            </View>
          );
        })}

        <Pressable accessibilityRole="button" disabled={!ready} style={styles.primary} onPress={() => setPicking(true)}>
          <Text style={styles.primaryText}>+ Hareket ekle</Text>
        </Pressable>

        {worked.length > 0 && (
          <>
            <Text style={styles.title}>Bu gün çalışan kaslar</Text>
            <View style={styles.chips}>
              {worked.map((id) => (
                <View key={id} style={[styles.chip, { borderColor: tierFor(weekly[id]).color }]}>
                  <View style={[styles.dot, { backgroundColor: tierFor(weekly[id]).color }]} />
                  <Text style={styles.text}>
                    {MUSCLE_LABELS[id]} · {formatSets(today[id])} set (hafta {formatSets(weekly[id])})
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {dayWarnings.map((warning) => (
          <Text key={warning.id} style={[styles.warning, warning.severity === 'high' && styles.high]}>
            ⚠️ {warning.message}
          </Text>
        ))}
      </ScrollView>

      <ExercisePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onAdd={(exercise, sets, reps) => {
          const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
          change((p) => addEntry(p, day, { id, exerciseId: exercise.id, sets, reps }));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  days: { flexDirection: 'row', paddingHorizontal: 8, gap: 4 },
  day: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10, backgroundColor: colors.card },
  dayActive: { backgroundColor: colors.border, borderWidth: 1, borderColor: colors.accent },
  content: { padding: 12, gap: 10 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 12, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  text: { color: colors.text, fontSize: 13 },
  muted: { color: colors.muted, fontSize: 12 },
  error: { color: colors.danger },
  delete: { color: colors.danger },
  primary: { backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: 'center' },
  primaryText: { color: colors.background, fontWeight: '700', fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  warning: { color: colors.text, borderWidth: 1, borderColor: colors.warning, borderRadius: 10, padding: 10 },
  high: { borderColor: colors.danger },
});
