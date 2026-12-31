import { describe, expect, it } from 'vitest';
import { ARMORS, ENCHANTMENTS } from '../../data';
import { createEquipmentInstance } from '../shared/equipment';
import { calculateStats, getFlatStat } from '../shared/stats';
import { createBaseTestBuild } from './scenario';
import {
  createEnemyCombatant,
  createPlayerCombatant,
  runCombat,
  type CombatantState,
} from './engine';

function player(overrides: Partial<CombatantState> = {}): CombatantState {
  return {
    id: 'player',
    name: 'Joueur',
    side: 'player',
    maxHp: 100,
    hp: 100,
    stats: {},
    baseDamage: 5,
    damageType: 'melee',
    ...overrides,
  };
}

function enemy(overrides: Partial<CombatantState> = {}): CombatantState {
  return {
    id: 'enemy',
    name: 'Ennemi',
    side: 'enemy',
    maxHp: 20,
    hp: 20,
    stats: {},
    baseDamage: 3,
    damageType: 'melee',
    ...overrides,
  };
}

function getById<T extends { readonly id: string }>(items: readonly T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Contenu introuvable : ${id}`);
  }
  return item;
}

describe('moteur de combat au tour par tour', () => {
  it('fait jouer le joueur en premier et conserve tous les événements dans l’ordre', () => {
    const initialPlayer = player();
    const initialEnemy = enemy();
    const result = runCombat(initialPlayer, initialEnemy, { random: () => 0.99 });

    expect(result.status).toBe('victory');
    expect(result.rounds).toBe(4);
    expect(result.enemy.hp).toBe(0);
    expect(result.player.hp).toBe(91);
    expect(result.events.map((event) => event.attackerId)).toEqual([
      'player', 'enemy', 'player', 'enemy', 'player', 'enemy', 'player',
    ]);
    expect(result.events.map((event) => event.round)).toEqual([1, 1, 2, 2, 3, 3, 4]);
    expect(result.events.at(-1)?.defenderHp).toBe(0);
    expect(initialPlayer).toEqual(player());
    expect(initialEnemy).toEqual(enemy());
  });

  it('applique une critique reproductible avant d’arrondir les dégâts', () => {
    const result = runCombat(player(), enemy({ maxHp: 8, hp: 8 }), { random: () => 0 });

    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({
      attackerId: 'player',
      critical: true,
      rawDamage: 7.5,
      amount: 8,
      defenderHp: 0,
    });
    expect(result.status).toBe('victory');
  });

  it('accorde une deuxième attaque dès le palier de 20 Hâte', () => {
    const hasteStats = calculateStats([{ stat: 'haste_rating', value: 20, unit: 'flat' }]);
    const result = runCombat(
      player({ stats: hasteStats }),
      enemy({ maxHp: 10, hp: 10 }),
      { random: () => 0.99 },
    );

    expect(result.rounds).toBe(1);
    expect(result.events).toHaveLength(2);
    expect(result.events.map((event) => event.attackIndex)).toEqual([1, 2]);
    expect(result.events.every((event) => event.attackerId === 'player')).toBe(true);
    expect(result.enemy.hp).toBe(0);
  });

  it('termine par une défaite lorsque les PV du joueur atteignent zéro', () => {
    const result = runCombat(
      player({ maxHp: 10, hp: 10, baseDamage: 1 }),
      enemy({ maxHp: 100, hp: 100, baseDamage: 20 }),
      { random: () => 0.99 },
    );

    expect(result.status).toBe('defeat');
    expect(result.rounds).toBe(1);
    expect(result.player.hp).toBe(0);
    expect(result.enemy.hp).toBe(99);
    expect(result.events).toHaveLength(2);
  });

  it('réduit les dégâts avec une mitigation proportionnelle à l’armure', () => {
    const armorStats = calculateStats([{ stat: 'armor', value: 100, unit: 'flat' }]);
    const result = runCombat(
      player({ stats: armorStats, baseDamage: 1 }),
      enemy({ maxHp: 2, hp: 2, baseDamage: 20 }),
      { random: () => 0.99 },
    );

    const enemyAttack = result.events.find((event) => event.attackerId === 'enemy');
    expect(enemyAttack?.rawDamage).toBe(20);
    expect(enemyAttack?.amount).toBe(10);
    expect(result.player.hp).toBe(90);
  });

  it('refuse de laisser un combat dépassant sa limite de rounds', () => {
    expect(() => runCombat(
      player({ baseDamage: 1 }),
      enemy({ maxHp: 100, hp: 100, baseDamage: 1 }),
      { random: () => 0.99, maxRounds: 1 },
    )).toThrow('Combat non terminé après 1 rounds');
  });

  it('peut transformer le dépassement de rounds en défaite structurée', () => {
    const result = runCombat(
      player({ baseDamage: 1 }),
      enemy({ maxHp: 100, hp: 100, baseDamage: 1 }),
      { random: () => 0.99, maxRounds: 1, onTimeout: 'defeat' },
    );

    expect(result.status).toBe('defeat');
    expect(result.rounds).toBe(1);
    expect(result.player.hp).toBe(99);
    expect(result.enemy.hp).toBe(99);
    expect(result.events).toHaveLength(2);
  });

  it('intègre les stats de tout le build, gemmes et enchantements compris', () => {
    const base = createBaseTestBuild();
    const weapon = base.equipment[0];
    const armor = createEquipmentInstance(getById(ARMORS, 'plastron-cuir'));
    const combatant = createPlayerCombatant({
      ...base,
      equipment: [
        { ...weapon, enchantment: getById(ENCHANTMENTS, 'affutage') },
        { ...armor, enchantment: getById(ENCHANTMENTS, 'protection') },
      ],
    });

    expect(getFlatStat(combatant.stats, 'strength')).toBe(8);
    expect(getFlatStat(combatant.stats, 'stamina')).toBe(14);
    expect(getFlatStat(combatant.stats, 'armor')).toBe(20);
    expect(getFlatStat(combatant.stats, 'damage_bonus')).toBe(2);
    expect(combatant.maxHp).toBe(100);
    expect(combatant.hp).toBe(100);
  });

  it('valide les armes, les PV initiaux et les ennemis', () => {
    expect(() => createPlayerCombatant({ equipment: [] })).toThrow(/Une arme/);
    expect(() => createEnemyCombatant({
      id: 'invalid',
      name: 'Invalide',
      maxHp: 0,
      baseDamage: 1,
      damageType: 'melee',
    })).toThrow(/PV invalides/);
    expect(() => runCombat(player({ hp: 0 }), enemy())).toThrow(/0 PV/);
  });
});
