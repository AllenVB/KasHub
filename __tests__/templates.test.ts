import { EXERCISE_BY_ID, exercisesFor } from '../src/data/exercises';
import { MUSCLE_INFO } from '../src/data/muscleInfo';
import { MUSCLE_IDS } from '../src/data/muscles';
import { TEMPLATES } from '../src/data/templates';
import { SET_LIMITS, REP_LIMITS, clearDay, copyDay, emptyProgram, programFromTemplate } from '../src/domain/program';
import { warningsFor, weeklyVolume } from '../src/domain/volume';

describe('templates', () => {
  it.each(TEMPLATES.map((t) => [t.id, t] as const))('shouldBeValidAndWarningFreeWhen %s', (_id, template) => {
    expect(template.days).toHaveLength(7);
    for (const [exerciseId, sets, reps] of template.days.flat()) {
      expect(EXERCISE_BY_ID.has(exerciseId)).toBe(true);
      expect(sets).toBeGreaterThanOrEqual(SET_LIMITS.min);
      expect(sets).toBeLessThanOrEqual(SET_LIMITS.max);
      expect(reps).toBeGreaterThanOrEqual(REP_LIMITS.min);
      expect(reps).toBeLessThanOrEqual(REP_LIMITS.max);
    }
    expect(warningsFor(programFromTemplate(template))).toEqual([]);
  });

  it.each(TEMPLATES.map((t) => [t.id, t] as const))('shouldTrainMajorMusclesWhen %s', (_id, template) => {
    const weekly = weeklyVolume(programFromTemplate(template));
    for (const muscle of ['chest', 'lats', 'quads', 'hamstrings', 'glutes', 'biceps', 'triceps', 'sideDelt'] as const) {
      expect(weekly[muscle]).toBeGreaterThanOrEqual(4);
    }
    expect(MUSCLE_IDS.every((id) => weekly[id] <= 29)).toBe(true);
  });

  it('shouldGiveEveryEntryAUniqueId', () => {
    const ids = programFromTemplate(TEMPLATES[2]).flat().map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('day actions', () => {
  const base = programFromTemplate(TEMPLATES[0]);

  it('shouldAppendCopiesWithNewIdsWithoutMutating', () => {
    let n = 0;
    const next = copyDay(base, 0, 1, () => `copy-${n++}`);
    expect(next[1]).toHaveLength(base[0].length);
    expect(next[1].map((e) => e.exerciseId)).toEqual(base[0].map((e) => e.exerciseId));
    expect(next[1][0].id).toBe('copy-0');
    expect(base[1]).toEqual([]);
  });

  it('shouldIgnoreCopyOntoSameDay', () => {
    expect(copyDay(base, 0, 0)).toBe(base);
  });

  it('shouldClearOnlyTheChosenDay', () => {
    const next = clearDay(base, 0);
    expect(next[0]).toEqual([]);
    expect(next[2]).toEqual(base[2]);
    expect(clearDay(emptyProgram(), 3)[3]).toEqual([]);
  });
});

describe('muscle info', () => {
  it('shouldDescribeEveryMuscleGroup', () => {
    for (const id of MUSCLE_IDS) {
      expect(MUSCLE_INFO[id].latin.length).toBeGreaterThan(0);
      expect(MUSCLE_INFO[id].functions.length).toBeGreaterThan(0);
    }
  });

  it('shouldListMainExercisesForEveryMuscle', () => {
    expect(MUSCLE_IDS.filter((id) => exercisesFor(id).primary.length === 0)).toEqual([]);
  });
});
