import { describe, expect, it } from 'vitest';
import { getEffectiveStat } from '../shared/stats';
import { createBaseFloorBuild, createOptimizedFloorBuild } from './floor-scenario';
import {
  createFloor as createCalibratedFloor,
  type FloorBoss,
  type FloorDefinition,
  type FloorOpponent,
} from './floors';
import { runFloor } from './run-floor';

const random = () => 0.99;

function createOpponent(id: string, maxHp: number, baseDamage = 1): FloorOpponent {
  return {
    id,
    name: id,
    maxHp,
    baseDamage,
    damageType: 'melee',
    stats: {},
  };
}

function createBoss(maxHp: number, baseDamage = 1, roundLimit = 3): FloorBoss {
  return {
    ...createOpponent('boss', maxHp, baseDamage),
    name: 'Boss',
    roundLimit,
  };
}

function createTestFloor(
  combats: readonly FloorOpponent[],
  boss: FloorBoss = createBoss(5),
): FloorDefinition {
  return { depth: 1, combats, boss };
}

describe('orchestrateur d’étage', () => {
  it('enchaîne un nombre variable de combats puis le boss', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 5),
      createOpponent('combat-2', 5),
      createOpponent('combat-3', 5),
      createOpponent('combat-4', 5),
      createOpponent('combat-5', 5),
    ], createBoss(10, 2));
    const result = runFloor(floor, createBaseFloorBuild(), { random });

    expect(result.status).toBe('victory');
    expect(result.depth).toBe(1);
    expect(result.combats).toHaveLength(6);
    expect(result.combats.map((combat) => combat.enemy.id)).toEqual([
      'combat-1',
      'combat-2',
      'combat-3',
      'combat-4',
      'combat-5',
      'boss',
    ]);
    expect(result.combats.map((combat) => combat.rounds)).toEqual([1, 1, 1, 1, 1, 2]);
    expect(result.combats.every((combat) => combat.enemy.hp === 0)).toBe(true);
    expect(result.player.hp).toBe(58);
    expect(result.events.map((event) => event.combatIndex)).toEqual([1, 2, 3, 4, 5, 6, 6, 6]);
  });

  it('conserve les PV et plafonne les soins entre les combats', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 10, 2),
      createOpponent('combat-2', 10, 3),
    ], createBoss(10, 4));
    const withoutHealing = runFloor(floor, createBaseFloorBuild(), { random });
    const withHealing = runFloor(floor, createBaseFloorBuild(), {
      random,
      healingBetweenCombats: 10,
    });

    expect(withoutHealing.status).toBe('victory');
    expect(withoutHealing.combats.map((combat) => combat.player.hp)).toEqual([58, 55, 51]);
    expect(withoutHealing.player.hp).toBe(51);
    expect(withHealing.status).toBe('victory');
    expect(withHealing.combats.map((combat) => combat.player.hp)).toEqual([58, 57, 56]);
    expect(withHealing.player.hp).toBe(56);
    expect(withHealing.player.hp).toBeLessThanOrEqual(withHealing.player.maxHp);
  });

  it('arrête la séquence après une défaite sans commencer le combat suivant', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 5),
      createOpponent('combat-2', 10, 1000),
      createOpponent('combat-3', 5),
    ]);
    const result = runFloor(floor, createBaseFloorBuild(), { random });

    expect(result.status).toBe('defeat');
    expect(result.combats).toHaveLength(2);
    expect(result.combats.map((combat) => combat.status)).toEqual(['victory', 'defeat']);
    expect(result.player.hp).toBe(0);
    expect(result.events.some((event) => event.combatIndex === 3)).toBe(false);
  });

  it('fait échouer le boss lorsque sa limite de rounds est atteinte', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 5),
    ], createBoss(100, 1, 2));
    const result = runFloor(floor, createBaseFloorBuild(), { random });
    const bossResult = result.combats.at(-1);

    expect(result.status).toBe('defeat');
    expect(result.combats).toHaveLength(2);
    expect(bossResult?.status).toBe('defeat');
    expect(bossResult?.rounds).toBe(2);
    expect(bossResult?.player.hp).toBe(58);
    expect(bossResult?.enemy.hp).toBe(90);
    expect(result.player.hp).toBe(58);
  });

  it('utilise toutes les stats du build de l’étage', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 1),
    ], createBoss(1));
    const result = runFloor(floor, createOptimizedFloorBuild(), { random });

    expect(result.status).toBe('victory');
    expect(result.player.maxHp).toBe(170);
    expect(result.player.hp).toBe(170);
    expect(getEffectiveStat(result.player.stats, 'strength')).toBe(14);
    expect(getEffectiveStat(result.player.stats, 'stamina')).toBe(28);
  });

  it('exécute un étage calibré avec et sans soins entre les combats', () => {
    const build = createOptimizedFloorBuild();
    const floor = createCalibratedFloor(1, build);
    const healedResult = runFloor(floor, build, {
      random,
      healingBetweenCombats: 1000,
    });
    const attritionResult = runFloor(floor, build, { random });

    expect(healedResult.combats).toHaveLength(4);
    expect(healedResult.combats.map((combat) => combat.enemy.id)).toEqual([
      ...floor.combats.map((combat) => combat.id),
      floor.boss.id,
    ]);
    expect(healedResult.status).toBe('victory');
    expect(healedResult.combats.at(-1)?.enemy.hp).toBe(0);
    expect(healedResult.combats.at(-1)?.rounds).toBeLessThanOrEqual(floor.boss.roundLimit);
    expect(attritionResult.combats).toHaveLength(4);
    expect(attritionResult.player.hp).toBeLessThan(healedResult.player.hp);
  });

  it('valide l’étage et les options', () => {
    const floor = createTestFloor([createOpponent('combat-1', 5)]);
    const build = createBaseFloorBuild();

    expect(() => runFloor({ ...floor, depth: 0 }, build)).toThrow(/Profondeur/);
    expect(() => runFloor({ ...floor, combats: [] }, build)).toThrow(/au moins 1 combat/);
    expect(() => runFloor(floor, build, { healingBetweenCombats: -1 })).toThrow(/Soin/);
    expect(() => runFloor(floor, build, { maxRounds: 0 })).toThrow(/nombre maximum de rounds/);
    expect(() => runFloor({
      ...floor,
      boss: { ...floor.boss, roundLimit: 0 },
    }, build)).toThrow(/Limite de rounds du boss/);
  });
});
