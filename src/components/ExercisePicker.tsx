import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CATEGORIES, searchExercises, type Category, type Exercise } from '../data/exercises';
import { MUSCLE_LABELS } from '../data/muscles';
import { REP_LIMITS, SET_LIMITS } from '../domain/program';
import { haptic } from '../lib/haptics';
import { colors } from '../theme/colors';
import { PressableScale } from './PressableScale';
import { Stepper } from './Stepper';
import { WorkedMuscles } from './WorkedMuscles';

interface Props {
  visible: boolean;
  /** Day the exercise is added to, shown in the header and the add button. */
  dayName: string;
  onClose: () => void;
  onAdd: (exercise: Exercise, sets: number, reps: number) => void;
}

/** Each category gets its own tint so the list scans quickly. */
const CATEGORY_TINT: Record<Category, string> = {
  Göğüs: '#38bdf8',
  Sırt: '#a78bfa',
  Omuz: '#f472b6',
  Kol: '#fbbf24',
  Bacak: '#34d399',
  Karın: '#fb923c',
};

/** Common set × rep schemes; any 5–30 rep range builds muscle near failure, heavier builds more strength. */
const PRESETS: { sets: number; reps: number; label: string }[] = [
  { sets: 4, reps: 6, label: 'Ağır' },
  { sets: 3, reps: 8, label: 'Klasik' },
  { sets: 3, reps: 10, label: 'Klasik' },
  { sets: 3, reps: 12, label: 'Orta' },
  { sets: 2, reps: 15, label: 'Hafif' },
];

