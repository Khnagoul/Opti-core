import { describe, expect, it } from 'vitest';
import { calculateDamage } from '../combat/combat';
import { getEffectiveStat } from '../shared/stats';
import {
  createBaseFloorBuild,
  createDeeperOptimizedFloorBuild,
  createOptimizedFloorBuild,
  createUnderoptimizedFloorBuild,
} from './floor-scenario';
import {
  createFloor,
  createFloorPlayerSnapshot,
  DEFAULT_FLOOR_BALANCE,
  descendFloor,
  evaluateBossCheck,
  FLOOR_COMBAT_COUNT,
  FLOOR_COMBAT_PROFILES,
  getBossRequiredDps,
  type FloorCombatProfile,
} from './floors';

const EXTENDED_FLOOR_COMBAT_PROFILES: readonly FloorCombatProfile[] = [
  ...FLOOR_COMBAT_PROFILES,
  { targetRounds: 5, armor: 30, damageRatio: 0.11 },
  { targetRounds: 6, armor: 40, damageRatio: 0.14 },
];

describe('structure et progression des étages', () => {
  it('compose chaque étage de trois combats puis d’un boss', () => {
    const floor = createFloor(1, createOptimizedFloorBuild());

    expect(FLOOR_COMBAT_COUNT).toBe(3);
    expect(floor.depth).toBe(1);
    expect(floor.combats).toHaveLength(3);
    expect(floor.combats.map((combat) => combat.id)).toEqual([
      'etage-1-combat-1',
      'etage-1-combat-2',
      'etage-1-combat-3',
    ]);
    expect(floor.boss.id).toBe('etage-1-boss');
    expect(floor.boss.roundLimit).toBe(10);
  });

  it('accepte des profils personnalisés avec cinq combats', () => {
    const floor = createFloor(
      1,
      createOptimizedFloorBuild(),
      DEFAULT_FLOOR_BALANCE,
      EXTENDED_FLOOR_COMBAT_PROFILES,
    );

    expect(floor.combats).toHaveLength(5);
    expect(floor.combats.map((combat) => combat.id)).toEqual([
      'etage-1-combat-1',
      'etage-1-combat-2',
      'etage-1-combat-3',
      'etage-1-combat-4',
      'etage-1-combat-5',
    ]);
    expect(floor.combats[3].maxHp).toBeGreaterThan(floor.combats[2].maxHp);
    expect(floor.combats[4].maxHp).toBeGreaterThan(floor.combats[3].maxHp);
    expect(floor.combats[3].baseDamage).toBeGreaterThan(floor.combats[2].baseDamage);
    expect(floor.combats[4].baseDamage).toBeGreaterThan(floor.combats[3].baseDamage);
  });

  it('rend chaque combat plus dur que le précédent', () => {
    const floor = createFloor(1, createOptimizedFloorBuild());
    const [first, second, third] = floor.combats;

    expect(floor.combats.map((combat) => combat.maxHp)).toEqual([21, 29, 35]);
    expect(second.maxHp).toBeGreaterThan(first.maxHp);
    expect(third.maxHp).toBeGreaterThan(second.maxHp);
    expect(second.baseDamage).toBeGreaterThan(first.baseDamage);
    expect(third.baseDamage).toBeGreaterThan(second.baseDamage);
    expect(getEffectiveStat(second.stats, 'armor')).toBeGreaterThan(getEffectiveStat(first.stats, 'armor'));
    expect(getEffectiveStat(third.stats, 'armor')).toBeGreaterThan(getEffectiveStat(second.stats, 'armor'));
  });

  it('exige un build de référence qui augmente réellement la difficulté en descendant', () => {
    const firstFloor = createFloor(1, createOptimizedFloorBuild());
    const secondFloor = descendFloor(firstFloor, createDeeperOptimizedFloorBuild());

    expect(secondFloor.depth).toBe(2);
    expect(secondFloor.combats.map((combat) => combat.maxHp)).toEqual([50, 65, 77]);
    for (let index = 0; index < FLOOR_COMBAT_COUNT; index += 1) {
      expect(secondFloor.combats[index].maxHp).toBeGreaterThan(firstFloor.combats[index].maxHp);
      expect(secondFloor.combats[index].baseDamage).toBeGreaterThan(firstFloor.combats[index].baseDamage);
    }
    expect(secondFloor.boss.maxHp).toBeGreaterThan(firstFloor.boss.maxHp);
    expect(secondFloor.boss.baseDamage).toBeGreaterThan(firstFloor.boss.baseDamage);
    expect(getBossRequiredDps(secondFloor.boss)).toBeGreaterThan(getBossRequiredDps(firstFloor.boss));

    expect(() => descendFloor(firstFloor, createOptimizedFloorBuild())).toThrow(/plus difficile/);
    expect(() => descendFloor(firstFloor, createBaseFloorBuild())).toThrow(/plus difficile/);
  });

  it('permet d’ajouter des combats en descendant mais pas d’en retirer', () => {
    const firstFloor = createFloor(1, createOptimizedFloorBuild());
    const deeperBuild = createDeeperOptimizedFloorBuild();
    const extendedFloor = descendFloor(
      firstFloor,
      deeperBuild,
      DEFAULT_FLOOR_BALANCE,
      EXTENDED_FLOOR_COMBAT_PROFILES,
    );

    expect(extendedFloor.combats).toHaveLength(5);
    for (let index = 0; index < extendedFloor.combats.length; index += 1) {
      const previous = firstFloor.combats[Math.min(index, firstFloor.combats.length - 1)];
      expect(extendedFloor.combats[index].maxHp).toBeGreaterThan(previous.maxHp);
      expect(extendedFloor.combats[index].baseDamage).toBeGreaterThan(previous.baseDamage);
    }

    const strongerBuild = {
      ...deeperBuild,
      baseStats: [
        ...(deeperBuild.baseStats ?? []),
        { stat: 'strength', value: 100, unit: 'flat' },
        { stat: 'stamina', value: 100, unit: 'flat' },
      ] as const,
    };
    expect(descendFloor(
      extendedFloor,
      strongerBuild,
      DEFAULT_FLOOR_BALANCE,
      EXTENDED_FLOOR_COMBAT_PROFILES,
    ).combats).toHaveLength(5);
    expect(() => descendFloor(
      extendedFloor,
      strongerBuild,
      DEFAULT_FLOOR_BALANCE,
      FLOOR_COMBAT_PROFILES,
    )).toThrow(/plus difficile/);
  });

  it('valide la profondeur, le build et les coefficients de calibration', () => {
    const build = createOptimizedFloorBuild();

    expect(() => createFloor(0, build)).toThrow(/Profondeur/);
    expect(() => createFloor(1, { equipment: [] })).toThrow(/arme valide/);
    expect(() => createFloor(1, build, {
      ...DEFAULT_FLOOR_BALANCE,
      bossDpsRatio: 1,
    })).toThrow(/Marge de DPS/);
    expect(() => createFloor(1, build, DEFAULT_FLOOR_BALANCE, [])).toThrow(/au moins 1 combat/);
    expect(() => createFloor(1, build, DEFAULT_FLOOR_BALANCE, [
      { targetRounds: 0, armor: 0, damageRatio: 0.03 },
    ])).toThrow(/Profil de combat invalide/);
  });
});

