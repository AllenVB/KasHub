import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';

import { ExerciseCard } from '../../components/ExerciseCard';
import { ExercisePicker } from '../../components/ExercisePicker';
import { useTabBarSpace } from '../../components/LiquidTabBar';
import { PressableScale } from '../../components/PressableScale';
import { Segmented } from '../../components/Segmented';
import { TemplatePicker } from '../../components/TemplatePicker';
import { WorkoutSession } from '../../components/WorkoutSession';
import { EXERCISE_BY_ID } from '../../data/exercises';
import { MUSCLE_IDS, MUSCLE_LABELS } from '../../data/muscles';
import {
  DAY_NAMES,
  DAY_SHORT,
  addEntry,
  clearDay,
  copyDay,
  makeId,
  programFromTemplate,
  removeEntry,
  updateEntry,
} from '../../domain/program';
import { summarizeDay } from '../../domain/session';
import { doneSets, startWorkout, tonnage, type Workout } from '../../domain/workout';
import { formatSets, tierFor, volumeOf, warningsFor, weeklyVolume } from '../../domain/volume';
import { haptic } from '../../lib/haptics';
import { layoutSpring } from '../../lib/motion';
import { useHistory } from '../../state/HistoryContext';
import { useProgram } from '../../state/ProgramContext';
import { colors } from '../../theme/colors';

type Tool = 'copy' | 'clear' | null;

