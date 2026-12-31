import { describe, expect, it } from 'vitest';
import { ALL_CONTENT, CONTENT_REGISTRY } from '../../data';
import { getFlatStat } from '../shared/stats';
import { calculateDamage } from './combat';
import { createPlayerCombatant, runEncounter } from './engine';
import {
  BASE_TEST_DPS,
  createBaseTestBuild,
  TEST_ENEMIES,
  TEST_ENCOUNTER,
} from './scenario';

describe('scénario de combat de référence', () => {
  it('calcule le DPS du build avec une arme de base et une gemme', () => {
    const player = createPlayerCombatant(createBaseTestBuild());
    const damage = calculateDamage(player.baseDamage, player.damageType, player.stats);

    expect(getFlatStat(player.stats, 'strength')).toBe(8);
    expect(getFlatStat(player.stats, 'stamina')).toBe(6);
    expect(player.maxHp).toBe(60);
    expect(damage.rawDamage).toBe(5);
    expect(damage.critChance).toBe(0.05);
    expect(damage.critMultiplier).toBeCloseTo(1.58);
    expect(damage.expectedRoundDamage).toBeCloseTo(5.145);
    expect(BASE_TEST_DPS).toBeCloseTo(5.145);
  });

  it('calibre les trois ennemis à environ trois rounds sans critique', () => {
    expect(TEST_ENEMIES).toHaveLength(3);
    expect(TEST_ENEMIES.map((enemy) => enemy.maxHp)).toEqual([15, 19, 23]);
    expect(TEST_ENEMIES.map((enemy) => enemy.baseDamage)).toEqual([2, 3, 4]);
    expect(ALL_CONTENT).toHaveLength(80);
    for (const enemy of TEST_ENEMIES) {
      expect(CONTENT_REGISTRY.has(enemy.id)).toBe(false);
    }
  });

  it('résout les trois combats jusqu’à zéro PV en conservant les PV du joueur', () => {
    const result = runEncounter(createBaseTestBuild(), TEST_ENCOUNTER, { random: () => 0.99 });

    expect(result.status).toBe('victory');
    expect(result.combats).toHaveLength(3);
    expect(result.combats.map((combat) => combat.rounds)).toEqual([3, 4, 5]);
    expect(result.combats.map((combat) => combat.player.hp)).toEqual([56, 47, 31]);
    expect(result.combats.map((combat) => combat.enemy.hp)).toEqual([0, 0, 0]);
    expect(result.player.hp).toBe(31);
    expect(60 - result.player.hp).toBe(29);
    expect(result.events.every((event) => event.defenderHp >= 0)).toBe(true);
  });

  it('combat les adversaires un par un sans mélanger leurs événements', () => {
    const result = runEncounter(createBaseTestBuild(), TEST_ENCOUNTER, { random: () => 0.99 });
    const combatIndices = result.events.map((event) => event.combatIndex);

    expect(combatIndices).toEqual([...combatIndices].sort((a, b) => a - b));
    for (const combat of result.combats) {
      const events = result.events.filter((event) => event.combatIndex === combat.combatIndex);
      const participants = new Set(events.flatMap((event) => [event.attackerId, event.defenderId]));
      expect(participants).toEqual(new Set(['joueur-test', combat.enemy.id]));
      expect(events.at(-1)).toMatchObject({ defenderId: combat.enemy.id, defenderHp: 0 });
    }
    for (let combatIndex = 1; combatIndex < result.combats.length; combatIndex += 1) {
      expect(combatIndices.lastIndexOf(combatIndex)).toBeLessThan(combatIndices.indexOf(combatIndex + 1));
    }
  });

  it('plafonne les soins entre les combats aux PV maximum', () => {
    const result = runEncounter(createBaseTestBuild(), TEST_ENCOUNTER, {
      random: () => 0.99,
      healingBetweenCombats: 10,
    });

    expect(result.status).toBe('victory');
    expect(result.combats.map((combat) => combat.player.hp)).toEqual([56, 51, 44]);
    expect(result.player.hp).toBe(44);
    expect(result.player.hp).toBeLessThanOrEqual(result.player.maxHp);
  });

  it('accepte un nombre variable de combats et refuse une rencontre vide', () => {
    const build = createBaseTestBuild();
    const shortResult = runEncounter(build, {
      ...TEST_ENCOUNTER,
      enemies: TEST_ENEMIES.slice(0, 2),
    }, { random: () => 0.99 });
    const longResult = runEncounter(build, {
      ...TEST_ENCOUNTER,
      enemies: [...TEST_ENEMIES, TEST_ENEMIES[0]],
    }, { random: () => 0.99 });

    expect(shortResult.status).toBe('victory');
    expect(shortResult.combats.map((combat) => combat.rounds)).toEqual([3, 4]);
    expect(shortResult.player.hp).toBe(47);
    expect(longResult.status).toBe('victory');
    expect(longResult.combats.map((combat) => combat.rounds)).toEqual([3, 4, 5, 3]);
    expect(longResult.player.hp).toBe(27);
    expect(() => runEncounter(build, {
      ...TEST_ENCOUNTER,
      enemies: [],
    })).toThrow(/au moins 1 adversaire/);
  });

  it('arrête la rencontre immédiatement après une défaite', () => {
    const result = runEncounter(createBaseTestBuild(), {
      ...TEST_ENCOUNTER,
      enemies: [
        TEST_ENEMIES[0],
        { ...TEST_ENEMIES[1], baseDamage: 1000 },
        TEST_ENEMIES[2],
      ],
    }, { random: () => 0.99 });

    expect(result.status).toBe('defeat');
    expect(result.combats).toHaveLength(2);
    expect(result.combats.map((combat) => combat.status)).toEqual(['victory', 'defeat']);
    expect(result.player.hp).toBe(0);
    expect(result.events.some((event) => event.combatIndex === 3)).toBe(false);
  });
});
