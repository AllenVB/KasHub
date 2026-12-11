import { searchExercises } from '../src/data/exercises';

describe('searchExercises', () => {
  it('shouldMatchEnglishNamesWithCapitalI', () => {
    expect(searchExercises('incline', null).map((e) => e.id)).toContain('incline-bench-press');
  });

  it('shouldMatchTurkishNamesWithDotlessI', () => {
    expect(searchExercises('şınav', null).map((e) => e.id)).toContain('push-up');
    expect(searchExercises('ŞINAV', null).map((e) => e.id)).toContain('push-up');
  });

  it('shouldFilterByCategory', () => {
    const result = searchExercises('', 'Kol');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((e) => e.category === 'Kol')).toBe(true);
  });
});
