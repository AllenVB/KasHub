import { ANATOMY_BASICS, REGIONS } from '../src/data/muscleInfo';
import { MUSCLE_IDS } from '../src/data/muscles';
import { TECHNIQUES, TECHNIQUE_BY_ID } from '../src/data/techniques';

describe('guide content', () => {
  it('shouldPlaceEveryMuscleInExactlyOneRegion', () => {
    const listed = REGIONS.flatMap((r) => r.muscles);
    expect([...listed].sort()).toEqual([...MUSCLE_IDS].sort());
  });

  it('shouldGiveEveryTechniqueFindingsAndHttpsSources', () => {
    expect(TECHNIQUE_BY_ID.size).toBe(TECHNIQUES.length);
    for (const t of TECHNIQUES) {
      expect(t.findings.length).toBeGreaterThan(0);
      expect(t.sources.length).toBeGreaterThan(0);
      for (const s of t.sources) expect(s.url).toMatch(/^https:\/\//);
    }
  });

  it('shouldHaveUniqueAnatomyTopics', () => {
    expect(new Set(ANATOMY_BASICS.map((t) => t.id)).size).toBe(ANATOMY_BASICS.length);
  });
});
