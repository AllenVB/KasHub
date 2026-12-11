import { summarizeDay } from '../src/domain/session';

describe('summarizeDay', () => {
  it('shouldReturnZerosWhenDayIsEmpty', () => {
    expect(summarizeDay([])).toEqual({ exercises: 0, sets: 0, minutes: 0 });
  });

  it('shouldCountSetsAndRoundMinutesToFive', () => {
    const entries = [
      { id: 'a', exerciseId: 'bench-press', sets: 3, reps: 8 },
      { id: 'b', exerciseId: 'barbell-row', sets: 4, reps: 10 },
    ];
    // 7 sets × 2.5 min = 17.5 → 20
    expect(summarizeDay(entries)).toEqual({ exercises: 2, sets: 7, minutes: 20 });
  });
});
