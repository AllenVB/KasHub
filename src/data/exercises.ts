import type { MuscleId } from './muscles';

export type Category = 'Göğüs' | 'Sırt' | 'Omuz' | 'Kol' | 'Bacak' | 'Karın';

export interface Exercise {
  id: string;
  name: string;
  category: Category;
  /** Each set counts as 1 set for these muscles. */
  primary: MuscleId[];
  /** Each set counts as half a set for these muscles. */
  secondary: MuscleId[];
}

function ex(id: string, name: string, category: Category, primary: MuscleId[], secondary: MuscleId[] = []): Exercise {
  return { id, name, category, primary, secondary };
}

export const CATEGORIES: Category[] = ['Göğüs', 'Sırt', 'Omuz', 'Kol', 'Bacak', 'Karın'];

export const EXERCISES: Exercise[] = [
  ex('bench-press', 'Bench Press', 'Göğüs', ['chest'], ['triceps', 'frontDelt']),
  ex('incline-bench-press', 'Incline Bench Press', 'Göğüs', ['chest'], ['frontDelt', 'triceps']),
  ex('decline-bench-press', 'Decline Bench Press', 'Göğüs', ['chest'], ['triceps']),
  ex('dumbbell-press', 'Dumbbell Press', 'Göğüs', ['chest'], ['triceps', 'frontDelt']),
  ex('incline-dumbbell-press', 'Incline Dumbbell Press', 'Göğüs', ['chest'], ['frontDelt', 'triceps']),
  ex('chest-press-machine', 'Chest Press (makine)', 'Göğüs', ['chest'], ['triceps', 'frontDelt']),
  ex('push-up', 'Şınav', 'Göğüs', ['chest'], ['triceps', 'frontDelt', 'abs']),
  ex('dips', 'Dips', 'Göğüs', ['chest', 'triceps'], ['frontDelt']),
  ex('cable-fly', 'Cable Crossover', 'Göğüs', ['chest'], ['frontDelt']),
  ex('pec-deck', 'Pec Deck / Fly', 'Göğüs', ['chest']),

  ex('deadlift', 'Deadlift', 'Sırt', ['glutes', 'hamstrings', 'lowerBack'], ['quads', 'traps', 'upperBack', 'lats', 'forearms']),
  ex('pull-up', 'Barfiks', 'Sırt', ['lats'], ['biceps', 'upperBack', 'rearDelt', 'forearms']),
  ex('chin-up', 'Chin-up (ters tutuş)', 'Sırt', ['lats', 'biceps'], ['upperBack', 'forearms']),
  ex('lat-pulldown', 'Lat Pulldown', 'Sırt', ['lats'], ['biceps', 'upperBack', 'rearDelt']),
  ex('barbell-row', 'Barbell Row', 'Sırt', ['upperBack', 'lats'], ['rearDelt', 'biceps', 'traps', 'lowerBack']),
  ex('dumbbell-row', 'Tek Kol Dumbbell Row', 'Sırt', ['lats', 'upperBack'], ['rearDelt', 'biceps']),
  ex('cable-row', 'Seated Cable Row', 'Sırt', ['upperBack', 'lats'], ['biceps', 'rearDelt', 'traps']),
  ex('t-bar-row', 'T-Bar Row', 'Sırt', ['upperBack', 'lats'], ['biceps', 'rearDelt', 'traps']),
  ex('straight-arm-pulldown', 'Straight Arm Pulldown', 'Sırt', ['lats']),
  ex('shrug', 'Shrug', 'Sırt', ['traps'], ['forearms']),
  ex('back-extension', 'Hyperextension', 'Sırt', ['lowerBack'], ['glutes', 'hamstrings']),

  ex('overhead-press', 'Overhead Press', 'Omuz', ['frontDelt'], ['sideDelt', 'triceps', 'traps']),
  ex('dumbbell-shoulder-press', 'Dumbbell Shoulder Press', 'Omuz', ['frontDelt'], ['sideDelt', 'triceps']),
  ex('arnold-press', 'Arnold Press', 'Omuz', ['frontDelt'], ['sideDelt', 'triceps']),
  ex('lateral-raise', 'Lateral Raise', 'Omuz', ['sideDelt'], ['traps']),
  ex('front-raise', 'Front Raise', 'Omuz', ['frontDelt']),
  ex('reverse-fly', 'Reverse Fly', 'Omuz', ['rearDelt'], ['upperBack']),
  ex('face-pull', 'Face Pull', 'Omuz', ['rearDelt'], ['rotatorCuff', 'upperBack', 'traps']),
  ex('upright-row', 'Upright Row', 'Omuz', ['sideDelt', 'traps'], ['biceps']),
  ex('external-rotation', 'External Rotation', 'Omuz', ['rotatorCuff']),
  ex('neck-curl', 'Neck Curl', 'Omuz', ['neck']),

  ex('barbell-curl', 'Barbell Curl', 'Kol', ['biceps'], ['forearms']),
  ex('dumbbell-curl', 'Dumbbell Curl', 'Kol', ['biceps'], ['forearms']),
  ex('hammer-curl', 'Hammer Curl', 'Kol', ['biceps', 'forearms']),
  ex('preacher-curl', 'Preacher Curl', 'Kol', ['biceps']),
  ex('cable-curl', 'Cable Curl', 'Kol', ['biceps'], ['forearms']),
  ex('triceps-pushdown', 'Triceps Pushdown', 'Kol', ['triceps']),
  ex('skull-crusher', 'Skull Crusher', 'Kol', ['triceps']),
  ex('overhead-triceps-extension', 'Overhead Triceps Extension', 'Kol', ['triceps']),
  ex('close-grip-bench', 'Close Grip Bench Press', 'Kol', ['triceps'], ['chest', 'frontDelt']),
  ex('wrist-curl', 'Wrist Curl', 'Kol', ['forearms']),

  ex('back-squat', 'Squat', 'Bacak', ['quads', 'glutes'], ['adductors', 'lowerBack']),
  ex('front-squat', 'Front Squat', 'Bacak', ['quads'], ['glutes', 'adductors', 'abs']),
  ex('leg-press', 'Leg Press', 'Bacak', ['quads'], ['glutes', 'adductors']),
  ex('hack-squat', 'Hack Squat', 'Bacak', ['quads'], ['glutes', 'adductors']),
  ex('lunge', 'Lunge', 'Bacak', ['quads', 'glutes'], ['adductors', 'hamstrings']),
  ex('bulgarian-split-squat', 'Bulgarian Split Squat', 'Bacak', ['quads', 'glutes'], ['adductors']),
  ex('romanian-deadlift', 'Romanian Deadlift', 'Bacak', ['hamstrings', 'glutes'], ['lowerBack', 'forearms']),
  ex('leg-curl', 'Leg Curl', 'Bacak', ['hamstrings']),
  ex('leg-extension', 'Leg Extension', 'Bacak', ['quads']),
  ex('hip-thrust', 'Hip Thrust', 'Bacak', ['glutes'], ['hamstrings']),
  ex('hip-abduction', 'Hip Abduction', 'Bacak', ['glutes']),
  ex('hip-adduction', 'Hip Adduction', 'Bacak', ['adductors']),
  ex('standing-calf-raise', 'Standing Calf Raise', 'Bacak', ['calves']),
  ex('seated-calf-raise', 'Seated Calf Raise', 'Bacak', ['calves']),
  ex('tibialis-raise', 'Tibialis Raise', 'Bacak', ['tibialis']),

  ex('crunch', 'Crunch', 'Karın', ['abs']),
  ex('cable-crunch', 'Cable Crunch', 'Karın', ['abs'], ['obliques']),
  ex('hanging-leg-raise', 'Hanging Leg Raise', 'Karın', ['abs', 'hipFlexors'], ['obliques', 'forearms']),
  ex('ab-wheel', 'Ab Wheel', 'Karın', ['abs'], ['obliques', 'lats']),
  ex('russian-twist', 'Russian Twist', 'Karın', ['obliques'], ['abs']),
  ex('side-bend', 'Side Bend', 'Karın', ['obliques'], ['lowerBack']),
];

export const EXERCISE_BY_ID: ReadonlyMap<string, Exercise> = new Map(EXERCISES.map((e) => [e.id, e]));

/** Exercises that train a muscle, split by whether it is a main or helping muscle. */
export function exercisesFor(muscle: MuscleId): { primary: Exercise[]; secondary: Exercise[] } {
  return {
    primary: EXERCISES.filter((e) => e.primary.includes(muscle)),
    secondary: EXERCISES.filter((e) => e.secondary.includes(muscle)),
  };
}

/** Lower-cases Turkish-aware and treats ı/i as the same letter, so "incline" and "şınav" both match. */
function fold(text: string): string {
  return text.toLocaleLowerCase('tr').replace(/ı/g, 'i');
}

export function searchExercises(query: string, category: Category | null): Exercise[] {
  const needle = fold(query.trim());
  return EXERCISES.filter((e) => (!category || e.category === category) && fold(e.name).includes(needle));
}
