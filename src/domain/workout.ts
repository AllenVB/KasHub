import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_IDS, type MuscleId } from '../data/muscles';
import type { Entry } from './program';
import { SECONDARY_WEIGHT, type Volume } from './volume';

export interface LoggedSet {
  reps: number;
  /** Kilograms; null when the user did not enter a weight (e.g. bodyweight). */
  weight: number | null;
  done: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  sets: LoggedSet[];
}

export interface Workout {
  id: string;
  /** ISO timestamps. */
  startedAt: string;
  finishedAt: string | null;
  /** Weekday index of the plan it came from, Monday = 0. */
  day: number;
  exercises: LoggedExercise[];
}

export type History = Workout[];

export const WEIGHT_LIMITS = { min: 0, max: 500 } as const;

/** Builds a session from a day of the plan, pre-filling last time's weights for each exercise. */
export function startWorkout(entries: Entry[], day: number, history: History, now: Date, id: string): Workout {
  return {
    id,
    startedAt: now.toISOString(),
    finishedAt: null,
    day,
    exercises: entries.map((entry) => {
      const previous = previousSets(history, entry.exerciseId);
      return {
        exerciseId: entry.exerciseId,
        sets: Array.from({ length: entry.sets }, (_, i) => ({
          reps: entry.reps,
          weight: previous[i]?.weight ?? previous.at(-1)?.weight ?? null,
          done: false,
        })),
      };
    }),
  };
}

function mapSet(workout: Workout, exercise: number, set: number, update: (s: LoggedSet) => LoggedSet): Workout {
  return {
    ...workout,
    exercises: workout.exercises.map((e, i) =>
      i === exercise ? { ...e, sets: e.sets.map((s, j) => (j === set ? update(s) : s)) } : e,
    ),
  };
}

export function toggleSet(workout: Workout, exercise: number, set: number): Workout {
  return mapSet(workout, exercise, set, (s) => ({ ...s, done: !s.done }));
}

export function setReps(workout: Workout, exercise: number, set: number, reps: number): Workout {
  return mapSet(workout, exercise, set, (s) => ({ ...s, reps: Math.max(1, Math.min(100, Math.round(reps))) }));
}

export function setWeight(workout: Workout, exercise: number, set: number, weight: number | null): Workout {
  const clean =
    weight === null || !Number.isFinite(weight)
      ? null
      : Math.max(WEIGHT_LIMITS.min, Math.min(WEIGHT_LIMITS.max, Math.round(weight * 4) / 4));
  return mapSet(workout, exercise, set, (s) => ({ ...s, weight: clean }));
}

/** Adds a set copying the last one, as gym logs do. */
export function addSet(workout: Workout, exercise: number): Workout {
  return {
    ...workout,
    exercises: workout.exercises.map((e, i) => {
      if (i !== exercise) return e;
      const last = e.sets.at(-1) ?? { reps: 10, weight: null, done: false };
      return { ...e, sets: [...e.sets, { ...last, done: false }] };
    }),
  };
}

export function doneSets(workout: Workout): number {
  return workout.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.done).length, 0);
}

/** Total kilograms moved in completed sets. */
export function tonnage(workout: Workout): number {
  return workout.exercises.reduce(
    (sum, e) => sum + e.sets.reduce((acc, s) => acc + (s.done && s.weight ? s.weight * s.reps : 0), 0),
    0,
  );
}

/** Fractional sets per muscle from completed sets only. */
export function workoutVolume(workout: Workout): Volume {
  const volume = Object.fromEntries(MUSCLE_IDS.map((id) => [id, 0])) as Volume;
  for (const logged of workout.exercises) {
    const exercise = EXERCISE_BY_ID.get(logged.exerciseId);
    if (!exercise) continue;
    const done = logged.sets.filter((s) => s.done).length;
    for (const muscle of exercise.primary) volume[muscle] += done;
    for (const muscle of exercise.secondary) volume[muscle] += done * SECONDARY_WEIGHT;
  }
  return volume;
}

/** Stamps the end time and drops exercises with no completed set. Null if nothing was done. */
export function finishWorkout(workout: Workout, now: Date): Workout | null {
  const exercises = workout.exercises
    .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
    .filter((e) => e.sets.length > 0);
  if (exercises.length === 0) return null;
  return { ...workout, exercises, finishedAt: now.toISOString() };
}

/** Sets of the most recent finished workout that included this exercise. */
export function previousSets(history: History, exerciseId: string): LoggedSet[] {
  for (let i = history.length - 1; i >= 0; i--) {
    const found = history[i].exercises.find((e) => e.exerciseId === exerciseId);
    if (found) return found.sets;
  }
  return [];
}

