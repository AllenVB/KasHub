import map from '../assets/anatomy/full-body-map.json';
import { EXERCISES } from '../src/data/exercises';
import { MODEL_KEY_TO_MUSCLE, MUSCLE_IDS, UNTRACKED_MODEL_KEYS } from '../src/data/muscles';
import { addEntry, emptyProgram, parseProgram, removeEntry, updateEntry, type Program } from '../src/domain/program';
import { contributions, tierFor, volumeOf, warningsFor, weeklyVolume } from '../src/domain/volume';

const entry = (id: string, exerciseId: string, sets: number) => ({ id, exerciseId, sets, reps: 10 });

function programWith(days: Record<number, [string, number][]>): Program {
  return emptyProgram().map((_, day) => (days[day] ?? []).map(([ex, sets], i) => entry(`${day}-${i}`, ex, sets)));
}

describe('data integrity', () => {
  it('shouldCoverEveryModelMuscleWhenMapped', () => {
    const unknown = map.muscles
      .map((m) => m.key)
      .filter((key) => !MODEL_KEY_TO_MUSCLE[key] && !UNTRACKED_MODEL_KEYS.includes(key));
    expect(unknown).toEqual([]);
  });

  it('shouldNotContainStaleModelKeysWhenCompared', () => {
    const modelKeys = new Set(map.muscles.map((m) => m.key));
    const stale = [...Object.keys(MODEL_KEY_TO_MUSCLE), ...UNTRACKED_MODEL_KEYS].filter((k) => !modelKeys.has(k));
    expect(stale).toEqual([]);
  });

  it('shouldHaveUniqueIdsAndNoDoubleCountedMuscle', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES) {
      const all = [...e.primary, ...e.secondary];
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it('shouldTrainEveryMuscleWithSomeExercise', () => {
    const trained = new Set(EXERCISES.flatMap((e) => [...e.primary, ...e.secondary]));
    expect(MUSCLE_IDS.filter((id) => !trained.has(id))).toEqual([]);
  });
});

describe('volume', () => {
  it('shouldCountSecondaryMusclesAsHalf', () => {
    const volume = volumeOf([entry('a', 'bench-press', 3)]);
    expect([volume.chest, volume.triceps, volume.frontDelt, volume.quads]).toEqual([3, 1.5, 1.5, 0]);
  });

  it.each([
    [0, 'none'], [0.5, 'low'], [3.5, 'low'], [4, 'effective'], [10.5, 'effective'], [11, 'good'],
    [18.5, 'good'], [19, 'diminishing'], [29.5, 'diminishing'], [30, 'excessive'],
  ])('shouldReturnTierForWeeklySets %s', (sets, tier) => {
    expect(tierFor(sets).id).toBe(tier);
  });

  it('shouldSumAcrossDaysAndListContributions', () => {
    const program = programWith({ 0: [['bench-press', 4]], 3: [['pec-deck', 3]] });
    expect(weeklyVolume(program).chest).toBe(7);
    expect(contributions(program, 'chest').map((c) => [c.day, c.sets])).toEqual([[0, 4], [3, 3]]);
  });
});

describe('warnings', () => {
  const ids = (program: Program) => warningsFor(program).map((w) => w.id);

  it('shouldStayQuietWhenProgramIsModerate', () => {
    expect(warningsFor(programWith({ 0: [['pec-deck', 5]], 3: [['pec-deck', 5]] }))).toEqual([]);
  });

  it('shouldWarnAboutSessionOnlyAboveElevenSets', () => {
    expect(ids(programWith({ 0: [['pec-deck', 11]] }))).toEqual([]);
    expect(ids(programWith({ 0: [['pec-deck', 12]] }))).toEqual(['session-chest-0']);
  });

  it('shouldWarnWhenSundayAndMondayAreBothHard', () => {
    expect(ids(programWith({ 0: [['leg-extension', 6]], 6: [['leg-extension', 6]] }))).toEqual(['rest-quads-6']);
  });

  it('shouldPutExcessiveVolumeFirst', () => {
    const program = programWith({ 0: [['pec-deck', 10]], 2: [['pec-deck', 10]], 4: [['pec-deck', 10]], 5: [['leg-curl', 12]] });
    const [first] = warningsFor(program);
    expect(first).toMatchObject({ id: 'weekly-chest', severity: 'high' });
    expect(first.message).toContain('yavaşlayabilir');
  });
});

describe('program', () => {
  it('shouldClampAddUpdateAndRemoveWithoutMutating', () => {
    const empty = emptyProgram();
    const added = addEntry(empty, 1, { id: 'a', exerciseId: 'leg-curl', sets: 99, reps: 0 });
    expect(added[1][0]).toMatchObject({ sets: 20, reps: 1 });
    expect(updateEntry(added, 1, 'a', 4, 12)[1][0]).toMatchObject({ sets: 4, reps: 12 });
    expect(removeEntry(added, 1, 'a')[1]).toEqual([]);
    expect(empty[1]).toEqual([]);
  });

  it('shouldDropInvalidEntriesWhenParsing', () => {
    const stored = JSON.stringify([[entry('a', 'leg-curl', 3), entry('b', 'unknown', 3), null]]);
    const parsed = parseProgram(stored);
    expect(parsed).toHaveLength(7);
    expect(parsed[0].map((e) => e.id)).toEqual(['a']);
  });

  it('shouldThrowWhenStoredJsonIsMalformed', () => {
    expect(() => parseProgram('{')).toThrow();
  });
});
