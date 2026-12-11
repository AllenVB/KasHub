import type { Entry } from './program';

/**
 * Minutes one working set takes including the rest after it: roughly 40 s of lifting
 * plus about 2 min rest, inside the 1.5–3 min range the rest-interval research supports.
 */
export const MINUTES_PER_SET = 2.5;

export interface DaySummary {
  exercises: number;
  sets: number;
  /** Rough session length in minutes, rounded to 5. */
  minutes: number;
}

export function summarizeDay(entries: Entry[]): DaySummary {
  const sets = entries.reduce((sum, e) => sum + e.sets, 0);
  return { exercises: entries.length, sets, minutes: Math.round((sets * MINUTES_PER_SET) / 5) * 5 };
}
