import { describe, expect, it } from 'vitest';
import { createBaseFloorBuild } from './floor-scenario';
import type { FloorBoss, FloorDefinition, FloorOpponent, FloorPlayerBuild } from './floors';
import { runFloor } from './run-floor';
import { createRunJournalPage } from './run-journal';

function createOpponent(id: string, maxHp: number, baseDamage = 1): FloorOpponent {
  return { id, name: id, maxHp, baseDamage, damageType: 'melee', stats: {} };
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

describe('carnet de run', () => {
  it('ajoute l’expérience des ennemis et fait monter le niveau', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 1),
      createOpponent('combat-2', 1),
      createOpponent('combat-3', 1),
    ], createBoss(1));
    const result = runFloor(floor, createBaseFloorBuild(), { random: () => 0.99 });
    const page = createRunJournalPage(floor, result, 1, 10);

    expect(result.status).toBe('victory');
    expect(page.levelBefore).toBe(1);
    expect(page.xpBefore).toBe(10);
    expect(page.levelAfter).toBe(2);
    expect(page.xpAfter).toBe(20);
    expect(page.experienceGained).toBe(40);
    expect(page.leveledUp).toBe(true);
    expect(page.rounds).toBe(4);
  });

  it('agrège les attaques, les dégâts et les dégâts subis des deux côtés', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 10, 2),
      createOpponent('combat-2', 10, 3),
    ], createBoss(10, 4));
    const result = runFloor(floor, createBaseFloorBuild(), { random: () => 0.99 });
    const page = createRunJournalPage(floor, result, 1, 10);

    expect(result.player.hp).toBe(51);
    expect(page.rounds).toBe(6);
    expect(page.player).toMatchObject({
      attacks: 6,
      rawDamage: 30,
      appliedDamage: 30,
      criticalHits: 0,
      criticalDamage: 0,
      damageTaken: 9,
      damageReduced: 0,
    });
    expect(page.enemies).toMatchObject({
      attacks: 3,
      rawDamage: 9,
      appliedDamage: 9,
      criticalHits: 0,
      criticalDamage: 0,
      damageTaken: 30,
      damageReduced: 0,
    });
  });

  it('compte les critiques, les attaques de Hâte et le timeout du boss', () => {
    const build: FloorPlayerBuild = {
      ...createBaseFloorBuild(),
      baseStats: [{ stat: 'haste_rating', value: 20, unit: 'flat' }],
    };
    const floor = createTestFloor([
      createOpponent('combat-1', 5),
    ], createBoss(100, 0, 1));
    const result = runFloor(floor, build, { random: () => 0 });
    const page = createRunJournalPage(floor, result, 1, 10);

    expect(result.status).toBe('defeat');
    expect(result.combats[0].enemy.hp).toBe(0);
    expect(result.combats[1].enemy.hp).toBe(84);
    expect(page.player.attacks).toBe(3);
    expect(page.rounds).toBe(2);
    expect(page.player.criticalHits).toBe(3);
    expect(page.player.criticalDamage).toBe(24);
    expect(page.player.attacks - page.rounds).toBe(1);
    expect(page.bossTimeout).toBe(true);
    expect(page.enemies.damageTaken).toBe(24);
    expect(page.player.damageTaken).toBe(1);
  });

  it('choisit le dernier ennemi vaincu et conserve la progression après une défaite', () => {
    const floor = createTestFloor([
      createOpponent('combat-1', 5),
      createOpponent('combat-2', 10, 1000),
      createOpponent('combat-3', 5),
    ]);
    const result = runFloor(floor, createBaseFloorBuild(), { random: () => 0.99 });
    const page = createRunJournalPage(floor, result, 1, 10);

    expect(result.status).toBe('defeat');
    expect(result.combats).toHaveLength(2);
    expect(page.status).toBe('defeat');
    expect(page.bossTimeout).toBe(false);
    expect(page.enemyId).toBe('combat-1');
    expect(page.xpAfter).toBe(20);
    expect(page.assessment.some((note) => note.includes('Survie insuffisante'))).toBe(true);
  });
});
