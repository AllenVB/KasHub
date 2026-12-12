import { Linking, ScrollView, StyleSheet, Text } from 'react-native';

import { useTabBarSpace } from '../../components/LiquidTabBar';
import { colors } from '../../theme/colors';

const SOURCES = [
  ['Pelland ve ark. (2025): haftalık hacim ve sıklık', 'https://doi.org/10.1007/s40279-025-02344-w'],
  ['Antrenman başına hacim (ön baskı, hakem onayı yok)', 'https://sportrxiv.org/index.php/server/preprint/view/537'],
  ['Morán-Navarro ve ark. (2017): tükeniş ve toparlanma', 'https://link.springer.com/article/10.1007/s00421-017-3725-7'],
  ['Lopez ve ark. (2021): ağırlık yükü ve kas gelişimi', 'https://pubmed.ncbi.nlm.nih.gov/33433148/'],
  ['OpenStax Anatomy and Physiology 2e, bölüm 11 (kas işlevleri, CC BY 4.0)', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-introduction'],
] as const;

const CREDITS = [
  ['"Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0"', 'https://github.com/Z-Anatomy/Models-of-human-anatomy'],
  ['"BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan"', 'https://creativecommons.org/licenses/by-sa/2.1/jp/'],
  ['"BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"', 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html'],
  ['Mobil uyarlama: Fit Mit With anatomy atlas (CC BY-SA 4.0). Renkler uygulama tarafından değiştirilir.', 'https://github.com/slfresh/fitmitwith-anatomy-atlas'],
  ['CC BY-SA 4.0 lisansı', 'https://creativecommons.org/licenses/by-sa/4.0/'],
] as const;

const RULES = [
  'Ana kasa her set 1, yardımcı kasa 0,5 set yazılır.',
  'Renk, kasın haftalık toplam setine göre belirlenir. 4 setten itibaren belirgin gelişim beklenir; set arttıkça ek getiri azalır.',
  'Tek antrenmanda 11 setin üstü ve arka arkaya iki gün 6+ set uyarı verir.',
  'Tekrar sayısı rengi değiştirmez. Setlerin tükenişe yakın yapıldığı varsayılır.',
  'Uyarı eşikleri (19+, 30+, arka arkaya gün) uygulamanın tasarım kararıdır. Makaleler kesin bir toparlanma sınırı vermez.',
  'Kas işlevleri OpenStax anatomi kitabının 11. bölümüne dayanır; kitap tablolarıyla metni çeliştiğinde metin esas alındı.',
  '“Eksik kalan kaslar”: haftada 4 setin altındaki büyük kaslar. Boyun, kaval kemiği önü, kalça fleksörü ve rotator manşet gibi küçük yardımcı kaslar listelenmez.',
  'Toparlanma, kaydettiğin antrenmanlardan tahmin edilir: bir kas için 24 saat + set başına 6 saat, en fazla 72 saat. Bu sadeleştirilmiş bir modeldir; uyku, beslenme ve tükenişe gidip gitmemen süreyi değiştirir.',
  'Antrenmanda dinlenme sayacı varsayılan olarak 2 dakikadır; araştırmalar 1,5–3 dakikayı destekler. Tahmini 1 tekrar maksimumu Epley formülüyle (kilo × (1 + tekrar/30)) hesaplanır ve yaklaşık 12 tekrara kadar anlamlıdır.',
  'Hangi hareketin hangi kası çalıştırdığı genel antrenman bilgisine dayanan bir tahmindir. Bu uygulama tıbbi tavsiye değildir.',
];

function links(items: readonly (readonly [string, string])[]) {
  return items.map(([label, url]) => (
    <Text key={url} accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(url)}>
      {label}
    </Text>
  ));
}

export default function AboutScreen() {
  const space = useTabBarSpace();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[styles.content, { paddingBottom: space }]}>
      {RULES.map((rule) => (
        <Text key={rule} style={styles.text}>
          • {rule}
        </Text>
      ))}
      <Text style={styles.title}>Kaynak makaleler</Text>
      {links(SOURCES)}
      <Text style={styles.title}>3D anatomi modeli</Text>
      {links(CREDITS)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  title: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 12 },
  text: { color: colors.text, fontSize: 14, lineHeight: 20 },
  link: { color: colors.accent, fontSize: 14 },
});
