import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabBarSpace } from '../../components/LiquidTabBar';
import AnatomyViewer from '../../components/AnatomyViewer';
import { Glass } from '../../components/Glass';
import { PressableScale } from '../../components/PressableScale';
import { Segmented } from '../../components/Segmented';
import { exercisesFor } from '../../data/exercises';
import { MUSCLE_INFO } from '../../data/muscleInfo';
import { MUSCLE_IDS, MUSCLE_LABELS, type MuscleId } from '../../data/muscles';
import { gapsIn, MIN_EFFECTIVE_SETS } from '../../domain/balance';
import { DAY_SHORT } from '../../domain/program';
import { TIERS, contributions, formatSets, tierFor, warningsFor, weeklyVolume } from '../../domain/volume';
import { NOT_TRAINED_COLOR, RECOVERY_BANDS, recoveryColor, recoveryLabel, recoveryOf } from '../../domain/workout';
import { useHistory } from '../../state/HistoryContext';
import { useProgram } from '../../state/ProgramContext';
import { haptic } from '../../lib/haptics';
import { enterFromBelow, layoutSpring } from '../../lib/motion';
import { colors } from '../../theme/colors';

export default function HomeScreen() {
  const space = useTabBarSpace();
  const { program, ready, error } = useProgram();
  const [selected, setSelected] = useState<MuscleId | null>(null);
  const insets = useSafeAreaInsets();
  const { history } = useHistory();
  const [mode, setMode] = useState(0);
  // Recovery is measured against the moment the view was opened or switched.
  const [now, setNow] = useState(() => Date.now());
  const recovery = useMemo(() => recoveryOf(history, new Date(now)), [history, now]);
  const gaps = useMemo(() => gapsIn(program), [program]);
  const showRecovery = mode === 1;

  const weekly = useMemo(() => weeklyVolume(program), [program]);
  const warnings = useMemo(() => warningsFor(program), [program]);
  const muscleColors = useMemo(
    () =>
      Object.fromEntries(
        MUSCLE_IDS.map((id) => [id, showRecovery ? recoveryColor(recovery[id]) : tierFor(weekly[id]).color]),
      ) as Record<MuscleId, string>,
    [weekly, recovery, showRecovery],
  );
  const select = useCallback(async (muscle: string | null) => {
    const next = MUSCLE_IDS.find((id) => id === muscle) ?? null;
    if (next) haptic.select();
    setSelected(next);
  }, []);

  const isEmpty = ready && program.every((day) => day.length === 0);
  const totalSets = MUSCLE_IDS.reduce((sum, id) => sum + weekly[id], 0);
  const trained = MUSCLE_IDS.filter((id) => weekly[id] > 0).length;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.viewer}>
        <AnatomyViewer
          colors={muscleColors}
          sets={weekly}
          selected={selected}
          onSelect={select}
          dom={{ scrollEnabled: false, style: { flex: 1, backgroundColor: 'transparent' } }}
        />
        <Animated.View entering={FadeInDown.duration(400)} pointerEvents="none" style={styles.titleWrap}>
          <Glass style={styles.titleGlass}>
            <Text style={styles.brand}>KasHub</Text>
            <Text style={styles.brandSub}>
              {isEmpty ? 'Haftalık kas haritan' : `${formatSets(totalSets)} set · ${trained} kas grubu`}
            </Text>
          </Glass>
        </Animated.View>
      </View>

      <View style={styles.modeBar}>
        <Segmented
          index={mode}
          onChange={(i) => {
            setMode(i);
            setNow(Date.now());
          }}
          segments={[
            { key: 'volume', label: 'Haftalık hacim' },
            { key: 'recovery', label: 'Toparlanma' },
          ]}
        />
      </View>
      <View style={styles.legend}>
        {showRecovery ? (
          <>
            {RECOVERY_BANDS.map((band) => (
              <View key={band.label} style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: band.color }]} />
                <Text style={styles.legendText}>{band.label}</Text>
              </View>
            ))}
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: NOT_TRAINED_COLOR }]} />
              <Text style={styles.legendText}>Son 3 gün yok</Text>
            </View>
          </>
        ) : (
          TIERS.map((tier) => (
            <View key={tier.id} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: tier.color }]} />
              <Text style={styles.legendText}>
                {tier.label} ({tier.range})
              </Text>
            </View>
          ))
        )}
        <Link href="/guide/about" asChild>
          <PressableScale accessibilityRole="link" haptic="select" style={styles.howLink}>
            <Ionicons name="information-circle-outline" size={14} color={colors.accent} />
            <Text style={styles.howText}>Nasıl hesaplanıyor?</Text>
          </PressableScale>
        </Link>
      </View>

      <ScrollView style={styles.panel} contentContainerStyle={[styles.panelContent, { paddingBottom: space }]}>
        {error && <Text style={[styles.card, styles.high, styles.text]}>{error}</Text>}

        {selected && (
          <Animated.View key={selected} entering={FadeInDown.springify().damping(18)} exiting={FadeOutDown.duration(160)} style={[styles.card, styles.selectedCard]}>
            <View style={styles.row}>
              <Text style={styles.title}>{MUSCLE_LABELS[selected]}</Text>
              <PressableScale onPress={() => setSelected(null)} accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={12} style={styles.close}>
                <Text style={styles.muted}>✕</Text>
              </PressableScale>
            </View>
            <Text style={styles.latin}>{MUSCLE_INFO[selected].latin}</Text>
            <Text style={styles.text}>
              Haftada {formatSets(weekly[selected])} set · {tierFor(weekly[selected]).label}
            </Text>
            <Text style={[styles.text, { color: recoveryColor(recovery[selected]) }]}>
              Toparlanma: {recoveryLabel(recovery[selected])}
              {recovery[selected] !== null ? ` (%${Math.round((recovery[selected] ?? 0) * 100)})` : ''}
            </Text>
            <Text style={styles.section}>Ne işe yarar?</Text>
            {MUSCLE_INFO[selected].functions.map((line) => (
              <Text key={line} style={styles.text}>
                • {line}
              </Text>
            ))}
            {MUSCLE_INFO[selected].note && <Text style={styles.muted}>{MUSCLE_INFO[selected].note}</Text>}
            <Text style={styles.section}>Çalıştıran hareketler</Text>
            <Text style={styles.text}>{exercisesFor(selected).primary.map((e) => e.name).join(', ') || 'Ana hareket yok'}</Text>
            {exercisesFor(selected).secondary.length > 0 && (
              <Text style={styles.muted}>Yardımcı olarak: {exercisesFor(selected).secondary.map((e) => e.name).join(', ')}</Text>
            )}
            <Link href={{ pathname: '/guide/muscle/[id]', params: { id: selected } }} asChild>
              <Pressable accessibilityRole="link">
                <Text style={styles.link}>Rehberde ayrıntılı oku →</Text>
              </Pressable>
            </Link>
            {contributions(program, selected).length > 0 && <Text style={styles.section}>Programındaki katkısı</Text>}
            {contributions(program, selected).map((item, i) => (
              <Text key={i} style={styles.muted}>
                {DAY_SHORT[item.day]} · {item.name}: {formatSets(item.sets)} set
              </Text>
            ))}
          </Animated.View>
        )}

        {isEmpty && (
          <Animated.Text entering={FadeIn.delay(200)} style={[styles.card, styles.muted]}>
            Kasların üzerine gel ya da dokun: adını ve ne işe yaradığını gör. Henüz program yok. “Program” sekmesinden hareket ekle, çalışan kasların burada boyansın.
          </Animated.Text>
        )}

        {warnings.map((warning) => (
          <PressableScale
            key={warning.id}
            accessibilityRole="button"
            haptic="select"
            onPress={() => setSelected(warning.muscle)}
            style={[styles.card, warning.severity === 'high' ? styles.high : styles.medium]}>
            <Text style={styles.text}>⚠️ {warning.message}</Text>
          </PressableScale>
        ))}

        {gaps.length > 0 && (
          <Animated.View entering={FadeIn} layout={layoutSpring} style={[styles.card, styles.gapCard]}>
            <View style={styles.legendItem}>
              <Ionicons name="pulse-outline" size={18} color={colors.accent} />
              <Text style={styles.title}>Eksik kalan kaslar</Text>
            </View>
            <Text style={styles.muted}>
              Haftada {MIN_EFFECTIVE_SETS} setin altında. Kas gelişimi için genelde en az bu kadar gerekir.
            </Text>
            {gaps.slice(0, 6).map((gap) => (
              <PressableScale
                key={gap.muscle}
                accessibilityRole="button"
                haptic="select"
                scaleTo={0.98}
                onPress={() => setSelected(gap.muscle)}
                style={styles.gapRow}>
                <View style={[styles.dot, { backgroundColor: tierFor(gap.sets).color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.gapName}>{MUSCLE_LABELS[gap.muscle]}</Text>
                  {gap.suggestion && <Text style={styles.gapHint}>Öneri: {gap.suggestion.name}</Text>}
                </View>
                <Text style={styles.gapSets}>{formatSets(gap.sets)} set</Text>
              </PressableScale>
            ))}
            {gaps.length > 6 && <Text style={styles.muted}>+{gaps.length - 6} kas daha</Text>}
          </Animated.View>
        )}

        {!isEmpty &&
          MUSCLE_IDS.filter((id) => weekly[id] > 0)
            .sort((a, b) => weekly[b] - weekly[a])
            .map((id, index) => (
              <Animated.View key={id} entering={enterFromBelow(index)} exiting={FadeOut} layout={layoutSpring}>
              <PressableScale accessibilityRole="button" haptic="select" scaleTo={0.98} onPress={() => setSelected(id)} style={styles.row}>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: tierFor(weekly[id]).color }]} />
                  <Text style={styles.text}>{MUSCLE_LABELS[id]}</Text>
                </View>
                <Text style={styles.muted}>{formatSets(weekly[id])} set</Text>
              </PressableScale>
              </Animated.View>
            ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  viewer: { flex: 3, minHeight: 240 },
  titleWrap: { position: 'absolute', left: 12, top: 10 },
  titleGlass: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  brand: { color: colors.text, fontSize: 20, fontWeight: '800', letterSpacing: 0.3 },
  brandSub: { color: colors.muted, fontSize: 12 },
  selectedCard: { borderColor: colors.accent },
  close: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.border },
  gapCard: { gap: 6, borderColor: 'rgba(56, 189, 248, 0.45)' },
  modeBar: { paddingHorizontal: 16, paddingTop: 6 },
  gapRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  gapSets: { color: colors.muted, fontSize: 12, minWidth: 52, textAlign: 'right' },
  gapName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  gapHint: { color: colors.muted, fontSize: 12 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { color: colors.muted, fontSize: 11 },
  howLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  howText: { color: colors.accent, fontSize: 11, fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  panel: { flex: 2, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  panelContent: { padding: 12, gap: 8, paddingBottom: 24 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 14, gap: 4, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  high: { borderColor: colors.danger },
  medium: { borderColor: colors.warning },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 4 },
  title: { color: colors.text, fontSize: 17, fontWeight: '700' },
  text: { color: colors.text, fontSize: 14 },
  muted: { color: colors.muted, fontSize: 13 },
  link: { color: colors.accent, fontSize: 14, marginTop: 4 },
  latin: { color: colors.muted, fontSize: 12, fontStyle: 'italic' },
  section: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 6 },
});
