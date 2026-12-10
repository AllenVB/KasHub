import { EXERCISE_BY_ID } from '../data/exercises';
import type { Template } from '../data/templates';

export const DAY_NAMES = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'] as const;
export const DAY_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] as const;

export const SET_LIMITS = { min: 1, max: 20 } as const;
export const REP_LIMITS = { min: 1, max: 100 } as const;

export interface Entry {
  id: string;
  exerciseId: string;
  sets: number;
  reps: number;
}

/** One list of entries per weekday, Monday first. The week repeats. */
export type Program = Entry[][];

export function emptyProgram(): Program {
  return DAY_NAMES.map(() => []);
}

export function clamp(value: number, limits: { min: number; max: number }): number {
  if (!Number.isFinite(value)) return limits.min;
  return Math.min(limits.max, Math.max(limits.min, Math.round(value)));
}

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function programFromTemplate(template: Template, newId: () => string = makeId): Program {
  return template.days.map((rows) =>
    rows.map(([exerciseId, sets, reps]) => ({ id: newId(), exerciseId, sets, reps })),
  );
}

/** Appends copies of the entries of one day to another day. */
export function copyDay(program: Program, from: number, to: number, newId: () => string = makeId): Program {
  if (from === to) return program;
  const copies = program[from].map((entry) => ({ ...entry, id: newId() }));
  return program.map((entries, i) => (i === to ? [...entries, ...copies] : entries));
}

export function clearDay(program: Program, day: number): Program {
  return program.map((entries, i) => (i === day ? [] : entries));
}

export function addEntry(program: Program, day: number, entry: Entry): Program {
  const safe = { ...entry, sets: clamp(entry.sets, SET_LIMITS), reps: clamp(entry.reps, REP_LIMITS) };
  return program.map((entries, i) => (i === day ? [...entries, safe] : entries));
}

export function updateEntry(program: Program, day: number, id: string, sets: number, reps: number): Program {
  return program.map((entries, i) =>
    i === day
      ? entries.map((e) => (e.id === id ? { ...e, sets: clamp(sets, SET_LIMITS), reps: clamp(reps, REP_LIMITS) } : e))
      : entries,
  );
}

export function removeEntry(program: Program, day: number, id: string): Program {
  return program.map((entries, i) => (i === day ? entries.filter((e) => e.id !== id) : entries));
}

function isEntry(value: unknown): value is Entry {
  if (typeof value !== 'object' || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === 'string' &&
    typeof e.exerciseId === 'string' &&
    EXERCISE_BY_ID.has(e.exerciseId) &&
    typeof e.sets === 'number' &&
    typeof e.reps === 'number'
  );
}

/** Reads stored JSON, dropping anything that is not a valid entry. Throws on malformed JSON. */
export function parseProgram(json: string): Program {
  const data: unknown = JSON.parse(json);
  return emptyProgram().map((_, day) => {
    const entries: unknown = Array.isArray(data) ? data[day] : undefined;
    if (!Array.isArray(entries)) return [];
    return entries
      .filter(isEntry)
      .map((e) => ({ ...e, sets: clamp(e.sets, SET_LIMITS), reps: clamp(e.reps, REP_LIMITS) }));
  });
}