describe('stat check du boss', () => {
  it('agrège le build optimisé et calcule son DPS de référence', () => {
    const snapshot = createFloorPlayerSnapshot(createOptimizedFloorBuild());
    const damage = calculateDamage(snapshot.baseDamage, snapshot.damageType, snapshot.stats);

    expect(getEffectiveStat(snapshot.stats, 'strength')).toBe(14);
    expect(getEffectiveStat(snapshot.stats, 'stamina')).toBe(28);
    expect(getEffectiveStat(snapshot.stats, 'armor')).toBe(20);
    expect(snapshot.maxHp).toBe(170);
    expect(damage.rawDamage).toBe(10);
    expect(damage.expectedRoundDamage).toBeCloseTo(10.3968);
  });

  it('laisse au build optimisé seulement environ 5 % de marge de DPS et de PV', () => {
    const floor = createFloor(1, createOptimizedFloorBuild());
    const check = evaluateBossCheck(createOptimizedFloorBuild(), floor.boss);

    expect(floor.boss.maxHp).toBe(77);
    expect(check.requiredDps).toBeCloseTo(7.7);
    expect(check.playerDps).toBeCloseTo(7.997538);
    expect(check.dpsRatio).toBeGreaterThan(1.03);
    expect(check.dpsRatio).toBeLessThan(1.06);
    expect(check.roundsToKill).toBe(10);
    expect(check.remainingHp).toBeCloseTo(8.5);
    expect(check.passesDps).toBe(true);
    expect(check.passesSurvival).toBe(true);
    expect(check.passes).toBe(true);
  });

  it('refuse les builds de base et insuffisamment optimisés', () => {
    const floor = createFloor(1, createOptimizedFloorBuild());
    const baseCheck = evaluateBossCheck(createBaseFloorBuild(), floor.boss);
    const underoptimizedCheck = evaluateBossCheck(createUnderoptimizedFloorBuild(), floor.boss);

    expect(baseCheck.passesDps).toBe(false);
    expect(baseCheck.passesSurvival).toBe(false);
    expect(baseCheck.passes).toBe(false);
    expect(baseCheck.dpsRatio).toBeLessThan(1);
    expect(baseCheck.roundsToKill).toBeGreaterThan(floor.boss.roundLimit);
    expect(underoptimizedCheck.passesDps).toBe(false);
    expect(underoptimizedCheck.passes).toBe(false);
    expect(underoptimizedCheck.dpsRatio).toBeLessThan(1);
  });

  it('demande un nouveau build optimisé pour passer le boss de l’étage suivant de justesse', () => {
    const firstFloor = createFloor(1, createOptimizedFloorBuild());
    const secondFloor = descendFloor(firstFloor, createDeeperOptimizedFloorBuild());
    const deeperBuild = createDeeperOptimizedFloorBuild();
    const deeperSnapshot = createFloorPlayerSnapshot(deeperBuild);
    const check = evaluateBossCheck(deeperBuild, secondFloor.boss);
    const previousBuildCheck = evaluateBossCheck(createOptimizedFloorBuild(), secondFloor.boss);

    expect(deeperSnapshot.maxHp).toBe(445);
    expect(getEffectiveStat(deeperSnapshot.stats, 'armor')).toBe(50);
    expect(getEffectiveStat(deeperSnapshot.stats, 'haste_rating')).toBe(24);
    expect(secondFloor.boss.maxHp).toBe(121);
    expect(check.requiredDps).toBeCloseTo(12.1);
    expect(check.dpsRatio).toBeGreaterThan(1.03);
    expect(check.dpsRatio).toBeLessThan(1.06);
    expect(check.roundsToKill).toBe(10);
    expect(check.remainingHp).toBeCloseTo(22.25);
    expect(check.passes).toBe(true);
    expect(previousBuildCheck.passes).toBe(false);
  });
});
