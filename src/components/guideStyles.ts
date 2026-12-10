import { StyleSheet } from 'react-native';

import { colors } from '../theme/colors';

export const guide = StyleSheet.create({
  content: { padding: 16, gap: 10, paddingBottom: 32 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 14, gap: 6, borderWidth: 1, borderColor: colors.border },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  section: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 10 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  text: { color: colors.text, fontSize: 14, lineHeight: 21 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  latin: { color: colors.muted, fontSize: 13, fontStyle: 'italic' },
  link: { color: colors.accent, fontSize: 14, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '700' },
});

export const EVIDENCE_COLORS = { strong: '#16a34a', moderate: '#38bdf8', limited: '#f97316' } as const;
