import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, Text, View } from 'react-native';

import { useTabBarSpace } from '../../../components/LiquidTabBar';
import { EVIDENCE_COLORS, guide } from '../../../components/guideStyles';
import { EVIDENCE_LABELS, TECHNIQUE_BY_ID } from '../../../data/techniques';

export default function TechniqueScreen() {
  const space = useTabBarSpace();
  const { id } = useLocalSearchParams<{ id: string }>();
  const technique = typeof id === 'string' ? TECHNIQUE_BY_ID.get(id) : undefined;

  if (!technique) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[guide.content, { paddingBottom: space }]}>
        <Text style={guide.text}>Konu bulunamadı.</Text>
      </ScrollView>
    );
  }

  const color = EVIDENCE_COLORS[technique.evidence];
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[guide.content, { paddingBottom: space }]}>
      <Stack.Screen options={{ title: technique.name }} />
      <Text style={guide.title}>{technique.name}</Text>
      <View style={[guide.badge, { borderColor: color }]}>
        <Text style={[guide.badgeText, { color }]}>{EVIDENCE_LABELS[technique.evidence]}</Text>
      </View>
      <Text style={guide.text}>{technique.what}</Text>

      <View style={[guide.card, { borderColor: color }]}>
        <Text style={guide.cardTitle}>Sonuç</Text>
        <Text style={guide.text}>{technique.verdict}</Text>
      </View>

      <Text style={guide.section}>Araştırmalar ne buldu?</Text>
      {technique.findings.map((line) => (
        <Text key={line} style={guide.text}>
          • {line}
        </Text>
      ))}

      <Text style={guide.section}>Nasıl uygulanır?</Text>
      <Text style={guide.text}>{technique.how}</Text>

      {technique.caveats && (
        <>
          <Text style={guide.section}>Dikkat</Text>
          <Text style={guide.muted}>{technique.caveats}</Text>
        </>
      )}

      <Text style={guide.section}>Kaynaklar</Text>
      {technique.sources.map((source) => (
        <Text key={source.url} accessibilityRole="link" style={guide.link} onPress={() => void Linking.openURL(source.url)}>
          {source.label}
        </Text>
      ))}
    </ScrollView>
  );
}