export function ExercisePicker({ visible, dayName, onClose, onAdd }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [chosen, setChosen] = useState<Exercise | null>(null);
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);

  const matches = searchExercises(query, category);

  const close = () => {
    setChosen(null);
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          {chosen ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Listeye dön"
              onPress={() => setChosen(null)}
              style={styles.iconButton}>
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </PressableScale>
          ) : null}
          <View style={styles.headerText}>
            <Text style={styles.title} numberOfLines={1}>
              {chosen ? chosen.name : 'Hareket seç'}
            </Text>
            <Text style={styles.subtitle}>{dayName} gününe ekleniyor</Text>
          </View>
          <PressableScale accessibilityRole="button" accessibilityLabel="Kapat" onPress={close} style={styles.iconButton}>
            <Ionicons name="close" size={20} color={colors.text} />
          </PressableScale>
        </View>

        {chosen ? (
          <Animated.ScrollView entering={FadeInDown.springify().damping(18)} contentContainerStyle={styles.detail}>
            <View style={[styles.hero, { borderColor: CATEGORY_TINT[chosen.category] }]}>
              <View style={[styles.avatarLarge, { backgroundColor: `${CATEGORY_TINT[chosen.category]}26` }]}>
                <Ionicons name="barbell" size={30} color={CATEGORY_TINT[chosen.category]} />
              </View>
              <Text style={styles.heroCategory}>{chosen.category}</Text>
              <View style={styles.muscleRow}>
                {chosen.primary.map((m) => (
                  <View key={m} style={[styles.muscleChip, styles.musclePrimary]}>
                    <Text style={styles.musclePrimaryText}>{MUSCLE_LABELS[m]}</Text>
                  </View>
                ))}
                {chosen.secondary.map((m) => (
                  <View key={m} style={styles.muscleChip}>
                    <Text style={styles.muscleText}>{MUSCLE_LABELS[m]}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.legend}>Mavi: ana kas (1 set) · gri: yardımcı (yarım set)</Text>
            </View>

            <Text style={styles.section}>Hızlı seçim</Text>
            <View style={styles.presets}>
              {PRESETS.map((p) => {
                const on = p.sets === sets && p.reps === reps;
                return (
                  <PressableScale
                    key={`${p.sets}x${p.reps}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    haptic="select"
                    scaleTo={0.92}
                    onPress={() => {
                      setSets(p.sets);
                      setReps(p.reps);
                    }}
                    style={[styles.preset, on && styles.presetOn]}>
                    <Text style={[styles.presetValue, on && styles.presetValueOn]}>
                      {p.sets}×{p.reps}
                    </Text>
                    <Text style={styles.presetLabel}>{p.label}</Text>
                  </PressableScale>
                );
              })}
            </View>

            <Text style={styles.section}>Ya da kendin ayarla</Text>
            <View style={styles.steppers}>
              <Stepper label="Set" value={sets} limits={SET_LIMITS} onChange={setSets} />
              <Stepper label="Tekrar" value={reps} limits={REP_LIMITS} onChange={setReps} />
            </View>

            <PressableScale
              accessibilityRole="button"
              style={styles.primary}
              haptic="none"
              onPress={() => {
                haptic.success();
                onAdd(chosen, sets, reps);
                close();
              }}>
              <Ionicons name="add-circle" size={22} color={colors.background} />
              <Text style={styles.primaryText}>
                Ekle · {sets} × {reps}
              </Text>
            </PressableScale>
          </Animated.ScrollView>
        ) : (
          <Animated.View entering={FadeIn.duration(180)} style={styles.listScreen}>
            <View style={styles.search}>
              <Ionicons name="search" size={18} color={colors.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Hareket ara"
                placeholderTextColor={colors.muted}
                accessibilityLabel="Hareket ara"
                style={styles.searchInput}
              />
              {query.length > 0 && (
                <PressableScale accessibilityRole="button" accessibilityLabel="Aramayı temizle" onPress={() => setQuery('')}>
                  <Ionicons name="close-circle" size={18} color={colors.muted} />
                </PressableScale>
              )}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chips}>
              {[null, ...CATEGORIES].map((item) => {
                const on = category === item;
                const tint = item ? CATEGORY_TINT[item] : colors.accent;
                return (
                  <PressableScale
                    key={item ?? 'all'}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    haptic="select"
                    scaleTo={0.92}
                    onPress={() => setCategory(item)}
                    style={[styles.chip, on && { backgroundColor: tint, borderColor: tint }]}>
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>{item ?? 'Tümü'}</Text>
                  </PressableScale>
                );
              })}
            </ScrollView>
            <FlatList
              data={matches}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.list}
              ListEmptyComponent={<Text style={styles.empty}>Hareket bulunamadı.</Text>}
              renderItem={({ item }) => (
                <PressableScale
                  accessibilityRole="button"
                  haptic="select"
                  scaleTo={0.98}
                  onPress={() => setChosen(item)}
                  style={styles.item}>
                  <View style={[styles.avatar, { backgroundColor: `${CATEGORY_TINT[item.category]}22` }]}>
                    <Ionicons name="barbell-outline" size={20} color={CATEGORY_TINT[item.category]} />
                  </View>
                  <View style={styles.itemText}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <WorkedMuscles exercise={item} />
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                </PressableScale>
              )}
            />
          </Animated.View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, paddingBottom: 10 },
  headerText: { flex: 1 },
  title: { color: colors.text, fontSize: 20, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 1 },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },

  listScreen: { flex: 1 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, paddingVertical: 11 },
  chipRow: { flexGrow: 0, flexShrink: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  chipTextOn: { color: colors.background },
  list: { paddingHorizontal: 12, paddingBottom: 24, gap: 6 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  avatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  itemText: { flex: 1, gap: 2 },
  itemName: { color: colors.text, fontSize: 15, fontWeight: '700' },
  empty: { color: colors.muted, textAlign: 'center', padding: 24 },

  detail: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: {
    alignItems: 'center',
    gap: 8,
    padding: 18,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.card,
  },
  avatarLarge: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  heroCategory: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  muscleRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  muscleChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, backgroundColor: colors.border },
  musclePrimary: { backgroundColor: 'rgba(56, 189, 248, 0.2)' },
  musclePrimaryText: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  muscleText: { color: colors.muted, fontSize: 12 },
  legend: { color: colors.muted, fontSize: 11 },
  section: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 4 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  preset: {
    minWidth: 62,
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presetOn: { borderColor: colors.accent, backgroundColor: 'rgba(56, 189, 248, 0.15)' },
  presetValue: { color: colors.text, fontSize: 16, fontWeight: '800' },
  presetValueOn: { color: colors.accent },
  presetLabel: { color: colors.muted, fontSize: 10, marginTop: 1 },
  steppers: { gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.card },
  primary: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    backgroundColor: colors.accent,
    borderRadius: 18,
    paddingVertical: 15,
  },
  primaryText: { color: colors.background, fontWeight: '800', fontSize: 16 },
});
