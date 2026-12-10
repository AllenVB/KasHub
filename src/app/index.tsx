import { Link } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import AnatomyViewer from '../components/AnatomyViewer';
import { exercisesFor } from '../data/exercises';
import { MUSCLE_INFO } from '../data/muscleInfo';
import { MUSCLE_IDS, MUSCLE_LABELS, type MuscleId } from '../data/muscles';
import { DAY_SHORT } from '../domain/program';
import { TIERS, contributions, formatSets, tierFor, warningsFor, weeklyVolume } from '../domain/volume';
import { useProgram } from '../state/ProgramContext';
import { colors } from '../theme/colors';

export default function HomeScreen() {
  const { program, ready, error } = useProgram();
  const [selected, setSelected] = useState<MuscleId | null>(null);

  const weekly = useMemo(() => weeklyVolume(program), [program]);
  const warnings = useMemo(() => warningsFor(program), [program]);
  const muscleColors = useMemo(
    () => Object.fromEntries(MUSCLE_IDS.map((id) => [id, tierFor(weekly[id]).color])) as Record<MuscleId, string>,
    [weekly],
  );
  const select = useCallback(async (muscle: string | null) => {
    setSelected(MUSCLE_IDS.find((id) => id === muscle) ?? null);
  }, []);

  const isEmpty = ready && program.every((day) => day.length === 0);

  return (
    <View style={styles.screen}>
      <View style={styles.viewer}>
        <AnatomyViewer
          colors={muscleColors}
          sets={weekly}
          selected={selected}
          onSelect={select}
          dom={{ scrollEnabled: false, style: { flex: 1, backgroundColor: 'transparent' } }}
        />
      </View>

      <View style={styles.legend}>
        {TIERS.map((tier) => (
          <View key={tier.id} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: tier.color }]} />
            <Text style={styles.legendText}>
              {tier.label} ({tier.range})
            </Text>
          </View>
        ))}
      </View>

      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        {error && <Text style={[styles.card, styles.high, styles.text]}>{error}</Text>}

        {selected && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.title}>{MUSCLE_LABELS[selected]}</Text>
              <Pressable onPress={() => setSelected(null)} accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={12}>
                <Text style={styles.muted}>✕</Text>
              </Pressable>
            </View>
            <Text style={styles.latin}>{MUSCLE_INFO[selected].latin}</Text>
            <Text style={styles.text}>
              Haftada {formatSets(weekly[selected])} set · {tierFor(weekly[selected]).label}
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
          </View>
        )}

        {isEmpty && (
          <Text style={[styles.card, styles.muted]}>
            Kasların üzerine gel ya da dokun: adını ve ne işe yaradığını gör. Henüz program yok. “Program” sekmesinden hareket ekle, çalışan kasların burada boyansın.
          </Text>
        )}

        {warnings.map((warning) => (
          <Pressable
            key={warning.id}
            accessibilityRole="button"
            onPress={() => setSelected(warning.muscle)}
            style={[styles.card, warning.severity === 'high' ? styles.high : styles.medium]}>
            <Text style={styles.text}>⚠️ {warning.message}</Text>
          </Pressable>
        ))}

        {!isEmpty &&
          MUSCLE_IDS.filter((id) => weekly[id] > 0)
            .sort((a, b) => weekly[b] - weekly[a])
            .map((id) => (
              <Pressable key={id} accessibilityRole="button" onPress={() => setSelected(id)} style={styles.row}>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: muscleColors[id] }]} />
                  <Text style={styles.text}>{MUSCLE_LABELS[id]}</Text>
                </View>
                <Text style={styles.muted}>{formatSets(weekly[id])} set</Text>
              </Pressable>
            ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  viewer: { flex: 3, minHeight: 240 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { color: colors.muted, fontSize: 11 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  panel: { flex: 2, borderTopWidth: 1, borderTopColor: colors.border },
  panelContent: { padding: 12, gap: 8 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 12, gap: 4, borderWidth: 1, borderColor: colors.border },
  high: { borderColor: colors.danger },
  medium: { borderColor: colors.warning },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 2 },
  title: { color: colors.text, fontSize: 17, fontWeight: '700' },
  text: { color: colors.text, fontSize: 14 },
  muted: { color: colors.muted, fontSize: 13 },
  link: { color: colors.accent, fontSize: 14, marginTop: 4 },
  latin: { color: colors.muted, fontSize: 12, fontStyle: 'italic' },
  section: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 6 },
});
