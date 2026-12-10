import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, Text } from 'react-native';

import { guide } from '../../../components/guideStyles';
import { ANATOMY_BASICS } from '../../../data/muscleInfo';

const OPENSTAX = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/10-introduction';

export default function BasicsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = ANATOMY_BASICS.find((t) => t.id === id);

  if (!topic) {
    return (
      <ScrollView contentContainerStyle={guide.content}>
        <Text style={guide.text}>Konu bulunamadı.</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={guide.content}>
      <Stack.Screen options={{ title: topic.title }} />
      <Text style={guide.title}>{topic.title}</Text>
      {topic.paragraphs.map((p) => (
        <Text key={p} style={guide.text}>
          {p}
        </Text>
      ))}
      <Text style={guide.section}>Kaynak</Text>
      <Text accessibilityRole="link" style={guide.link} onPress={() => void Linking.openURL(OPENSTAX)}>
        OpenStax Anatomy and Physiology 2e, bölüm 10–11 (CC BY 4.0)
      </Text>
    </ScrollView>
  );
}
