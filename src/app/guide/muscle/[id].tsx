import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';

import { useTabBarSpace } from '../../../components/LiquidTabBar';
import map from '../../../../assets/anatomy/full-body-map.json';
import { guide } from '../../../components/guideStyles';
import { exercisesFor } from '../../../data/exercises';
import { MUSCLE_INFO } from '../../../data/muscleInfo';
import { MODEL_KEY_TO_MUSCLE, MUSCLE_IDS, MUSCLE_LABELS } from '../../../data/muscles';
import { formatSets, tierFor, weeklyVolume } from '../../../domain/volume';
import { useProgram } from '../../../state/ProgramContext';

export default function MuscleScreen() {
  const space = useTabBarSpace();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { program } = useProgram();
  const muscle = MUSCLE_IDS.find((m) => m === id);

  if (!muscle) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[guide.content, { paddingBottom: space }]}>
        <Text style={guide.text}>Kas bulunamadı.</Text>
      </ScrollView>
    );
  }

  const info = MUSCLE_INFO[muscle];
  const sets = weeklyVolume(program)[muscle];
  const { primary, secondary } = exercisesFor(muscle);
  // Distinct anatomical parts in the 3D model that belong to this group.
  const parts = [...new Set(map.muscles.filter((m) => MODEL_KEY_TO_MUSCLE[m.key] === muscle).map((m) => m.label))];

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[guide.content, { paddingBottom: space }]}>
      <Stack.Screen options={{ title: MUSCLE_LABELS[muscle] }} />
      <Text style={guide.title}>{MUSCLE_LABELS[muscle]}</Text>
      <Text style={guide.latin}>{info.latin}</Text>
      <Text style={guide.muted}>
        Programında haftada {formatSets(sets)} set · {tierFor(sets).label}
      </Text>

      <Text style={guide.section}>Ne işe yarar?</Text>
      {info.functions.map((line) => (
        <Text key={line} style={guide.text}>
          • {line}
        </Text>
      ))}
      {info.note && <Text style={[guide.card, guide.text]}>{info.note}</Text>}

      <Text style={guide.section}>Ana hareketler</Text>
      <Text style={guide.text}>{primary.map((e) => e.name).join(', ')}</Text>
      {secondary.length > 0 && (
        <>
          <Text style={guide.section}>Yardımcı olarak çalıştığı hareketler</Text>
          <Text style={guide.muted}>{secondary.map((e) => e.name).join(', ')}</Text>
        </>
      )}

      <Text style={guide.section}>3D modeldeki parçalar</Text>
      <Text style={guide.latin}>{parts.join(' · ')}</Text>

      <Link href="/guide" asChild>
        <Pressable accessibilityRole="link">
          <Text style={[guide.link, { marginTop: 12 }]}>← Rehbere dön</Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}
