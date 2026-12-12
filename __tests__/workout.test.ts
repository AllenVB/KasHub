import { gapsIn } from '../src/domain/balance';
import { emptyProgram } from '../src/domain/program';
import {
  addSet,
  bestSet,
  doneSets,
  finishWorkout,
  parseHistory,
  previousSets,
  recoveryColor,
  recoveryHours,
  recoveryOf,
  setWeight,
  startWorkout,
  toggleSet,
  tonnage,
  type Workout,
} from '../src/domain/workout';

const NOW = new Date('2026-12-10T18:00:00Z');
const bench = { id: 'e1', exerciseId: 'bench-press', sets: 3, reps: 8 };

function logged(hoursAgo: number, sets: { weight: number | null; reps: number }[], exerciseId = 'bench-press'): Workout {
  const at = new Date(NOW.getTime() - hoursAgo * 3_600_000).toISOString();
  return {
    id: `w${hoursAgo}`,
    startedAt: at,
    finishedAt: at,
    day: 0,
    exercises: [{ exerciseId, sets: sets.map((s) => ({ ...s, done: true })) }],
  };
}

describe('workout session', () => {
  it('shouldPrefillSetsAndLastWeightsWhenStarting', () => {
    const history = [logged(100, [{ weight: 60, reps: 8 }, { weight: 62.5, reps: 8 }])];
    const w = startWorkout([bench], 0, history, NOW, 'x');
    expect(w.exercises[0].sets).toEqual([
      { reps: 8, weight: 60, done: false },
      { reps: 8, weight: 62.5, done: false },
      { reps: 8, weight: 62.5, done: false },
    ]);
  });

  it('shouldCountDoneSetsAndTonnage', () => {
    let w = startWorkout([bench], 0, [], NOW, 'x');
    w = setWeight(w, 0, 0, 50);
    w = toggleSet(w, 0, 0);
    expect(doneSets(w)).toBe(1);
    expect(tonnage(w)).toBe(400);
  });

  it('shouldClampAndRoundWeight', () => {
    const w = startWorkout([bench], 0, [], NOW, 'x');
    expect(setWeight(w, 0, 0, 61.3).exercises[0].sets[0].weight).toBe(61.25);
    expect(setWeight(w, 0, 0, -5).exercises[0].sets[0].weight).toBe(0);
    expect(setWeight(w, 0, 0, Number.NaN).exercises[0].sets[0].weight).toBeNull();
  });

  it('shouldAddSetCopyingTheLastOneUndone', () => {
    const w = addSet(toggleSet(startWorkout([bench], 0, [], NOW, 'x'), 0, 2), 0);
    expect(w.exercises[0].sets).toHaveLength(4);
    expect(w.exercises[0].sets[3].done).toBe(false);
  });

  it('shouldKeepOnlyDoneSetsWhenFinishing', () => {
    const w = toggleSet(startWorkout([bench], 0, [], NOW, 'x'), 0, 1);
    const done = finishWorkout(w, NOW);
    expect(done?.exercises[0].sets).toHaveLength(1);
    expect(done?.finishedAt).toBe(NOW.toISOString());
  });

  it('shouldReturnNullWhenFinishingWithNothingDone', () => {
    expect(finishWorkout(startWorkout([bench], 0, [], NOW, 'x'), NOW)).toBeNull();
  });
});

describe('history', () => {
  it('shouldFindTheMostRecentSetsForAnExercise', () => {
    const history = [logged(200, [{ weight: 50, reps: 8 }]), logged(100, [{ weight: 55, reps: 8 }])];
    expect(previousSets(history, 'bench-press')[0].weight).toBe(55);
    expect(previousSets(history, 'squat')).toEqual([]);
  });

  it('shouldPickBestSetByEstimatedOneRepMax', () => {
    const history = [logged(200, [{ weight: 100, reps: 1 }, { weight: 80, reps: 10 }])];
    // 80 × (1 + 10/30) ≈ 106.7 beats a 100 kg single.
    expect(bestSet(history, 'bench-press')).toMatchObject({ weight: 80, reps: 10 });
    expect(bestSet(history, 'squat')).toBeNull();
  });

  it('shouldSkipMalformedWorkoutsWhenParsing', () => {
    const good = logged(10, [{ weight: 50, reps: 5 }]);
    expect(parseHistory(JSON.stringify([good, { id: 3 }]))).toEqual([good]);
    expect(() => parseHistory('{}')).toThrow();
  });
});

describe('recovery', () => {
  it('shouldScaleRecoveryTimeWithSetsUpTo72Hours', () => {
    expect(recoveryHours(0)).toBe(24);
    expect(recoveryHours(4)).toBe(48);
    expect(recoveryHours(20)).toBe(72);
  });

  it('shouldBeHalfRecoveredHalfwayThrough', () => {
    // 4 bench sets → chest 4 sets → 48 h; 24 h later = 50 %.
    const level = recoveryOf([logged(24, Array(4).fill({ weight: 60, reps: 8 }))], NOW).chest;
    expect(level).toBeCloseTo(0.5);
  });

  it('shouldIgnoreSessionsOlderThan72HoursAndUntrainedMuscles', () => {
    const r = recoveryOf([logged(80, [{ weight: 60, reps: 8 }])], NOW);
    expect(r.chest).toBeNull();
    expect(r.quads).toBeNull();
    expect(recoveryColor(null)).toBe('#6b7280');
  });
});

describe('gaps', () => {
  it('shouldReturnNothingForAnEmptyPlan', () => {
    expect(gapsIn(emptyProgram())).toEqual([]);
  });

  it('shouldListUndertrainedMajorMusclesWithASuggestion', () => {
    const program = emptyProgram();
    program[0] = [{ id: 'a', exerciseId: 'bench-press', sets: 6, reps: 8 }];
    const gaps = gapsIn(program);
    const muscles = gaps.map((g) => g.muscle);
    expect(muscles).not.toContain('chest');
    expect(muscles).toContain('quads');
    expect(muscles).not.toContain('neck');
    expect(gaps.every((g) => g.suggestion !== undefined)).toBe(true);
  });
});
