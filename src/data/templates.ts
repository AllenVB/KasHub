export type TemplateRow = readonly [exerciseId: string, sets: number, reps: number];

export interface Template {
  id: string;
  name: string;
  description: string;
  /** One list per weekday, Monday first. */
  days: readonly (readonly TemplateRow[])[];
}

const REST: readonly TemplateRow[] = [];

const FULL_A: readonly TemplateRow[] = [
  ['back-squat', 3, 8], ['bench-press', 3, 8], ['barbell-row', 3, 8],
  ['romanian-deadlift', 3, 8], ['overhead-press', 2, 10], ['barbell-curl', 2, 12], ['crunch', 3, 15],
];
const FULL_B: readonly TemplateRow[] = [
  ['leg-press', 3, 10], ['incline-dumbbell-press', 3, 10], ['lat-pulldown', 3, 10],
  ['leg-curl', 3, 10], ['lateral-raise', 3, 15], ['triceps-pushdown', 2, 12], ['hanging-leg-raise', 3, 12],
];

const UPPER_A: readonly TemplateRow[] = [
  ['bench-press', 3, 6], ['barbell-row', 3, 6], ['overhead-press', 3, 8], ['lat-pulldown', 3, 10],
  ['incline-dumbbell-press', 2, 10], ['barbell-curl', 2, 10], ['triceps-pushdown', 2, 10],
];
const LOWER_A: readonly TemplateRow[] = [
  ['back-squat', 4, 6], ['romanian-deadlift', 3, 8], ['leg-press', 3, 10], ['leg-curl', 3, 10],
  ['standing-calf-raise', 4, 12], ['cable-crunch', 3, 12],
];
const UPPER_B: readonly TemplateRow[] = [
  ['incline-bench-press', 3, 8], ['cable-row', 3, 10], ['dumbbell-shoulder-press', 3, 10], ['pull-up', 3, 8],
  ['lateral-raise', 3, 15], ['dumbbell-curl', 2, 12], ['skull-crusher', 2, 12],
];
const LOWER_B: readonly TemplateRow[] = [
  ['front-squat', 3, 8], ['hip-thrust', 3, 10], ['bulgarian-split-squat', 3, 10], ['leg-extension', 3, 12],
  ['seated-calf-raise', 4, 15], ['hanging-leg-raise', 3, 12],
];

const PUSH_A: readonly TemplateRow[] = [
  ['bench-press', 3, 8], ['incline-dumbbell-press', 3, 10], ['overhead-press', 3, 8],
  ['lateral-raise', 3, 15], ['triceps-pushdown', 3, 12],
];
const PUSH_B: readonly TemplateRow[] = [
  ['incline-bench-press', 3, 8], ['dumbbell-shoulder-press', 3, 10], ['pec-deck', 2, 12],
  ['lateral-raise', 3, 15], ['overhead-triceps-extension', 3, 12],
];
const PULL_A: readonly TemplateRow[] = [
  ['pull-up', 3, 8], ['barbell-row', 3, 8], ['face-pull', 3, 15], ['barbell-curl', 3, 10], ['hammer-curl', 2, 12],
];
const PULL_B: readonly TemplateRow[] = [
  ['lat-pulldown', 3, 10], ['cable-row', 3, 10], ['reverse-fly', 3, 15], ['dumbbell-curl', 3, 12], ['shrug', 3, 12],
];
const LEGS_A: readonly TemplateRow[] = [
  ['back-squat', 4, 6], ['romanian-deadlift', 3, 8], ['leg-extension', 3, 12], ['leg-curl', 3, 10],
  ['standing-calf-raise', 4, 12], ['hanging-leg-raise', 3, 12],
];
const LEGS_B: readonly TemplateRow[] = [
  ['leg-press', 4, 10], ['hip-thrust', 3, 10], ['bulgarian-split-squat', 3, 10], ['leg-curl', 3, 12],
  ['seated-calf-raise', 4, 15], ['cable-crunch', 3, 12],
];

export const TEMPLATES: Template[] = [
  {
    id: 'full-body-3',
    name: 'Tüm vücut · 3 gün',
    description: 'Pzt, Çar, Cum. Yeni başlayanlar için, haftalık set sayıları ılımlı.',
    days: [FULL_A, REST, FULL_B, REST, FULL_A, REST, REST],
  },
  {
    id: 'upper-lower-4',
    name: 'Üst / Alt · 4 gün',
    description: 'Pzt üst, Sal alt, Per üst, Cum alt.',
    days: [UPPER_A, LOWER_A, REST, UPPER_B, LOWER_B, REST, REST],
  },
  {
    id: 'ppl-6',
    name: 'İtiş / Çekiş / Bacak · 6 gün',
    description: 'Haftada iki tur, Pazar dinlenme. Yoğun, deneyimliler için.',
    days: [PUSH_A, PULL_A, LEGS_A, PUSH_B, PULL_B, LEGS_B, REST],
  },
];
