import { useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CATEGORIES, EXERCISES, type Category, type Exercise } from '../data/exercises';
import { MUSCLE_LABELS } from '../data/muscles';
import { REP_LIMITS, SET_LIMITS } from '../domain/program';
import { colors } from '../theme/colors';
import { Stepper } from './Stepper';

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (exercise: Exercise, sets: number, reps: number) => void;
}

export function ExercisePicker({ visible, onClose, onAdd }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [chosen, setChosen] = useState<Exercise | null>(null);
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);

  const needle = query.trim().toLocaleLowerCase('en');
  const matches = EXERCISES.filter(
    (e) => (!category || e.category === category) && e.name.toLocaleLowerCase('en').includes(needle),
  );

  const close = () => {
    setChosen(null);
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title}>{chosen ? chosen.name : 'Hareket seç'}</Text>
          <Pressable onPress={close} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.link}>Kapat</Text>
          </Pressable>
        </View>

        {chosen ? (
          <View style={styles.detail}>
            <Text style={styles.text}>Ana kas: {chosen.primary.map((m) => MUSCLE_LABELS[m]).join(', ')}</Text>
            {chosen.secondary.length > 0 && (
              <Text style={styles.muted}>Yardımcı: {chosen.secondary.map((m) => MUSCLE_LABELS[m]).join(', ')}</Text>
            )}
            <Stepper label="Set" value={sets} limits={SET_LIMITS} onChange={setSets} />
            <Stepper label="Tekrar" value={reps} limits={REP_LIMITS} onChange={setReps} />
            <Pressable
              accessibilityRole="button"
              style={styles.primary}
              onPress={() => {
                onAdd(chosen, sets, reps);
                close();
              }}>
              <Text style={styles.primaryText}>Programa ekle</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setChosen(null)}>
              <Text style={styles.link}>← Listeye dön</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Hareket ara"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Hareket ara"
              style={styles.search}
            />
            <ScrollView horizontal style={styles.chipRow} contentContainerStyle={styles.chips}>
              {[null, ...CATEGORIES].map((item) => (
                <Pressable
                  key={item ?? 'all'}
                  accessibilityRole="button"
                  onPress={() => setCategory(item)}
                  style={[styles.chip, category === item && styles.chipActive]}>
                  <Text style={styles.text}>{item ?? 'Tümü'}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <FlatList
              data={matches}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={styles.empty}>Hareket bulunamadı.</Text>}
              renderItem={({ item }) => (
                <Pressable accessibilityRole="button" onPress={() => setChosen(item)} style={styles.item}>
                  <Text style={styles.text}>{item.name}</Text>
                  <Text style={styles.muted}>{item.primary.map((m) => MUSCLE_LABELS[m]).join(', ')}</Text>
                </Pressable>
              )}
            />
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', flex: 1 },
  link: { color: colors.accent, fontSize: 15 },
  detail: { padding: 16, gap: 16 },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 13 },
  primary: { backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: 'center' },
  primaryText: { color: colors.background, fontWeight: '700', fontSize: 15 },
  search: { marginHorizontal: 16, backgroundColor: colors.card, color: colors.text, borderRadius: 10, padding: 12 },
  chipRow: { flexGrow: 0, flexShrink: 0 },
  chips: { padding: 12, gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.card },
  chipActive: { backgroundColor: colors.border, borderWidth: 1, borderColor: colors.accent },
  item: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  empty: { color: colors.muted, textAlign: 'center', padding: 24 },
});
