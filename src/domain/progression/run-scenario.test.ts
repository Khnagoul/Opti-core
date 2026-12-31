import { describe, expect, it } from 'vitest';
import { createFloorPlayerSnapshot } from './floors';
import { getEffectiveStat } from '../shared/stats';
import {
  createRunBuild,
  prepareInitialRun,
  prepareNextRunFloor,
} from './run-scenario';

describe('progression de la démonstration', () => {
  it('prépare des étages successifs avec des builds de référence croissants', () => {
    const initial = prepareInitialRun();
    const second = prepareNextRunFloor(initial.floor);
    const third = prepareNextRunFloor(second.floor);

    expect(initial.floor.depth).toBe(1);
    expect(second.floor.depth).toBe(2);
    expect(third.floor.depth).toBe(3);
    expect(second.floor.combats[0].maxHp).toBeGreaterThan(initial.floor.combats[0].maxHp);
    expect(third.floor.boss.maxHp).toBeGreaterThan(second.floor.boss.maxHp);
    expect(createFloorPlayerSnapshot(third.build).maxHp).toBeGreaterThan(
      createFloorPlayerSnapshot(second.build).maxHp,
    );
  });

  it('ajoute les bonus de Force et d’Endurance à partir de l’étage 3', () => {
    const second = createFloorPlayerSnapshot(createRunBuild(2));
    const third = createFloorPlayerSnapshot(createRunBuild(3));

    expect(getEffectiveStat(third.stats, 'strength')).toBe(
      getEffectiveStat(second.stats, 'strength') + 30,
    );
    expect(getEffectiveStat(third.stats, 'stamina')).toBe(
      getEffectiveStat(second.stats, 'stamina') + 30,
    );
    expect(() => createRunBuild(0)).toThrow(/Profondeur/);
  });
});