/** Epley estimate of a one-rep max; only meaningful for sets of about 12 reps or fewer. */
export function estimatedOneRepMax(weight: number, reps: number): number {
  return reps === 1 ? weight : weight * (1 + reps / 30);
}

export interface BestSet {
  weight: number;
  reps: number;
  oneRepMax: number;
  date: string;
}

/** The logged set with the highest estimated one-rep max for an exercise. */
export function bestSet(history: History, exerciseId: string): BestSet | null {
  let best: BestSet | null = null;
  for (const workout of history) {
    for (const e of workout.exercises) {
      if (e.exerciseId !== exerciseId) continue;
      for (const s of e.sets) {
        if (!s.done || !s.weight) continue;
        const oneRepMax = estimatedOneRepMax(s.weight, s.reps);
        if (!best || oneRepMax > best.oneRepMax) {
          best = { weight: s.weight, reps: s.reps, oneRepMax, date: workout.finishedAt ?? workout.startedAt };
        }
      }
    }
  }
  return best;
}

/**
 * Rough recovery model. Morán-Navarro et al. 2017 found performance came back within
 * 24–48 h after sets short of failure and took longer after failure; here a session needs
 * 24 h plus 6 h per fractional set, capped at 72 h (4 sets → 48 h, 8+ sets → 72 h).
 */
export const BASE_RECOVERY_HOURS = 24;
export const HOURS_PER_SET = 6;
export const MAX_RECOVERY_HOURS = 72;

export function recoveryHours(sets: number): number {
  return Math.min(MAX_RECOVERY_HOURS, BASE_RECOVERY_HOURS + HOURS_PER_SET * sets);
}

/**
 * Recovery per muscle from 0 (just trained) to 1 (recovered), or null when the muscle was
 * not trained in the last 72 h. The least recovered session counts.
 */
export function recoveryOf(history: History, now: Date): Record<MuscleId, number | null> {
  const result = Object.fromEntries(MUSCLE_IDS.map((id) => [id, null])) as Record<MuscleId, number | null>;
  for (const workout of history) {
    const finished = new Date(workout.finishedAt ?? workout.startedAt).getTime();
    const hours = (now.getTime() - finished) / 3_600_000;
    if (hours < 0 || hours >= MAX_RECOVERY_HOURS) continue;
    const volume = workoutVolume(workout);
    for (const muscle of MUSCLE_IDS) {
      if (volume[muscle] <= 0) continue;
      const level = Math.min(1, hours / recoveryHours(volume[muscle]));
      const current = result[muscle];
      result[muscle] = current === null ? level : Math.min(current, level);
    }
  }
  return result;
}

export const RECOVERY_BANDS = [
  { below: 0.5, color: '#ef4444', label: 'Yorgun' },
  { below: 0.85, color: '#f97316', label: 'Toparlanıyor' },
  { below: 1, color: '#facc15', label: 'Neredeyse hazır' },
  { below: Infinity, color: '#22c55e', label: 'Hazır' },
] as const;

export const NOT_TRAINED_COLOR = '#6b7280';

export function recoveryColor(level: number | null): string {
  if (level === null) return NOT_TRAINED_COLOR;
  return RECOVERY_BANDS.find((b) => level < b.below)?.color ?? NOT_TRAINED_COLOR;
}

export function recoveryLabel(level: number | null): string {
  if (level === null) return 'Son 3 günde çalışılmadı';
  return RECOVERY_BANDS.find((b) => level < b.below)?.label ?? 'Hazır';
}

function isLoggedSet(value: unknown): value is LoggedSet {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.reps === 'number' &&
    (s.weight === null || typeof s.weight === 'number') &&
    typeof s.done === 'boolean'
  );
}

/** Reads stored history, skipping malformed workouts instead of losing all of it. */
export function parseHistory(json: string): History {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) throw new Error('History must be an array');
  return data.filter((w): w is Workout => {
    if (typeof w !== 'object' || w === null) return false;
    const r = w as Record<string, unknown>;
    return (
      typeof r.id === 'string' &&
      typeof r.startedAt === 'string' &&
      (r.finishedAt === null || typeof r.finishedAt === 'string') &&
      typeof r.day === 'number' &&
      Array.isArray(r.exercises) &&
      r.exercises.every(
        (e: unknown) =>
          typeof e === 'object' &&
          e !== null &&
          typeof (e as Record<string, unknown>).exerciseId === 'string' &&
          Array.isArray((e as Record<string, unknown>).sets) &&
          ((e as Record<string, unknown>).sets as unknown[]).every(isLoggedSet),
      )
    );
  });
}
