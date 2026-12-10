export interface Source {
  label: string;
  url: string;
}

/** How strongly the evidence supports the summary, not how useful the technique is. */
export type Evidence = 'strong' | 'moderate' | 'limited';

export const EVIDENCE_LABELS: Record<Evidence, string> = {
  strong: 'Güçlü kanıt',
  moderate: 'Orta kanıt',
  limited: 'Sınırlı kanıt',
};

export type TechniqueKind = 'Değişken' | 'Teknik' | 'Sistem';

export interface Technique {
  id: string;
  name: string;
  kind: TechniqueKind;
  /** What it is, in one or two sentences. */
  what: string;
  /** How to apply it in practice. */
  how: string;
  /** What the research found. */
  findings: string[];
  /** Short conclusion shown on the list. */
  verdict: string;
  evidence: Evidence;
  caveats?: string;
  sources: Source[];
}

export const TECHNIQUE_KINDS: TechniqueKind[] = ['Değişken', 'Teknik', 'Sistem'];

export const TECHNIQUES: Technique[] = [
  {
    id: 'weekly-volume',
    name: 'Haftalık set hacmi',
    kind: 'Değişken',
    what: 'Bir kas için haftada yapılan zorlayıcı set sayısı. Kas gelişiminin en güçlü belirleyicilerinden biri.',
    how: 'Kas başına haftada 4 setle başla, gelişim durursa kademeli artır. Çoğu kişi için 10–20 set iyi bir aralık.',
    findings: [
      '67 çalışmalık meta-regresyonda set arttıkça kas gelişimi arttı, ama her ek setin getirisi azaldı.',
      'Belirgin gelişim için en az ~4 set yeterli; 43 setin üstü için veri yok.',
      'Yardımcı kas olarak çalışan bir set, yarım set saymak en iyi uyumu verdi.',
    ],
    verdict: 'Daha çok set daha çok gelişim, ama azalan getiriyle.',
    evidence: 'strong',
    caveats: 'Çok yüksek hacimlerde (25+ set) çalışma sayısı az.',
    sources: [{ label: 'Pelland ve ark. 2025, Sports Medicine', url: 'https://doi.org/10.1007/s40279-025-02344-w' }],
  },
  {
    id: 'proximity-to-failure',
    name: 'Tükenişe yakınlık (RIR)',
    kind: 'Değişken',
    what: 'Seti bitirdiğinde "kaç tekrar daha yapabilirdim" sayısı (RIR: reps in reserve). 0 RIR tam tükeniş demektir.',
    how: 'Setlerin çoğunu 0–3 RIR aralığında bitir. Ağır bileşik hareketlerde 1–3 RIR, izolasyon hareketlerinde 0–1 RIR daha güvenli.',
    findings: [
      'Tükenişe kadar ve tükenişe yakın bitirilen setler benzer kas gelişimi verdi.',
      'RIR\'yi sürekli değişken olarak inceleyen meta-regresyonda setler tükenişe yaklaştıkça kas gelişimi arttı.',
      'Güç kazancı geniş bir RIR aralığında benzer kaldı.',
    ],
    verdict: 'Kas gelişimi için tükenişe yakın çalış; her seti tükenişe götürmek şart değil.',
    evidence: 'moderate',
    caveats: 'İnsanlar RIR\'yi tahmin etmekte sık yanılır, özellikle yeni başlayanlar.',
    sources: [
      { label: 'Refalo ve ark. 2023, Sports Medicine', url: 'https://pubmed.ncbi.nlm.nih.gov/36334240/' },
      { label: 'Robinson ve ark. 2024, Sports Medicine', url: 'https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/' },
    ],
  },
  {
    id: 'frequency',
    name: 'Antrenman sıklığı',
    kind: 'Değişken',
    what: 'Bir kasın haftada kaç farklı günde çalıştırıldığı.',
    how: 'Haftalık seti 2 güne bölmek pratik bir varsayılan. Tek günde bir kasa 11 setten fazlası düşüyorsa sıklığı artır.',
    findings: [
      'Haftalık hacim eşitken, sıklığın kas gelişimine bağımsız etkisi küçük ve tutarsızdı.',
      'Güç kazancı için sıklık azalan getiriyle fayda sağladı (hareketi daha sık pratik etmek).',
    ],
    verdict: 'Kas gelişimi için sıklıktan çok toplam haftalık set önemli; sıklık, seti dağıtmanın aracı.',
    evidence: 'moderate',
    sources: [{ label: 'Pelland ve ark. 2025, Sports Medicine', url: 'https://doi.org/10.1007/s40279-025-02344-w' }],
  },
  {
    id: 'load',
    name: 'Ağırlık ve tekrar aralığı',
    kind: 'Değişken',
    what: 'Ağır (≤8 tekrar), orta (9–15) ve hafif (>15 tekrar) yüklerle çalışmak.',
    how: 'Kas gelişimi için 5–30 tekrar arası her aralık işe yarar. Güç hedefliyorsan ağır setlere yer ver.',
    findings: [
      'Setler tükenişe kadar yapıldığında ağır, orta ve hafif yükler benzer kas gelişimi verdi.',
      'Maksimal güç ağır ve orta yüklerde hafif yüke göre daha çok arttı.',
    ],
    verdict: 'Kas gelişimi yükten bağımsız; güç için ağır yük daha iyi.',
    evidence: 'strong',
    caveats: 'Hafif yükte tükenişe yakın gitmek daha yorucu ve zor tahmin edilir.',
    sources: [{ label: 'Lopez ve ark. 2021, Med Sci Sports Exerc', url: 'https://pubmed.ncbi.nlm.nih.gov/33433148/' }],
  },
  {
    id: 'rest-intervals',
    name: 'Setler arası dinlenme',
    kind: 'Değişken',
    what: 'İki set arasında verilen dinlenme süresi.',
    how: 'En az 60–90 saniye dinlen. Ağır bileşik hareketlerde 2–3 dakika performansı korur.',
    findings: [
      '9 çalışmalık meta-analizde 60 saniyeden uzun dinlenmenin küçük bir kas gelişimi avantajı vardı.',
      '90 saniyenin üstünde belirgin ek fark görülmedi.',
    ],
    verdict: 'Çok kısa dinlenme (<60 sn) hafif dezavantajlı; 90 sn sonrası fark küçük.',
    evidence: 'moderate',
    caveats: 'Etki küçük ve vücut bölgesine göre değişken.',
    sources: [{ label: 'Singer ve ark. 2024, Frontiers', url: 'https://doi.org/10.3389/fspor.2024.1429789' }],
  },
  {
    id: 'tempo',
    name: 'Tekrar hızı (tempo)',
    kind: 'Değişken',
    what: 'Bir tekrarın kaldırma ve indirme bölümlerinin süresi.',
    how: 'Ağırlığı kontrollü indir, güçlü kaldır. Toplam 0,5–8 saniyelik tekrarlar uygundur.',
    findings: [
      '0,5 ile 8 saniye arası tekrar süreleri benzer kas gelişimi verdi.',
      'Bilerek çok yavaş (>10 sn) tekrarlar daha zayıf göründü.',
    ],
    verdict: 'Tempo pek önemli değil; aşırı yavaşlatma.',
    evidence: 'limited',
    caveats: 'Sekiz çalışmaya dayanıyor.',
    sources: [{ label: 'Schoenfeld ve ark. 2015, Sports Medicine', url: 'https://pubmed.ncbi.nlm.nih.gov/25601394/' }],
  },
  {
    id: 'range-of-motion',
    name: 'Hareket açıklığı ve uzamış kısmi tekrar',
    kind: 'Teknik',
    what: 'Hareketi tam açıklıkta mı, yoksa kasın en uzun olduğu bölümde kısmi mi yaptığın.',
    how: 'Varsayılan olarak tam açıklıkta çalış; özellikle kasın gerildiği alt bölümü kesme. Setin sonunda tam tekrar bitince uzamış bölümde kısmi tekrar eklenebilir.',
    findings: [
      'Tam açıklık, kısmi açıklığa göre genelde daha iyi kas gelişimi verdi.',
      'Kasın uzun olduğu bölümde yapılan kısmi tekrarlar, tam açıklık kadar ya da biraz daha iyi sonuç verdi.',
    ],
    verdict: 'Kasın gerildiği bölümü atlama; "yarım tekrar" kısa bölümde yapılırsa daha az etkili.',
    evidence: 'limited',
    caveats: 'Uzamış kısmi tekrarın üstünlüğü az sayıda çalışmaya dayanıyor; sonuçlar karışık.',
    sources: [
      { label: 'Wolf ve ark. 2023, Int J Strength Cond', url: 'https://doaj.org/article/99e86b317bec40f5abc2f0008358737e' },
      { label: 'Wolf ve ark. 2025, PeerJ', url: 'https://peerj.com/articles/18904' },
    ],
  },
  {
    id: 'drop-set',
    name: 'Drop set',
    kind: 'Teknik',
    what: 'Tükenişe yakın setin hemen ardından ağırlığı %20–30 düşürüp dinlenmeden devam etmek.',
    how: 'Bir hareketin son setinde 1–2 düşüş yap. Daha çok izolasyon ve makine hareketlerinde uygula.',
    findings: [
      'Drop set ile geleneksel setler benzer kas gelişimi ve güç verdi.',
      'Bazı drop set düzenleri geleneksel antrenmanın yarısı ile üçte biri kadar sürede tamamlandı.',
      'Daha yüksek algılanan zorluk ve yorgunluk oluşturdu.',
    ],
    verdict: 'Daha iyi değil, ama aynı sonucu daha kısa sürede verir.',
    evidence: 'moderate',
    caveats: 'Az sayıda çalışma; yorgunluk toparlanmayı zorlaştırabilir.',
    sources: [
      { label: 'Sødal ve ark. 2023, Sports Medicine – Open', url: 'https://doi.org/10.1186/s40798-023-00620-5' },
      { label: 'Coleman ve ark. 2022, Int J Strength Cond', url: 'https://vuir.vu.edu.au/46296/' },
    ],
  },
  {
    id: 'superset',
    name: 'Süperset',
    kind: 'Teknik',
    what: 'İki hareketi arada dinlenmeden art arda yapmak. Zıt kaslarla (biceps + triceps) ya da aynı kasla yapılabilir.',
    how: 'Zaman kısıtlıysa zıt kas gruplarını eşleştir (bench press + row, curl + pushdown).',
    findings: [
      '19 çalışmalık meta-analizde süpersetler uzun vadede geleneksel setlerle benzer güç ve kas gelişimi verdi.',
      'Antrenman süresini kısalttı.',
      'Zıt kas süpersetlerinde yapılan tekrar sayısı arttı; aynı kas süpersetlerinde toplam yük azaldı.',
    ],
    verdict: 'Zıt kas süperseti iyi bir zaman tasarrufu; aynı kas süperseti performansı düşürür.',
    evidence: 'moderate',
    caveats: 'Kas gelişimini doğrudan ölçen uzun süreli çalışma az.',
    sources: [{ label: 'Süperset ve geleneksel antrenman meta-analizi, 2025, Sports Medicine', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12011898/' }],
  },
  {
    id: 'cluster-set',
    name: 'Cluster set ve rest-pause',
    kind: 'Teknik',
    what: 'Seti kısa (10–30 sn) aralarla parçalara bölmek. Rest-pause da tükenişten sonra kısa dinlenip birkaç tekrar daha eklemektir.',
    how: 'Ağır setlerde hızı ve tekniği korumak için kullan; kas gelişimi için şart değil.',
    findings: [
      'Cluster set, set içi hız ve güç kaybını azalttı.',
      'Uzun vadede cluster ve geleneksel setler benzer kas gelişimi ve güç verdi.',
    ],
    verdict: 'Kas gelişimine ek katkısı yok; güç ve teknik çalışmasında faydalı.',
    evidence: 'moderate',
    caveats: 'Rest-pause için ayrı bir meta-analiz bulunamadı.',
    sources: [
      { label: 'Davies ve ark. 2021, Sports Medicine', url: 'https://pubmed.ncbi.nlm.nih.gov/33475986/' },
      { label: 'Latella ve ark. 2019, Sports Medicine', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6851217/' },
    ],
  },
  {
    id: 'split-vs-full-body',
    name: 'Bölgesel (split) ve tüm vücut',
    kind: 'Sistem',
    what: 'Her antrenmanda tüm vücudu mu, yoksa farklı günlerde farklı bölgeleri mi (üst/alt, itiş/çekiş/bacak) çalıştırdığın.',
    how: 'Programına ve haftada kaç gün gidebildiğine uyanı seç. 2–3 gün için tüm vücut, 4+ gün için split pratik.',
    findings: ['14 çalışmalık meta-analizde haftalık hacim eşitken split ve tüm vücut programları benzer güç ve kas gelişimi verdi.'],
    verdict: 'İkisi de işe yarar; önemli olan haftalık toplam set.',
    evidence: 'moderate',
    caveats: 'Çalışmalar 4–12 hafta sürdü.',
    sources: [{ label: 'Ramos-Campo ve ark. 2024, J Strength Cond Res', url: 'https://pubmed.ncbi.nlm.nih.gov/38595233/' }],
  },
  {
    id: 'periodization',
    name: 'Periyotlama',
    kind: 'Sistem',
    what: 'Ağırlık ve tekrarları planlı biçimde değiştirmek. Doğrusal: haftalar ilerledikçe ağırlaşır. Dalgalı: haftanın günleri arasında değişir.',
    how: 'Güç hedefin varsa dalgalı periyotlama dene (ör. bir gün 5 tekrar, bir gün 10 tekrar). Kas gelişimi için şart değil.',
    findings: [
      'Hacim eşitken periyotlanmış programlar maksimal gücü daha çok artırdı.',
      'Kas gelişiminde periyotlama ile periyotlamasız program arasında fark çıkmadı.',
      'Dalgalı periyotlama güçte doğrusala göre biraz daha iyi göründü.',
    ],
    verdict: 'Güç için faydalı, kas gelişimi için fark yaratmıyor.',
    evidence: 'moderate',
    sources: [{ label: 'Moesgaard ve ark. 2022, Sports Medicine', url: 'https://pubmed.ncbi.nlm.nih.gov/35044672/' }],
  },
];

/** The takeaways that hold across the research above. */
export const KEY_TAKEAWAYS: string[] = [
  'Kas gelişiminin ana belirleyicisi, tükenişe yakın yapılan haftalık set sayısı.',
  'Ağırlık, tempo, split veya tüm vücut seçimi, toplam iş eşitse sonucu az değiştirir.',
  'Drop set ve süperset gibi teknikler sihirli değil, zaman kazandırır.',
  'Kasın gerildiği bölümü atlamayan tam açıklıkta tekrarlar tercih edilmeli.',
  'Güç hedefliyorsan ağır yük, hareketi sık pratik etmek ve periyotlama ekstra fayda sağlar.',
];

export const TECHNIQUE_BY_ID: ReadonlyMap<string, Technique> = new Map(TECHNIQUES.map((t) => [t.id, t]));
