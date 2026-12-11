import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useTabBarSpace } from '../../components/LiquidTabBar';
import { GuideCard } from '../../components/GuideCard';
import { EVIDENCE_COLORS, guide } from '../../components/guideStyles';
import { Segmented } from '../../components/Segmented';
import { ANATOMY_BASICS, MUSCLE_INFO, REGIONS } from '../../data/muscleInfo';
import { MUSCLE_LABELS } from '../../data/muscles';
import { EVIDENCE_LABELS, KEY_TAKEAWAYS, TECHNIQUE_KINDS, TECHNIQUES, type TechniqueKind } from '../../data/techniques';
import { enterFromBelow } from '../../lib/motion';
import { colors } from '../../theme/colors';

const SECTIONS = ['Kaslar', 'Teknikler', 'Anatomi'] as const;

const KIND_TITLES: Record<TechniqueKind, string> = {
  Değişken: 'Temel değişkenler',
  Teknik: 'Teknikler',
  Sistem: 'Sistemler',
};

export default function GuideScreen() {
  const space = useTabBarSpace();
  const [section, setSection] = useState(0);
  // Running index so cards keep cascading across section headings.
  let order = 0;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[guide.content, { paddingBottom: space }]} stickyHeaderIndices={[0]}>
      <View style={styles.sticky}>
        <Segmented index={section} onChange={setSection} segments={SECTIONS.map((label) => ({ key: label, label }))} />
      </View>

      {/* Re-keyed per section so switching cross-fades like a story swipe. */}
      <Animated.View key={section} entering={FadeIn.duration(220)} style={styles.body}>
        {SECTIONS[section] === 'Kaslar' &&
          REGIONS.map((region) => (
            <View key={region.name} style={styles.group}>
              <Text style={guide.section}>{region.name}</Text>
              {region.muscles.map((id) => (
                <GuideCard key={id} index={order++} href={{ pathname: '/guide/muscle/[id]', params: { id } }}>
                  <Text style={guide.cardTitle}>{MUSCLE_LABELS[id]}</Text>
                  <Text style={guide.latin}>{MUSCLE_INFO[id].latin}</Text>
                  <Text style={guide.muted} numberOfLines={2}>
                    {MUSCLE_INFO[id].functions[0]}
                  </Text>
                </GuideCard>
              ))}
            </View>
          ))}

        {SECTIONS[section] === 'Teknikler' && (
          <>
            <Animated.View entering={enterFromBelow(0)} style={[guide.card, styles.summary]}>
              <Text style={guide.cardTitle}>Araştırmalardan çıkan özet</Text>
              {KEY_TAKEAWAYS.map((line) => (
                <Text key={line} style={guide.text}>
                  • {line}
                </Text>
              ))}
            </Animated.View>
            <GuideCard index={++order} href="/guide/about">
              <Text style={guide.cardTitle}>KasHub renkleri nasıl hesaplıyor?</Text>
              <Text style={guide.muted}>Set sayımı, renk aralıkları, uyarılar ve kaynak makaleler.</Text>
            </GuideCard>
            {TECHNIQUE_KINDS.map((kind) => (
              <View key={kind} style={styles.group}>
                <Text style={guide.section}>{KIND_TITLES[kind]}</Text>
                {TECHNIQUES.filter((t) => t.kind === kind).map((t) => (
                  <GuideCard key={t.id} index={++order} href={{ pathname: '/guide/technique/[id]', params: { id: t.id } }}>
                    <View style={guide.row}>
                      <Text style={[guide.cardTitle, styles.grow]}>{t.name}</Text>
                      <View style={[guide.badge, { borderColor: EVIDENCE_COLORS[t.evidence] }]}>
                        <Text style={[guide.badgeText, { color: EVIDENCE_COLORS[t.evidence] }]}>{EVIDENCE_LABELS[t.evidence]}</Text>
                      </View>
                    </View>
                    <Text style={guide.muted}>{t.verdict}</Text>
                  </GuideCard>
                ))}
              </View>
            ))}
          </>
        )}

        {SECTIONS[section] === 'Anatomi' &&
          ANATOMY_BASICS.map((topic, i) => (
            <GuideCard key={topic.id} index={i} href={{ pathname: '/guide/basics/[id]', params: { id: topic.id } }}>
              <Text style={guide.cardTitle}>{topic.title}</Text>
              <Text style={guide.muted} numberOfLines={2}>
                {topic.paragraphs[0]}
              </Text>
            </GuideCard>
          ))}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sticky: { paddingBottom: 4 },
  body: { gap: 10 },
  group: { gap: 8 },
  summary: { borderColor: colors.accent },
  grow: { flex: 1 },
});
