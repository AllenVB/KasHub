import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EVIDENCE_COLORS, guide } from '../../components/guideStyles';
import { ANATOMY_BASICS, MUSCLE_INFO, REGIONS } from '../../data/muscleInfo';
import { MUSCLE_LABELS } from '../../data/muscles';
import { EVIDENCE_LABELS, KEY_TAKEAWAYS, TECHNIQUE_KINDS, TECHNIQUES } from '../../data/techniques';
import { colors } from '../../theme/colors';

const SECTIONS = ['Kaslar', 'Teknikler', 'Anatomi'] as const;
type Section = (typeof SECTIONS)[number];

export default function GuideScreen() {
  const [section, setSection] = useState<Section>('Kaslar');

  return (
    <View style={styles.screen}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {SECTIONS.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: item === section }}
            onPress={() => setSection(item)}
            style={[styles.tab, item === section && styles.tabActive]}>
            <Text style={[styles.tabText, item === section && styles.tabTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={guide.content}>
        {section === 'Kaslar' &&
          REGIONS.map((region) => (
            <View key={region.name} style={{ gap: 8 }}>
              <Text style={guide.section}>{region.name}</Text>
              {region.muscles.map((id) => (
                <Link key={id} href={{ pathname: '/guide/muscle/[id]', params: { id } }} asChild>
                  <Pressable accessibilityRole="link" style={guide.card}>
                    <Text style={guide.cardTitle}>{MUSCLE_LABELS[id]}</Text>
                    <Text style={guide.latin}>{MUSCLE_INFO[id].latin}</Text>
                    <Text style={guide.muted} numberOfLines={2}>
                      {MUSCLE_INFO[id].functions[0]}
                    </Text>
                  </Pressable>
                </Link>
              ))}
            </View>
          ))}

        {section === 'Teknikler' && (
          <>
            <View style={[guide.card, { borderColor: colors.accent }]}>
              <Text style={guide.cardTitle}>Araştırmalardan çıkan özet</Text>
              {KEY_TAKEAWAYS.map((line) => (
                <Text key={line} style={guide.text}>
                  • {line}
                </Text>
              ))}
            </View>
            {TECHNIQUE_KINDS.map((kind) => (
              <View key={kind} style={{ gap: 8 }}>
                <Text style={guide.section}>
                  {kind === 'Değişken' ? 'Temel değişkenler' : kind === 'Teknik' ? 'Teknikler' : 'Sistemler'}
                </Text>
                {TECHNIQUES.filter((t) => t.kind === kind).map((t) => (
                  <Link key={t.id} href={{ pathname: '/guide/technique/[id]', params: { id: t.id } }} asChild>
                    <Pressable accessibilityRole="link" style={guide.card}>
                      <View style={guide.row}>
                        <Text style={[guide.cardTitle, { flex: 1 }]}>{t.name}</Text>
                        <View style={[guide.badge, { borderColor: EVIDENCE_COLORS[t.evidence] }]}>
                          <Text style={[guide.badgeText, { color: EVIDENCE_COLORS[t.evidence] }]}>
                            {EVIDENCE_LABELS[t.evidence]}
                          </Text>
                        </View>
                      </View>
                      <Text style={guide.muted}>{t.verdict}</Text>
                    </Pressable>
                  </Link>
                ))}
              </View>
            ))}
          </>
        )}

        {section === 'Anatomi' &&
          ANATOMY_BASICS.map((topic) => (
            <Link key={topic.id} href={{ pathname: '/guide/basics/[id]', params: { id: topic.id } }} asChild>
              <Pressable accessibilityRole="link" style={guide.card}>
                <Text style={guide.cardTitle}>{topic.title}</Text>
                <Text style={guide.muted} numberOfLines={2}>
                  {topic.paragraphs[0]}
                </Text>
              </Pressable>
            </Link>
          ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: colors.card, borderRadius: 10, padding: 4 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8 },
  tabActive: { backgroundColor: colors.border },
  tabText: { color: colors.muted, fontWeight: '600' },
  tabTextActive: { color: colors.text },
});
