import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_IDS, MUSCLE_LABELS, type MuscleId } from '../data/muscles';
import { DAY_NAMES, type Entry, type Program } from './program';

/** Pelland et al. 2025: indirect sets weighted as half a set ("fractional"). */
export const SECONDARY_WEIGHT = 0.5;
/** Remmert et al. 2025 preprint: little detectable extra hypertrophy beyond ~11 fractional sets per session. */
export const SESSION_LIMIT = 11;
/** Product heuristic: this many sets on two consecutive days triggers a recovery warning. */
export const BACK_TO_BACK_SETS = 6;

export type TierId = 'none' | 'low' | 'effective' | 'good' | 'diminishing' | 'excessive';

export interface Tier {
  id: TierId;
  /** Lowest weekly fractional set count that belongs to this tier. */
  from: number;
  color: string;
  label: string;
  range: string;
}

// Efficiency bands follow Table 3 of Pelland et al. 2025; the 30+ alert is a product decision.
export const TIERS: Tier[] = [
  { id: 'none', from: 0, color: '#6b7280', label: 'Çalışmıyor', range: '0' },
  { id: 'low', from: 0.5, color: '#3b82f6', label: 'Düşük', range: '0,5–3,5' },
  { id: 'effective', from: 4, color: '#86efac', label: 'Verimli', range: '4–10,5' },
  { id: 'good', from: 11, color: '#16a34a', label: 'İyi', range: '11–18,5' },
  { id: 'diminishing', from: 19, color: '#f97316', label: 'Verim düşük', range: '19–29,5' },
  { id: 'excessive', from: 30, color: '#ef4444', label: 'Aşırı', range: '30+' },
];

export function tierFor(sets: number): Tier {
  let result = TIERS[0];
  for (const tier of TIERS) if (sets >= tier.from) result = tier;
  return result;
}

export type Volume = Record<MuscleId, number>;

export function volumeOf(entries: Entry[]): Volume {
  const volume = Object.fromEntries(MUSCLE_IDS.map((id) => [id, 0])) as Volume;
  for (const entry of entries) {
    const exercise = EXERCISE_BY_ID.get(entry.exerciseId);
    if (!exercise) continue;
    for (const muscle of exercise.primary) volume[muscle] += entry.sets;
    for (const muscle of exercise.secondary) volume[muscle] += entry.sets * SECONDARY_WEIGHT;
  }
  return volume;
}

export function weeklyVolume(program: Program): Volume {
  return volumeOf(program.flat());
}

export interface Contribution {
  day: number;
  name: string;
  sets: number;
}

export function contributions(program: Program, muscle: MuscleId): Contribution[] {
  return program.flatMap((entries, day) =>
    entries.flatMap((entry) => {
      const sets = volumeOf([entry])[muscle];
      const exercise = EXERCISE_BY_ID.get(entry.exerciseId);
      return sets > 0 && exercise ? [{ day, name: exercise.name, sets }] : [];
    }),
  );
}

export interface Warning {
  id: string;
  muscle: MuscleId;
  severity: 'high' | 'medium';
  message: string;
}

export function formatSets(sets: number): string {
  return String(sets).replace('.', ',');
}

export function warningsFor(program: Program): Warning[] {
  const weekly = weeklyVolume(program);
  const daily = program.map(volumeOf);
  const warnings: Warning[] = [];

  for (const muscle of MUSCLE_IDS) {
    const name = MUSCLE_LABELS[muscle];
    const total = weekly[muscle];
    const tier = tierFor(total).id;

    if (tier === 'excessive') {
      warnings.push({
        id: `weekly-${muscle}`,
        muscle,
        severity: 'high',
        message: `${name}: haftada ${formatSets(total)} set, gereğinden fazla. Toparlanman yavaşlayabilir, set azalt.`,
      });
    } else if (tier === 'diminishing') {
      warnings.push({
        id: `weekly-${muscle}`,
        muscle,
        severity: 'medium',
        message: `${name}: haftada ${formatSets(total)} set. Ek setlerin getirisi düşük, toparlanmana dikkat et.`,
      });
    }

    daily.forEach((volume, day) => {
      if (volume[muscle] > SESSION_LIMIT) {
        warnings.push({
          id: `session-${muscle}-${day}`,
          muscle,
          severity: 'medium',
          message: `${name}: ${DAY_NAMES[day]} günü ${formatSets(volume[muscle])} set. ${SESSION_LIMIT} setten sonrasını başka güne böl.`,
        });
      }
      // The week repeats, so Sunday is followed by Monday.
      const next = (day + 1) % daily.length;
      if (volume[muscle] >= BACK_TO_BACK_SETS && daily[next][muscle] >= BACK_TO_BACK_SETS) {
        warnings.push({
          id: `rest-${muscle}-${day}`,
          muscle,
          severity: 'medium',
          message: `${name}: ${DAY_NAMES[day]} ve ${DAY_NAMES[next]} arka arkaya yoğun. 48 saat dolmadan toparlanma yavaşlayabilir.`,
        });
      }
    });
  }

  return warnings.sort((a, b) => Number(b.severity === 'high') - Number(a.severity === 'high'));
}
