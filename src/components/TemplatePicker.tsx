import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TEMPLATES, type Template } from '../data/templates';
import { haptic } from '../lib/haptics';
import { colors } from '../theme/colors';
import { PressableScale } from './PressableScale';

interface Props {
  visible: boolean;
  /** True when applying a template would replace entries the user already added. */
  hasProgram: boolean;
  onClose: () => void;
  onApply: (template: Template) => void;
}

export function TemplatePicker({ visible, hasProgram, onClose, onApply }: Props) {
  const [chosen, setChosen] = useState<Template | null>(null);

  const close = () => {
    setChosen(null);
    onClose();
  };
  const apply = (template: Template) => {
    haptic.success();
    onApply(template);
    close();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title}>Hazır program</Text>
          <Pressable onPress={close} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.link}>Kapat</Text>
          </Pressable>
        </View>

        {chosen ? (
          <View style={styles.confirm}>
            <Text style={styles.text}>
              “{chosen.name}” mevcut programının yerine geçecek. Eklediğin hareketler silinir. Devam edilsin mi?
            </Text>
            <Pressable accessibilityRole="button" style={styles.danger} onPress={() => apply(chosen)}>
              <Text style={styles.dangerText}>Evet, değiştir</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setChosen(null)}>
              <Text style={styles.link}>Vazgeç</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.list}>
            {TEMPLATES.map((template) => (
              <PressableScale
                key={template.id}
                accessibilityRole="button"
                haptic="select"
                scaleTo={0.97}
                style={styles.card}
                onPress={() => (hasProgram ? setChosen(template) : apply(template))}>
                <Text style={styles.cardTitle}>{template.name}</Text>
                <Text style={styles.muted}>{template.description}</Text>
              </PressableScale>
            ))}
            <Text style={styles.muted}>Seçtikten sonra Program sekmesinde sayıları ve hareketleri değiştirebilirsin.</Text>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  link: { color: colors.accent, fontSize: 15 },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 16, gap: 6, borderWidth: 1, borderColor: colors.border },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  text: { color: colors.text, fontSize: 15, lineHeight: 22 },
  muted: { color: colors.muted, fontSize: 13 },
  confirm: { padding: 16, gap: 16 },
  danger: { backgroundColor: colors.danger, borderRadius: 12, padding: 14, alignItems: 'center' },
  dangerText: { color: colors.text, fontWeight: '700', fontSize: 15 },
});
