import { createDeeperOptimizedFloorBuild, createOptimizedFloorBuild } from './floor-scenario';
import {
  createFloor,
  descendFloor,
  type FloorDefinition,
  type FloorPlayerBuild,
} from './floors';

export interface RunFloorPreparation {
  readonly floor: FloorDefinition;
  readonly build: FloorPlayerBuild;
}

export function createRunBuild(depth: number): FloorPlayerBuild {
  if (!Number.isInteger(depth) || depth < 1) {
    throw new Error('Profondeur de run invalide');
  }
  if (depth === 1) {
    return createOptimizedFloorBuild();
  }

  const build = createDeeperOptimizedFloorBuild();
  if (depth === 2) {
    return build;
  }

  const bonus = (depth - 2) * 30;
  return {
    ...build,
    baseStats: [
      ...(build.baseStats ?? []),
      { stat: 'strength', value: bonus, unit: 'flat' },
      { stat: 'stamina', value: bonus, unit: 'flat' },
    ],
  };
}

export function prepareInitialRun(): RunFloorPreparation {
  const build = createRunBuild(1);
  return { build, floor: createFloor(1, build) };
}

export function prepareNextRunFloor(current: FloorDefinition): RunFloorPreparation {
  const build = createRunBuild(current.depth + 1);
  return { build, floor: descendFloor(current, build) };
}
