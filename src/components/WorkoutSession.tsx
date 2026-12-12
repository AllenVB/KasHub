import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EXERCISE_BY_ID } from '../data/exercises';
import { DAY_NAMES } from '../domain/program';
import {
  addSet,
  bestSet,
  doneSets,
  finishWorkout,
  previousSets,
  setReps,
  setWeight,
  toggleSet,
  tonnage,
  type History,
  type LoggedSet,
  type Workout,
} from '../domain/workout';
import { haptic } from '../lib/haptics';
import { colors } from '../theme/colors';
import { Glass } from './Glass';
import { PressableScale } from './PressableScale';

/** Default rest between sets: 2 min sits in the 1.5–3 min range the rest-interval research supports. */
export const REST_SECONDS = 120;
const REST_STEP = 15;

interface Props {
  workout: Workout | null;
  history: History;
  onChange: (workout: Workout) => void;
  onFinish: (workout: Workout) => void;
  onDiscard: () => void;
}

function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

function kg(value: number): string {
  return `${String(value).replace('.', ',')} kg`;
}

/** Full-screen live session: tick sets off, log weights, rest timer between sets. */
export function WorkoutSession({ workout, history, onChange, onFinish, onDiscard }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const restEndRef = useRef<number | null>(null);
  const [confirm, setConfirm] = useState<'finish' | 'discard' | null>(null);
  const [summary, setSummary] = useState<Workout | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const startRest = (seconds: number | null) => {
    const end = seconds === null ? null : Date.now() + seconds * 1000;
    restEndRef.current = end;
    setRestEnd(end);
  };

  // One clock drives the elapsed time and the rest countdown.
  useEffect(() => {
    if (!workout) return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (restEndRef.current !== null && t >= restEndRef.current) {
        restEndRef.current = null;
        setRestEnd(null);
        haptic.success();
      }
    }, 500);
    return () => clearInterval(timer);
  }, [workout]);

  const close = () => {
    startRest(null);
    setConfirm(null);
    setSummary(null);
    setNotice(null);
  };

  if (!workout) return null;

  const elapsed = (now - new Date(workout.startedAt).getTime()) / 1000;
  const total = workout.exercises.reduce((sum, e) => sum + e.sets.length, 0);
  const done = doneSets(workout);

  const finish = () => {
    const result = finishWorkout(workout, new Date());
    if (!result) {
      setConfirm(null);
      setNotice('Henüz tamamlanan set yok. Bir seti bitirince ✓ ile işaretle.');
      return;
    }
    haptic.success();
    setSummary(result);
  };

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setConfirm('discard')}>
      <SafeAreaView style={styles.screen}>
        {summary ? (
          <Summary
            workout={summary}
            onDone={() => {
              onFinish(summary);
              close();
            }}
          />
        ) : (
          <>
            <View style={styles.header}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Antrenmanı iptal et"
                onPress={() => setConfirm('discard')}
                style={styles.iconButton}>
                <Ionicons name="close" size={20} color={colors.text} />
              </PressableScale>
              <View style={styles.headerText}>
                <Text style={styles.title}>{DAY_NAMES[workout.day]} antrenmanı</Text>
                <Text style={styles.subtitle}>
                  {clock(elapsed)} · {done}/{total} set
                </Text>
              </View>
              <PressableScale accessibilityRole="button" onPress={() => setConfirm('finish')} style={styles.finish}>
                <Text style={styles.finishText}>Bitir</Text>
              </PressableScale>
            </View>
            <View style={styles.progressTrack}>
              <Animated.View
                layout={LinearTransition.springify()}
                style={[styles.progressFill, { width: `${total ? (done / total) * 100 : 0}%` }]}
              />
            </View>

            {notice && (
              <Animated.Text entering={FadeIn} style={styles.notice}>
                {notice}
              </Animated.Text>
            )}

            {confirm && (
              <Animated.View entering={FadeInDown.duration(180)} style={styles.confirm}>
                <Text style={styles.confirmText}>
                  {confirm === 'finish'
                    ? done < total
                      ? `${total - done} set işaretlenmedi. Yalnızca tamamlananlar kaydedilecek.`
                      : 'Antrenmanı bitirip kaydedelim mi?'
                    : 'Antrenman kaydedilmeden kapatılsın mı?'}
                </Text>
                <View style={styles.confirmRow}>
                  <PressableScale accessibilityRole="button" onPress={() => setConfirm(null)} style={styles.cancel}>
                    <Text style={styles.cancelText}>Devam et</Text>
                  </PressableScale>
                  <PressableScale
                    accessibilityRole="button"
                    haptic="none"
                    onPress={() => {
                      if (confirm === 'finish') finish();
                      else {
                        haptic.warning();
                        close();
                        onDiscard();
                      }
                    }}
                    style={[styles.cancel, confirm === 'finish' ? styles.go : styles.stop]}>
                    <Text style={styles.goText}>{confirm === 'finish' ? 'Kaydet' : 'Kaydetmeden çık'}</Text>
                  </PressableScale>
                </View>
              </Animated.View>
            )}

            <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
              {workout.exercises.map((logged, e) => {
                const exercise = EXERCISE_BY_ID.get(logged.exerciseId);
                const previous = previousSets(history, logged.exerciseId);
                const best = bestSet(history, logged.exerciseId);
                return (
                  <Animated.View key={`${logged.exerciseId}-${e}`} entering={FadeInDown.delay(e * 40)} style={styles.card}>
                    <Text style={styles.exercise}>{exercise?.name ?? logged.exerciseId}</Text>
                    {best && (
                      <Text style={styles.best}>
                        <Ionicons name="trophy-outline" size={12} color={colors.warning} /> Rekor: {kg(best.weight)} × {best.reps}
                        {'  '}(tahmini 1 tekrar maks. {kg(Math.round(best.oneRepMax))})
                      </Text>
                    )}
                    <View style={styles.tableHead}>
                      <Text style={[styles.th, styles.colSet]}>SET</Text>
                      <Text style={[styles.th, styles.colPrev]}>ÖNCEKİ</Text>
                      <Text style={[styles.th, styles.colKg]}>KG</Text>
                      <Text style={[styles.th, styles.colReps]}>TEKRAR</Text>
                      <View style={styles.colDone} />
                    </View>
                    {logged.sets.map((set, s) => (
                      <SetRow
                        key={s}
                        index={s}
                        set={set}
                        previous={previous[s]}
                        onWeight={(w) => onChange(setWeight(workout, e, s, w))}
                        onReps={(r) => onChange(setReps(workout, e, s, r))}
                        onToggle={() => {
                          onChange(toggleSet(workout, e, s));
                          if (!set.done) {
                            haptic.success();
                            startRest(REST_SECONDS);
                          } else haptic.tap();
                        }}
                      />
                    ))}
                    <PressableScale
                      accessibilityRole="button"
                      haptic="select"
                      onPress={() => onChange(addSet(workout, e))}
                      style={styles.addSet}>
                      <Ionicons name="add" size={16} color={colors.accent} />
                      <Text style={styles.addSetText}>Set ekle</Text>
                    </PressableScale>
                  </Animated.View>
                );
              })}
            </ScrollView>

            {restEnd !== null && (
              <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOutDown} style={styles.restWrap}>
                <Glass style={styles.rest}>
                  <Ionicons name="timer-outline" size={22} color={colors.accent} />
                  <View style={styles.restText}>
                    <Text style={styles.restLabel}>Dinlenme</Text>
                    <Text style={styles.restClock} accessibilityLiveRegion="polite">
                      {clock((restEnd - now) / 1000)}
                    </Text>
                  </View>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Dinlenmeyi 15 saniye kısalt"
                    onPress={() => startRest(Math.max(0, (restEnd - Date.now()) / 1000 - REST_STEP))}
                    style={styles.restButton}>
                    <Text style={styles.restButtonText}>−15</Text>
                  </PressableScale>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Dinlenmeyi 15 saniye uzat"
                    onPress={() => startRest((restEnd - Date.now()) / 1000 + REST_STEP)}
                    style={styles.restButton}>
                    <Text style={styles.restButtonText}>+15</Text>
                  </PressableScale>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Dinlenmeyi geç"
                    onPress={() => startRest(null)}
                    style={styles.restButton}>
                    <Ionicons name="play-skip-forward" size={16} color={colors.text} />
                  </PressableScale>
                </Glass>
              </Animated.View>
            )}
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

function parseNumber(text: string): number | null {
  const cleaned = text.replace(',', '.').trim();
  if (cleaned === '') return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

interface RowProps {
  index: number;
  set: LoggedSet;
  previous: LoggedSet | undefined;
  onWeight: (weight: number | null) => void;
  onReps: (reps: number) => void;
  onToggle: () => void;
}

/**
 * One line of the set table. Text is kept locally so "62," can be typed, but every valid
 * value is committed at once: tapping ✓ does not blur the field, so waiting for blur
 * would lose the weight.
 */
function SetRow({ index, set, previous, onWeight, onReps, onToggle }: RowProps) {
  const [weightText, setWeightText] = useState(set.weight === null ? '' : String(set.weight).replace('.', ','));
  const [repsText, setRepsText] = useState(String(set.reps));

  return (
    <Animated.View
      entering={FadeIn}
      layout={LinearTransition.springify()}
      style={[styles.row, set.done && styles.rowDone]}>
      <Text style={[styles.cell, styles.colSet, styles.setNo]}>{index + 1}</Text>
      <Text style={[styles.cell, styles.colPrev, styles.prev]} numberOfLines={1}>
        {previous ? `${previous.weight ?? '–'} × ${previous.reps}` : '–'}
      </Text>
      <TextInput
        value={weightText}
        onChangeText={(text) => {
          setWeightText(text);
          onWeight(parseNumber(text));
        }}
        keyboardType="decimal-pad"
        placeholder="–"
        placeholderTextColor={colors.muted}
        accessibilityLabel={`Set ${index + 1} kilo`}
        selectTextOnFocus
        style={[styles.input, styles.colKg]}
      />
      <TextInput
        value={repsText}
        onChangeText={(text) => {
          setRepsText(text);
          const reps = parseNumber(text);
          if (reps !== null && reps > 0) onReps(reps);
        }}
        // An emptied field snaps back to the last valid count.
        onBlur={() => setRepsText(String(set.reps))}
        keyboardType="number-pad"
        accessibilityLabel={`Set ${index + 1} tekrar`}
        selectTextOnFocus
        style={[styles.input, styles.colReps]}
      />
      <PressableScale
        accessibilityRole="checkbox"
        accessibilityState={{ checked: set.done }}
        accessibilityLabel={`Set ${index + 1} tamamlandı`}
        haptic="none"
        scaleTo={0.8}
        onPress={onToggle}
        style={[styles.check, styles.colDone, set.done && styles.checkOn]}>
        <Ionicons name="checkmark" size={18} color={set.done ? colors.background : colors.muted} />
      </PressableScale>
    </Animated.View>
  );
}

function Summary({ workout, onDone }: { workout: Workout; onDone: () => void }) {
  const minutes = Math.max(
    1,
    Math.round((new Date(workout.finishedAt ?? workout.startedAt).getTime() - new Date(workout.startedAt).getTime()) / 60000),
  );
  const load = tonnage(workout);
  return (
    <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.summary}>
      <View style={styles.trophy}>
        <Ionicons name="trophy" size={44} color={colors.warning} />
      </View>
      <Text style={styles.summaryTitle}>Antrenman tamam!</Text>
      <Text style={styles.summarySub}>{DAY_NAMES[workout.day]} · kaydedildi</Text>
      <View style={styles.summaryStats}>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryValue}>{doneSets(workout)}</Text>
          <Text style={styles.summaryLabel}>set</Text>
        </View>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryValue}>{minutes}</Text>
          <Text style={styles.summaryLabel}>dakika</Text>
        </View>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryValue}>{load >= 1000 ? `${(load / 1000).toFixed(1).replace('.', ',')} t` : `${load} kg`}</Text>
          <Text style={styles.summaryLabel}>toplam yük</Text>
        </View>
      </View>
      <Text style={styles.summaryNote}>Çalışan kasların toparlanma durumunu ana sayfadaki “Toparlanma” görünümünde takip edebilirsin.</Text>
      <PressableScale accessibilityRole="button" onPress={onDone} style={styles.summaryButton}>
        <Text style={styles.finishText}>Tamam</Text>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  headerText: { flex: 1 },
  title: { color: colors.text, fontSize: 18, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 13, fontVariant: ['tabular-nums'] },
  iconButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  finish: { backgroundColor: colors.accent, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 9 },
  finishText: { color: colors.background, fontWeight: '800', fontSize: 15 },
  progressTrack: { height: 3, marginHorizontal: 16, borderRadius: 2, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: 3, backgroundColor: colors.accent },
  notice: { color: colors.warning, fontSize: 13, paddingHorizontal: 16, paddingTop: 10 },
  confirm: { margin: 12, padding: 14, gap: 10, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  confirmText: { color: colors.text, fontSize: 14 },
  confirmRow: { flexDirection: 'row', gap: 8 },
  cancel: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 14, backgroundColor: colors.border },
  cancelText: { color: colors.text, fontWeight: '600' },
  go: { backgroundColor: colors.accent },
  stop: { backgroundColor: colors.danger },
  goText: { color: colors.background, fontWeight: '800' },
  list: { padding: 12, gap: 12, paddingBottom: 140 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 14, gap: 6 },
  exercise: { color: colors.text, fontSize: 16, fontWeight: '800' },
  best: { color: colors.warning, fontSize: 12 },
  tableHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  th: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  colSet: { width: 30, textAlign: 'center' },
  colPrev: { flex: 1.3 },
  colKg: { flex: 1 },
  colReps: { flex: 1 },
  colDone: { width: 38 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, borderRadius: 10 },
  rowDone: { backgroundColor: 'rgba(34, 197, 94, 0.14)' },
  cell: { color: colors.text, fontSize: 14 },
  setNo: { fontWeight: '800' },
  prev: { color: colors.muted, fontSize: 13 },
  input: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: colors.border,
    fontVariant: ['tabular-nums'],
  },
  check: { height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.border },
  checkOn: { backgroundColor: '#22c55e' },
  addSet: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 9, marginTop: 4, borderRadius: 12, backgroundColor: 'rgba(56, 189, 248, 0.1)' },
  addSetText: { color: colors.accent, fontWeight: '700', fontSize: 13 },
  restWrap: { position: 'absolute', left: 16, right: 16, bottom: 24 },
  rest: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 24 },
  restText: { flex: 1 },
  restLabel: { color: colors.muted, fontSize: 11 },
  restClock: { color: colors.text, fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  restButton: { minWidth: 44, height: 36, paddingHorizontal: 8, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.1)' },
  restButtonText: { color: colors.text, fontWeight: '700' },
  summary: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  trophy: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(249, 115, 22, 0.14)' },
  summaryTitle: { color: colors.text, fontSize: 26, fontWeight: '800', marginTop: 8 },
  summarySub: { color: colors.muted, fontSize: 14 },
  summaryStats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  summaryStat: { alignItems: 'center', minWidth: 90, paddingVertical: 12, borderRadius: 16, backgroundColor: colors.card },
  summaryValue: { color: colors.text, fontSize: 22, fontWeight: '800' },
  summaryLabel: { color: colors.muted, fontSize: 12 },
  summaryNote: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 12, lineHeight: 19 },
  summaryButton: { marginTop: 16, alignSelf: 'stretch', alignItems: 'center', paddingVertical: 15, borderRadius: 18, backgroundColor: colors.accent },
});