export default function ProgramScreen() {
  const space = useTabBarSpace();
  const { program, ready, error, change } = useProgram();
  const [day, setDay] = useState(0);
  const [picking, setPicking] = useState(false);
  const [templates, setTemplates] = useState(false);
  const [tool, setTool] = useState<Tool>(null);
  const [copiedTo, setCopiedTo] = useState<number | null>(null);
  const { history, save, remove } = useHistory();
  const [session, setSession] = useState<Workout | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const recent = history.slice(-5).reverse();

  const entries = program[day];
  const today = useMemo(() => volumeOf(entries), [entries]);
  const weekly = useMemo(() => weeklyVolume(program), [program]);
  const warnings = useMemo(() => warningsFor(program), [program]);
  const summary = summarizeDay(entries);
  const worked = MUSCLE_IDS.filter((id) => today[id] > 0).sort((a, b) => today[b] - today[a]);
  const dayWarnings = warnings.filter((w) => today[w.muscle] > 0);
  const hasProgram = program.some((d) => d.length > 0);

  const chooseDay = (i: number) => {
    setDay(i);
    setTool(null);
    setCopiedTo(null);
  };
  const toggleTool = (next: Tool) => {
    setTool((current) => (current === next ? null : next));
    setCopiedTo(null);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.content, { paddingBottom: space }]}
        stickyHeaderIndices={[0]}>
        <View style={styles.sticky}>
          <Segmented
            index={day}
            onChange={chooseDay}
            segments={DAY_SHORT.map((label, i) => ({
              key: label,
              label,
              detail: program[i].length ? String(program[i].length) : '·',
              accessibilityLabel: `${DAY_NAMES[i]}, ${program[i].length} hareket`,
            }))}
          />
        </View>

        {/* Re-keyed per day so switching days cross-fades the whole plan. */}
        <Animated.View key={day} entering={FadeIn.duration(220)} style={styles.body}>
          {error && <Text style={styles.error}>{error}</Text>}

          <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.hero}>
            <View style={styles.heroGlow} />
            <Text style={styles.heroDay}>{DAY_NAMES[day]}</Text>
            <Text style={styles.heroSub}>{entries.length === 0 ? 'Dinlenme günü' : 'Antrenman günü'}</Text>
            <View style={styles.stats}>
              <Stat icon="barbell-outline" value={String(summary.exercises)} label="hareket" />
              <Stat icon="layers-outline" value={String(summary.sets)} label="set" />
              <Stat icon="time-outline" value={summary.minutes ? `~${summary.minutes}` : '0'} label="dakika" />
            </View>
            {entries.length > 0 && (
              <PressableScale
                accessibilityRole="button"
                haptic="none"
                onPress={() => {
                  haptic.success();
                  setSession(startWorkout(entries, day, history, new Date(), makeId()));
                }}
                style={styles.start}>
                <Ionicons name="play" size={18} color={colors.background} />
                <Text style={styles.startText}>Antrenmana başla</Text>
              </PressableScale>
            )}
            {worked.length > 0 && (
              <View style={styles.muscles}>
                {worked.map((id) => {
                  const color = tierFor(weekly[id]).color;
                  return (
                    <Animated.View
                      key={id}
                      entering={FadeIn}
                      exiting={FadeOut}
                      layout={layoutSpring}
                      accessibilityLabel={`${MUSCLE_LABELS[id]}: bugün ${formatSets(today[id])}, haftada ${formatSets(weekly[id])} set`}
                      style={[styles.muscleChip, { borderColor: color }]}>
                      <View style={[styles.dot, { backgroundColor: color }]} />
                      <Text style={styles.muscleText}>{MUSCLE_LABELS[id]}</Text>
                      <Text style={styles.muscleSets}>{formatSets(today[id])}</Text>
                    </Animated.View>
                  );
                })}
              </View>
            )}
          </Animated.View>

          {dayWarnings.map((warning) => (
            <Animated.View
              key={warning.id}
              entering={FadeIn}
              exiting={FadeOut}
              layout={layoutSpring}
              style={[styles.warning, warning.severity === 'high' && styles.high]}>
              <Ionicons
                name="warning-outline"
                size={18}
                color={warning.severity === 'high' ? colors.danger : colors.warning}
              />
              <Text style={styles.warningText}>{warning.message}</Text>
            </Animated.View>
          ))}

          {ready && entries.length === 0 && (
            <Animated.View entering={FadeIn.delay(120)} style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="barbell-outline" size={34} color={colors.accent} />
              </View>
              <Text style={styles.emptyTitle}>Bu gün boş</Text>
              <Text style={styles.emptyText}>
                Hareket ekle ya da hazır bir programla başla. Eklediğin her hareketin çalıştırdığı kaslar ana sayfada boyanır.
              </Text>
            </Animated.View>
          )}

          {entries.map((entry, index) => {
            const exercise = EXERCISE_BY_ID.get(entry.exerciseId);
            const main = exercise?.primary[0];
            return (
              <ExerciseCard
                key={entry.id}
                entry={entry}
                exercise={exercise}
                position={index + 1}
                accent={main ? tierFor(weekly[main]).color : colors.accent}
                onChange={(sets, reps) => change((p) => updateEntry(p, day, entry.id, sets, reps))}
                onRemove={() => change((p) => removeEntry(p, day, entry.id))}
              />
            );
          })}

          <Animated.View layout={layoutSpring} style={styles.actions}>
            <PressableScale
              accessibilityRole="button"
              disabled={!ready}
              style={styles.primary}
              onPress={() => setPicking(true)}>
              <Ionicons name="add" size={22} color={colors.background} />
              <Text style={styles.primaryText}>Hareket ekle</Text>
            </PressableScale>

            <View style={styles.toolRow}>
              <ToolChip icon="sparkles-outline" label="Hazır program" onPress={() => setTemplates(true)} />
              {entries.length > 0 && (
                <>
                  <ToolChip icon="copy-outline" label="Kopyala" active={tool === 'copy'} onPress={() => toggleTool('copy')} />
                  <ToolChip
                    icon="trash-outline"
                    label="Temizle"
                    danger
                    active={tool === 'clear'}
                    onPress={() => toggleTool('clear')}
                  />
                </>
              )}
            </View>

            {tool === 'copy' && entries.length > 0 && (
              <Animated.View entering={FadeInDown.duration(200)} exiting={FadeOut.duration(120)} style={styles.panel}>
                <Text style={styles.panelText}>
                  {copiedTo === null
                    ? `${DAY_NAMES[day]} hareketlerini hangi güne ekleyelim?`
                    : `${DAY_NAMES[copiedTo]} gününe eklendi.`}
                </Text>
                <View style={styles.dayChips}>
                  {DAY_SHORT.map((label, i) =>
                    i === day ? null : (
                      <PressableScale
                        key={label}
                        accessibilityRole="button"
                        accessibilityLabel={`${DAY_NAMES[i]} gününe kopyala`}
                        haptic="none"
                        scaleTo={0.88}
                        style={[styles.dayChip, copiedTo === i && styles.dayChipDone]}
                        onPress={() => {
                          haptic.success();
                          change((p) => copyDay(p, day, i));
                          setCopiedTo(i);
                        }}>
                        <Text style={styles.dayChipText}>{label}</Text>
                      </PressableScale>
                    ),
                  )}
                </View>
              </Animated.View>
            )}

            {tool === 'clear' && entries.length > 0 && (
              <Animated.View
                entering={FadeInDown.duration(200)}
                exiting={FadeOut.duration(120)}
                style={[styles.panel, styles.dangerPanel]}>
                <Text style={styles.panelText}>{DAY_NAMES[day]} günündeki {entries.length} hareket silinsin mi?</Text>
                <View style={styles.confirmRow}>
                  <PressableScale accessibilityRole="button" onPress={() => setTool(null)} style={styles.cancel}>
                    <Text style={styles.cancelText}>Vazgeç</Text>
                  </PressableScale>
                  <PressableScale
                    accessibilityRole="button"
                    haptic="none"
                    style={styles.confirm}
                    onPress={() => {
                      haptic.warning();
                      change((p) => clearDay(p, day));
                      setTool(null);
                    }}>
                    <Text style={styles.confirmText}>Evet, sil</Text>
                  </PressableScale>
                </View>
              </Animated.View>
            )}
          </Animated.View>
          {recent.length > 0 && (
            <Animated.View layout={layoutSpring} style={styles.history}>
              <Text style={styles.historyTitle}>Son antrenmanlar</Text>
              {recent.map((w) => {
                const date = new Date(w.finishedAt ?? w.startedAt);
                const load = tonnage(w);
                return (
                  <Animated.View key={w.id} entering={FadeIn} exiting={FadeOut} layout={layoutSpring} style={styles.historyRow}>
                    <View style={styles.historyIcon}>
                      <Ionicons name="checkmark-done" size={16} color="#22c55e" />
                    </View>
                    <View style={styles.historyText}>
                      <Text style={styles.historyName}>
                        {DAY_NAMES[w.day]} · {date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {w.exercises.length} hareket · {doneSets(w)} set{load > 0 ? ` · ${load} kg` : ''}
                      </Text>
                    </View>
                    <PressableScale
                      accessibilityRole="button"
                      accessibilityLabel={deleting === w.id ? 'Silmeyi onayla' : 'Antrenmanı sil'}
                      haptic="none"
                      onPress={() => {
                        if (deleting === w.id) {
                          haptic.warning();
                          remove(w.id);
                          setDeleting(null);
                        } else {
                          haptic.tap();
                          setDeleting(w.id);
                        }
                      }}
                      style={[styles.historyDelete, deleting === w.id && styles.historyDeleteOn]}>
                      {deleting === w.id ? (
                        <Text style={styles.historyDeleteText}>Sil?</Text>
                      ) : (
                        <Ionicons name="trash-outline" size={15} color={colors.muted} />
                      )}
                    </PressableScale>
                  </Animated.View>
                );
              })}
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>

      <WorkoutSession
        workout={session}
        history={history}
        onChange={setSession}
        onFinish={(w) => {
          save(w);
          setSession(null);
        }}
        onDiscard={() => setSession(null)}
      />

      <ExercisePicker
        visible={picking}
        dayName={DAY_NAMES[day]}
        onClose={() => setPicking(false)}
        onAdd={(exercise, sets, reps) => {
          change((p) => addEntry(p, day, { id: makeId(), exerciseId: exercise.id, sets, reps }));
        }}
      />

      <TemplatePicker
        visible={templates}
        hasProgram={hasProgram}
        onClose={() => setTemplates(false)}
        onApply={(template) => change(() => programFromTemplate(template))}
      />
    </View>
  );
}

type IconName = keyof typeof Ionicons.glyphMap;

function Stat({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={16} color={colors.accent} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ToolChip({
  icon,
  label,
  onPress,
  active = false,
  danger = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
  danger?: boolean;
}) {
  const tint = danger ? colors.danger : colors.accent;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ expanded: active }}
      haptic="select"
      scaleTo={0.92}
      onPress={onPress}
      style={[styles.tool, active && { borderColor: tint, backgroundColor: `${tint}22` }]}>
      <Ionicons name={icon} size={16} color={tint} />
      <Text style={[styles.toolText, { color: tint }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 12, gap: 12 },
  sticky: { paddingBottom: 4 },
  body: { gap: 12 },
  error: { color: colors.danger },

  hero: {
    borderRadius: 24,
    padding: 18,
    gap: 4,
    overflow: 'hidden',
    backgroundColor: '#10223a',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  // A soft accent light in the corner gives the card depth without a gradient library.
  heroGlow: {
    position: 'absolute',
    right: -60,
    top: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
  },
  start: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: '#22c55e',
  },
  startText: { color: colors.background, fontSize: 15, fontWeight: '800' },
  history: { gap: 8, marginTop: 6 },
  historyTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, backgroundColor: colors.card },
  historyIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(34, 197, 94, 0.14)' },
  historyText: { flex: 1 },
  historyName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  historyMeta: { color: colors.muted, fontSize: 12 },
  historyDelete: { minWidth: 34, height: 30, paddingHorizontal: 8, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.border },
  historyDeleteOn: { backgroundColor: colors.danger },
  historyDeleteText: { color: colors.text, fontSize: 12, fontWeight: '800' },
  heroDay: { color: colors.text, fontSize: 26, fontWeight: '800', letterSpacing: 0.2 },
  heroSub: { color: colors.muted, fontSize: 13 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 12 },
  stat: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(11, 15, 23, 0.45)',
  },
  statValue: { color: colors.text, fontSize: 20, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 11 },
  muscles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  muscleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: 'rgba(11, 15, 23, 0.35)',
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  muscleText: { color: colors.text, fontSize: 12 },
  muscleSets: { color: colors.muted, fontSize: 12, fontWeight: '700' },

  warning: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: colors.warning,
    backgroundColor: 'rgba(249, 115, 22, 0.08)',
    borderRadius: 16,
    padding: 12,
  },
  high: { borderColor: colors.danger, backgroundColor: 'rgba(239, 68, 68, 0.08)' },
  warningText: { flex: 1, color: colors.text, fontSize: 13, lineHeight: 19 },

  empty: { alignItems: 'center', gap: 8, paddingVertical: 24, paddingHorizontal: 16 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  emptyText: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center' },

  actions: { gap: 10 },
  primary: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 18,
    paddingVertical: 15,
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  primaryText: { color: colors.background, fontWeight: '800', fontSize: 16 },
  toolRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tool: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  toolText: { fontSize: 13, fontWeight: '700' },
  panel: {
    gap: 10,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.accent,
  },
  dangerPanel: { borderColor: colors.danger },
  panelText: { color: colors.text, fontSize: 14 },
  dayChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, backgroundColor: colors.border },
  dayChipDone: { backgroundColor: 'rgba(34, 197, 94, 0.3)' },
  dayChipText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  confirmRow: { flexDirection: 'row', gap: 8 },
  cancel: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 14, backgroundColor: colors.border },
  cancelText: { color: colors.text, fontWeight: '600' },
  confirm: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 14, backgroundColor: colors.danger },
  confirmText: { color: colors.text, fontWeight: '700' },
});
