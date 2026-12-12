import { exercisesFor, type Exercise } from '../data/exercises';
import { MUSCLE_IDS, type MuscleId } from '../data/muscles';
import type { Program } from './program';
import { weeklyVolume } from './volume';

/** Pelland et al. 2025: about 4 weekly sets is where growth clearly starts. */
export const MIN_EFFECTIVE_SETS = 4;

/** Small stabilisers that big lifts already cover; flagging them would be noise. */
const ACCESSORY: ReadonlySet<MuscleId> = new Set(['neck', 'tibialis', 'hipFlexors', 'rotatorCuff']);

export interface Gap {
  muscle: MuscleId;
  sets: number;
  /** A simple exercise that trains the muscle directly. */
  suggestion: Exercise | undefined;
}

/** Major muscles below the effective weekly minimum, least trained first. Empty for an empty plan. */
export function gapsIn(program: Program): Gap[] {
  if (program.every((day) => day.length === 0)) return [];
  const weekly = weeklyVolume(program);
  return MUSCLE_IDS.filter((m) => !ACCESSORY.has(m) && weekly[m] < MIN_EFFECTIVE_SETS)
    .sort((a, b) => weekly[a] - weekly[b])
    .map((muscle) => ({ muscle, sets: weekly[muscle], suggestion: exercisesFor(muscle).primary[0] }));
}
