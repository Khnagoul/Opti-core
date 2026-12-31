import { describe, expect, it } from 'vitest';
import { createBaseFloorBuild } from '../domain/progression/floor-scenario';
import type { FloorBoss, FloorDefinition, FloorOpponent } from '../domain/progression/floors';
import { runFloor } from '../domain/progression/run-floor';
import { createJournalFrames, getCombatStartPlayerHp } from './journal';

function createOpponent(id: string, maxHp: number, baseDamage: number): FloorOpponent {
  return { id, name: id, maxHp, baseDamage, damageType: 'melee', stats: {} };
}

function createFloor(): FloorDefinition {
  const boss: FloorBoss = {
    ...createOpponent('boss', 10, 4),
    name: 'Boss',
    roundLimit: 3,
  };
  return {
    depth: 1,
    combats: [
      createOpponent('combat-1', 10, 2),
      createOpponent('combat-2', 10, 3),
    ],
    boss,
  };
}

describe('rejeu du journal de combat', () => {
  it('reconstruit les PV après chaque événement et applique les soins', () => {
    const result = runFloor(createFloor(), createBaseFloorBuild(), {
      random: () => 0.99,
      healingBetweenCombats: 10,
    });
    const frames = createJournalFrames(result, 10);

    expect(result.status).toBe('victory');
    expect(frames).toHaveLength(9);
    expect(frames.map((frame) => [frame.playerHp, frame.enemyHp])).toEqual([
      [60, 5],
      [58, 5],
      [58, 0],
      [60, 5],
      [57, 5],
      [57, 0],
      [60, 5],
      [56, 5],
      [56, 0],
    ]);
    expect(frames.map((frame) => frame.event.combatIndex)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3]);
    expect(frames.at(-1)?.playerHp).toBe(result.player.hp);
    expect(frames.at(-1)?.enemyHp).toBe(result.combats.at(-1)?.enemy.hp);
  });

  it('calcule les PV de départ avec ou sans soins et valide les index', () => {
    const floor = createFloor();
    const build = createBaseFloorBuild();
    const healed = runFloor(floor, build, { random: () => 0.99, healingBetweenCombats: 10 });
    const attrition = runFloor(floor, build, { random: () => 0.99 });

    expect(getCombatStartPlayerHp(healed, 1, 10)).toBe(60);
    expect(getCombatStartPlayerHp(healed, 2, 10)).toBe(60);
    expect(getCombatStartPlayerHp(healed, 3, 10)).toBe(60);
    expect(getCombatStartPlayerHp(attrition, 2, 0)).toBe(58);
    expect(getCombatStartPlayerHp(attrition, 3, 0)).toBe(55);
    expect(() => getCombatStartPlayerHp(healed, 0, 10)).toThrow(/Index de combat/);
    expect(() => getCombatStartPlayerHp(healed, 4, 10)).toThrow(/Index de combat/);
    expect(() => createJournalFrames(healed, -1)).toThrow(/Soin entre les combats/);
  });
});
