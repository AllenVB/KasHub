import type { MuscleId } from './muscles';

export interface MuscleInfo {
  /** Anatomical (Latin) names of the muscles in this training group. */
  latin: string;
  /** What the muscles do, most important first. */
  functions: string[];
  /** A short training note shown under the functions. */
  note?: string;
}

// Actions follow OpenStax Anatomy and Physiology 2e, sections 11.3–11.6 (CC BY 4.0),
// using the body text where its tables disagree (supinator, gluteus minimus, pectineus).
export const MUSCLE_INFO: Record<MuscleId, MuscleInfo> = {
  chest: {
    latin: 'Pectoralis major, pectoralis minor',
    functions: [
      'Kolu gövdenin önüne doğru çeker, dirsekleri birbirine yaklaştırır (yatay addüksiyon).',
      'Kolu içe döndürür ve gövdeye yaklaştırır.',
      'Üst (köprücük) bölümü kolu öne ve yukarı kaldırır.',
      'Pectoralis minor kürek kemiğini öne-aşağı çeker, derin nefese yardım eder.',
    ],
    note: 'Eğimli presler üst göğsü, düz ve declin presler orta-alt göğsü daha çok çalıştırır.',
  },
  frontDelt: {
    latin: 'Deltoideus, pars clavicularis',
    functions: ['Kolu öne kaldırır (fleksiyon).', 'Kolu içe döndürür.', 'Göğüs kasına yatay itişte yardım eder.'],
    note: 'Göğüs ve omuz preslerinde zaten yoğun çalışır.',
  },
  sideDelt: {
    latin: 'Deltoideus, pars acromialis',
    functions: ['Kolu yana kaldırır (abdüksiyon); kolun ana yana kaldırıcısıdır.'],
    note: 'Omuza genişlik verir; en iyi lateral raise ile hedeflenir.',
  },
  rearDelt: {
    latin: 'Deltoideus, pars spinalis',
    functions: ['Kolu geriye çeker (ekstansiyon).', 'Kolu dışa döndürür.', 'Kolu yatayda geriye açar.'],
  },
  rotatorCuff: {
    latin: 'Supraspinatus, infraspinatus, teres minor, subscapularis',
    functions: [
      'Kol kemiğinin başını omuz yuvasında tutarak eklemi sabitler.',
      'Supraspinatus kolu yana kaldırmayı başlatır.',
      'Infraspinatus ve teres minor kolu dışa, subscapularis içe döndürür.',
    ],
    note: 'Küçük ama sakatlıklara karşı önemli; ısınmada ve face pull gibi hareketlerde çalışır.',
  },
  biceps: {
    latin: 'Biceps brachii, brachialis, coracobrachialis',
    functions: [
      'Dirseği büker (biceps ve brachialis).',
      'Biceps ön kolu avuç yukarı çevirir (supinasyon).',
      'Coracobrachialis kolu öne ve içe çeker.',
    ],
    note: 'Brachialis bisepsin altında yatar; hammer curl onu daha çok çalıştırır.',
  },
  triceps: {
    latin: 'Triceps brachii (uzun, yan, iç baş)',
    functions: ['Dirseği düzleştirir (ekstansiyon).', 'Uzun baş kolu geriye çekmeye de yardım eder.'],
    note: 'Uzun baş, kol baş üstündeyken (overhead extension) daha çok gerilir.',
  },
  forearms: {
    latin: 'Brachioradialis, bilek ve parmak fleksör/ekstansörleri, pronator, supinator',
    functions: [
      'Bileği büker ve açar, parmaklarla kavrar.',
      'Ön kolu avuç aşağı (pronator) ve avuç yukarı (supinator) çevirir.',
      'Brachioradialis dirseği bükmeye yardım eder.',
    ],
    note: 'Ağır çekiş hareketlerinde tutuş gücü olarak sürekli çalışır.',
  },
  neck: {
    latin: 'Sternocleidomastoideus, scaleni, splenius capitis/cervicis',
    functions: [
      'Başı öne eğer ve yana çevirir (sternocleidomastoideus).',
      'Başı geriye ve yana yatırır (splenius).',
      'Scalene kasları derin nefeste kaburgaları kaldırır.',
    ],
  },
  traps: {
    latin: 'Trapezius (üst, orta, alt lifler)',
    functions: [
      'Üst lifler omuzları yukarı kaldırır (omuz silkme).',
      'Orta lifler kürek kemiklerini birbirine yaklaştırır.',
      'Alt lifler kürek kemiğini aşağı çeker; kolu baş üstüne kaldırırken kürek kemiğini döndürür.',
    ],
  },
  upperBack: {
    latin: 'Rhomboideus major/minor, levator scapulae, serratus posterior',
    functions: [
      'Kürek kemiklerini omurgaya doğru çeker ve sabitler (rhomboidler).',
      'Levator scapulae kürek kemiğini yukarı kaldırır.',
      'Serratus posterior kasları nefes sırasında kaburgalara yardım eder.',
    ],
    note: 'Row hareketlerinde kürek kemiklerini sıkıştırmak bu bölgeyi çalıştırır.',
  },
  lats: {
    latin: 'Latissimus dorsi, teres major',
    functions: [
      'Kolu yukarıdan aşağı ve geriye çeker (ekstansiyon, addüksiyon).',
      'Kolu içe döndürür.',
    ],
    note: 'Sırta V şeklini verir; barfiks ve pulldown ana hareketleridir.',
  },
  lowerBack: {
    latin: 'Erector spinae (iliocostalis, longissimus, spinalis), multifidus, quadratus lumborum',
    functions: [
      'Omurgayı dikleştirir ve geriye büker; öne eğilmeyi kontrol eder.',
      'Omurgayı yana büker ve döndürür.',
      'Quadratus lumborum gövdeyi yana büker ve leğeni sabitler.',
    ],
    note: 'Squat ve deadlift gibi hareketlerde omurgayı sabit tutmak için çalışır.',
  },
  abs: {
    latin: 'Rectus abdominis, transversus abdominis',
    functions: [
      'Gövdeyi öne büker; mekik hareketini yapar (rectus abdominis).',
      'Karın içini sıkıştırır, ağır kaldırışta gövdeyi sabitler (transversus).',
    ],
  },
  obliques: {
    latin: 'Obliquus externus/internus abdominis',
    functions: ['Gövdeyi belden döndürür.', 'Gövdeyi yana büker.', 'Karın içini sıkıştırmaya yardım eder.'],
  },
  glutes: {
    latin: 'Gluteus maximus, medius, minimus',
    functions: [
      'Kalçayı açar: bacağı geriye çeker, ayağa kalkarken gövdeyi dikleştirir (maximus).',
      'Bacağı yana açar (medius, minimus).',
      'Tek ayak üstünde dururken leğeni dengede tutar (medius, minimus).',
    ],
  },
  hipFlexors: {
    latin: 'Iliopsoas (psoas major, iliacus), tensor fasciae latae, sartorius',
    functions: [
      'Dizi kalçadan yukarı kaldırır (kalça fleksiyonu); en güçlüsü iliopsoas.',
      'Tensor fasciae latae bacağı yana açmaya yardım eder.',
      'Sartorius bağdaş kurma hareketini yapar: kalçayı büker, dışa döndürür, dizi büker.',
    ],
  },
  quads: {
    latin: 'Quadriceps femoris: rectus femoris, vastus lateralis/medialis/intermedius',
    functions: ['Dizi düzleştirir (tekme atma hareketi).', 'Rectus femoris kalçayı bükmeye de yardım eder.'],
  },
  hamstrings: {
    latin: 'Biceps femoris, semitendinosus, semimembranosus',
    functions: [
      'Dizi büker (topuğu kalçaya çeker).',
      'Kalçayı açar, bacağı geriye çeker (biceps femoris kısa başı hariç).',
    ],
    note: 'Leg curl dizden, Romanian deadlift kalçadan çalıştırır; ikisi birbirini tamamlar.',
  },
  adductors: {
    latin: 'Adductor magnus/longus/brevis, gracilis, pectineus',
    functions: [
      'Bacakları birbirine yaklaştırır (addüksiyon).',
      'Adductor magnus kalçayı açmaya, longus ve pectineus kalçayı bükmeye yardım eder.',
      'Gracilis dizi bükmeye de yardım eder.',
    ],
  },
  calves: {
    latin: 'Gastrocnemius, soleus, plantaris',
    functions: [
      'Parmak ucuna kalkmayı sağlar (plantar fleksiyon).',
      'Gastrocnemius dizi bükmeye de yardım eder.',
    ],
    note: 'Gastrocnemius diz düzken (standing), soleus diz bükükken (seated) daha çok çalışır.',
  },
  tibialis: {
    latin: 'Tibialis anterior, extensor digitorum/hallucis longus, fibularis tertius',
    functions: ['Ayak ucunu yukarı kaldırır (dorsifleksiyon).', 'Ayak parmaklarını yukarı açar.'],
  },
};
