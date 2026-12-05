export const MUSCLE_IDS = [
  'chest', 'frontDelt', 'sideDelt', 'rearDelt', 'rotatorCuff', 'biceps', 'triceps', 'forearms',
  'neck', 'traps', 'upperBack', 'lats', 'lowerBack', 'abs', 'obliques', 'glutes', 'hipFlexors',
  'quads', 'hamstrings', 'adductors', 'calves', 'tibialis',
] as const;

export type MuscleId = (typeof MUSCLE_IDS)[number];

export const MUSCLE_LABELS: Record<MuscleId, string> = {
  chest: 'Göğüs',
  frontDelt: 'Ön omuz',
  sideDelt: 'Yan omuz',
  rearDelt: 'Arka omuz',
  rotatorCuff: 'Rotator manşet',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Ön kol',
  neck: 'Boyun',
  traps: 'Trapez',
  upperBack: 'Üst sırt',
  lats: 'Kanat (lat)',
  lowerBack: 'Bel',
  abs: 'Karın',
  obliques: 'Yan karın',
  glutes: 'Kalça',
  hipFlexors: 'Kalça bükücüler',
  quads: 'Ön bacak',
  hamstrings: 'Arka bacak',
  adductors: 'İç bacak',
  calves: 'Baldır',
  tibialis: 'Kaval önü',
};

/** Maps the `key` of each mesh in the anatomy model to a training muscle. */
export const MODEL_KEY_TO_MUSCLE: Record<string, MuscleId> = {};

const MODEL_KEYS: Record<MuscleId, string[]> = {
  chest: ['pectoralis_major_clavicular', 'pectoralis_major_sternocostal', 'pectoralis_major_abdominal', 'pectoralis_minor'],
  frontDelt: ['deltoid_anterior'],
  sideDelt: ['deltoid_lateral'],
  rearDelt: ['deltoid_posterior'],
  rotatorCuff: ['supraspinatus', 'infraspinatus', 'subscapularis', 'teres_minor'],
  biceps: ['biceps_brachii_long', 'biceps_brachii_short', 'brachialis', 'coracobrachialis'],
  triceps: ['triceps_long', 'triceps_lateral', 'triceps_medial'],
  forearms: [
    'brachioradialis_muscle', 'flexor_carpi_radialis', 'palmaris_longus_muscle', 'humeral_head_of_flexor_carpi_ulnaris',
    'ulnar_head_of_flexor_carpi_ulnaris', 'humero_ulnar_head_of_flexor_digitorum_superficialis',
    'radial_head_of_flexor_digitorum_superficialis', 'flexor_digitorum_profundus', 'flexor_pollicis_longus',
    'pronator_quadratus', 'superficial_head_of_pronator_teres', 'deep_head_of_pronator_teres', 'supinator',
    'extensor_digitorum', 'ulnar_head_of_extensor_carpi_ulnaris', 'humeral_head_of_extensor_carpi_ulnaris',
    'extensor_carpi_radialis_longus', 'extensor_carpi_radialis_brevis', 'anconeus_muscle', 'extensor_digiti_minimi',
    'abductor_pollicis_longus', 'extensor_indicis', 'extensor_pollicis_brevis', 'extensor_pollicis_longus',
  ],
  neck: ['sternocleidomastoid', 'scalenus_medius', 'scalenus_anterior', 'scalenus_posterior', 'splenius_capitis', 'splenius_colli'],
  traps: ['trapezius_upper', 'trapezius_middle', 'trapezius_lower'],
  upperBack: ['rhomboid_major', 'rhomboid_minor', 'levator_scapulae', 'serratus_posterior_superior', 'serratus_posterior_inferior'],
  lats: ['latissimus_dorsi', 'teres_major'],
  lowerBack: ['iliocostalis_lumborum', 'iliocostalis_thoracis', 'longissimus_thoracis', 'spinalis_thoracis', 'multifidus_lumborum', 'quadratus_lumborum'],
  abs: ['rectus_abdominis', 'transversus_abdominis'],
  obliques: ['external_oblique', 'internal_oblique'],
  glutes: ['gluteus_maximus', 'gluteus_medius', 'gluteus_minimus'],
  hipFlexors: ['iliacus', 'psoas_major', 'tensor_fasciae_latae', 'sartorius'],
  quads: ['rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'vastus_intermedius'],
  hamstrings: ['biceps_femoris_long', 'biceps_femoris_short', 'semitendinosus', 'semimembranosus'],
  adductors: ['adductor_magnus', 'adductor_longus', 'adductor_brevis', 'gracilis', 'pectineus'],
  calves: ['gastrocnemius_lateral', 'gastrocnemius_medial', 'soleus', 'plantaris'],
  tibialis: ['tibialis_anterior', 'extensor_digitorum_longus', 'extensor_hallucis_longus', 'fibularis_tertius'],
};

for (const id of MUSCLE_IDS) {
  for (const key of MODEL_KEYS[id]) MODEL_KEY_TO_MUSCLE[key] = id;
}

/** Model meshes that intentionally stay uncoloured. */
export const UNTRACKED_MODEL_KEYS = [
  'serratus_anterior', 'piriformis', 'quadratus_femoris', 'obturator_internus', 'obturator_externus',
  'gemellus_inferior', 'gemellus_superior', 'tibialis_posterior', 'fibularis_longus', 'fibularis_brevis',
  'flexor_digitorum_longus', 'flexor_hallucis_longus', 'popliteus',
];
