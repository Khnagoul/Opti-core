import { getLoadoutStats, type EquipmentInstance } from '../shared/equipment';
import { getHasteAttackProfile, type StatValues } from '../shared/stats';
import type { DamageType, WeaponDefinition } from '../shared/types';
import {
  applyMitigation,
  calculateDamage,
  calculateMaxHealth,
  DEFAULT_COMBAT_COEFFICIENTS,
  type CombatCoefficients,
} from './combat';

export type CombatSide = 'player' | 'enemy';
export type CombatStatus = 'victory' | 'defeat';

export interface CombatantState {
  readonly id: string;
  readonly name: string;
  readonly side: CombatSide;
  readonly maxHp: number;
  readonly hp: number;
  readonly stats: StatValues;
  readonly baseDamage: number;
  readonly damageType: DamageType;
}

export interface PlayerBuild {
  readonly id?: string;
  readonly name?: string;
  readonly equipment: readonly EquipmentInstance[];
  readonly baseStats?: StatValues;
}

export interface EnemyDefinition {
  readonly id: string;
  readonly name: string;
  readonly maxHp: number;
  readonly stats?: StatValues;
  readonly baseDamage: number;
  readonly damageType: DamageType;
}

export interface EncounterDefinition {
  readonly id: string;
  readonly name: string;
  readonly enemies: readonly EnemyDefinition[];
}

export interface AttackEvent {
  readonly type: 'attack';
  readonly combatIndex: number;
  readonly round: number;
  readonly attackIndex: number;
  readonly attackerId: string;
  readonly defenderId: string;
  readonly rawDamage: number;
  readonly amount: number;
  readonly critical: boolean;
  readonly defenderHp: number;
}

export interface CombatResult {
  readonly combatIndex: number;
  readonly status: CombatStatus;
  readonly rounds: number;
  readonly player: CombatantState;
  readonly enemy: CombatantState;
  readonly events: readonly AttackEvent[];
}

export interface CombatSequenceResult {
  readonly encounterId: string;
  readonly status: CombatStatus;
  readonly combats: readonly CombatResult[];
  readonly player: CombatantState;
  readonly events: readonly AttackEvent[];
}

export interface CombatOptions {
  readonly random?: () => number;
  readonly maxRounds?: number;
  readonly onTimeout?: 'error' | 'defeat';
  readonly coefficients?: CombatCoefficients;
}

export interface SequenceOptions extends CombatOptions {
  readonly healingBetweenCombats?: number;
}

interface TurnResult {
  readonly defender: CombatantState;
  readonly events: readonly AttackEvent[];
}

function getWeapon(instances: readonly EquipmentInstance[]): WeaponDefinition {
  const instance = instances.find((equipment) => equipment.definition.category === 'weapon');
  const definition = instance?.definition;
  if (!definition || definition.baseDamage === undefined || !definition.damageType) {
    throw new Error('Une arme avec baseDamage et damageType est requise pour créer le joueur');
  }
  return definition as WeaponDefinition;
}

export function createPlayerCombatant(
  build: PlayerBuild,
  coefficients: CombatCoefficients = DEFAULT_COMBAT_COEFFICIENTS,
): CombatantState {
  const weapon = getWeapon(build.equipment);
  const stats = getLoadoutStats(build.equipment, build.baseStats);
  const maxHp = calculateMaxHealth(stats, coefficients);

  return {
    id: build.id ?? 'player',
    name: build.name ?? 'Joueur',
    side: 'player',
    maxHp,
    hp: maxHp,
    stats,
    baseDamage: weapon.baseDamage,
    damageType: weapon.damageType,
  };
}

export function createEnemyCombatant(definition: EnemyDefinition): CombatantState {
  if (!Number.isFinite(definition.maxHp) || definition.maxHp <= 0) {
    throw new Error(`PV invalides pour l’ennemi : ${definition.id}`);
  }

  return {
    id: definition.id,
    name: definition.name,
    side: 'enemy',
    maxHp: definition.maxHp,
    hp: definition.maxHp,
    stats: definition.stats ?? {},
    baseDamage: definition.baseDamage,
    damageType: definition.damageType,
  };
}

function performAttack(
  attacker: CombatantState,
  defender: CombatantState,
  combatIndex: number,
  round: number,
  attackIndex: number,
  options: CombatOptions,
): TurnResult {
  const coefficients = options.coefficients ?? DEFAULT_COMBAT_COEFFICIENTS;
  const random = options.random ?? Math.random;
  const roll = random();
  if (!Number.isFinite(roll) || roll < 0 || roll >= 1) {
    throw new Error('Valeur aléatoire invalide');
  }

  const breakdown = calculateDamage(attacker.baseDamage, attacker.damageType, attacker.stats, coefficients);
  const critical = roll < breakdown.critChance;
  const rawDamage = critical ? breakdown.rawDamage * breakdown.critMultiplier : breakdown.rawDamage;
  const mitigated = applyMitigation(rawDamage, attacker.damageType, defender.stats, coefficients);
  const amount = Math.max(1, Math.round(mitigated));
  const hp = Math.max(0, defender.hp - amount);
  const event: AttackEvent = {
    type: 'attack',
    combatIndex,
    round,
    attackIndex,
    attackerId: attacker.id,
    defenderId: defender.id,
    rawDamage,
    amount,
    critical,
    defenderHp: hp,
  };

  return { defender: { ...defender, hp }, events: [event] };
}

function performTurn(
  attacker: CombatantState,
  defender: CombatantState,
  combatIndex: number,
  round: number,
  options: CombatOptions,
): TurnResult {
  const attacks = getHasteAttackProfile(attacker.stats).totalAttacks;
  const events: AttackEvent[] = [];
  let currentDefender = defender;

  for (let attackIndex = 1; attackIndex <= attacks && currentDefender.hp > 0; attackIndex += 1) {
    const result = performAttack(attacker, currentDefender, combatIndex, round, attackIndex, options);
    currentDefender = result.defender;
    events.push(...result.events);
  }

  return { defender: currentDefender, events };
}

function createCombatResult(
  combatIndex: number,
  status: CombatStatus,
  rounds: number,
  player: CombatantState,
  enemy: CombatantState,
  events: readonly AttackEvent[],
): CombatResult {
  return { combatIndex, status, rounds, player, enemy, events };
}

export function runCombat(
  player: CombatantState,
  enemy: CombatantState,
  options: CombatOptions = {},
  combatIndex = 1,
): CombatResult {
  if (player.hp <= 0 || enemy.hp <= 0) {
    throw new Error('Un combat ne peut pas commencer avec un combattant à 0 PV');
  }

  const maxRounds = options.maxRounds ?? 100;
  if (!Number.isInteger(maxRounds) || maxRounds < 1) {
    throw new Error('Le nombre maximum de rounds est invalide');
  }

  let currentPlayer = player;
  let currentEnemy = enemy;
  const events: AttackEvent[] = [];

  for (let round = 1; round <= maxRounds; round += 1) {
    const playerTurn = performTurn(currentPlayer, currentEnemy, combatIndex, round, options);
    currentEnemy = playerTurn.defender;
    events.push(...playerTurn.events);

    if (currentEnemy.hp <= 0) {
      return createCombatResult(combatIndex, 'victory', round, currentPlayer, currentEnemy, events);
    }

    const enemyTurn = performTurn(currentEnemy, currentPlayer, combatIndex, round, options);
    currentPlayer = enemyTurn.defender;
    events.push(...enemyTurn.events);

    if (currentPlayer.hp <= 0) {
      return createCombatResult(combatIndex, 'defeat', round, currentPlayer, currentEnemy, events);
    }
  }

  if (options.onTimeout === 'defeat') {
    return createCombatResult(combatIndex, 'defeat', maxRounds, currentPlayer, currentEnemy, events);
  }

  throw new Error(`Combat non terminé après ${maxRounds} rounds`);
}

export function runEncounter(
  build: PlayerBuild,
  encounter: EncounterDefinition,
  options: SequenceOptions = {},
): CombatSequenceResult {
  if (encounter.enemies.length === 0) {
    throw new Error('Une rencontre doit contenir au moins 1 adversaire');
  }

  const healing = options.healingBetweenCombats ?? 0;
  if (!Number.isFinite(healing) || healing < 0) {
    throw new Error('Soin entre les combats invalide');
  }

  let player = createPlayerCombatant(build, options.coefficients);
  const combats: CombatResult[] = [];
  const events: AttackEvent[] = [];

  for (let index = 0; index < encounter.enemies.length; index += 1) {
    const enemy = createEnemyCombatant(encounter.enemies[index]);
    const result = runCombat(player, enemy, options, index + 1);
    combats.push(result);
    events.push(...result.events);
    player = result.player;

    if (result.status === 'defeat') {
      return { encounterId: encounter.id, status: 'defeat', combats, player, events };
    }

    if (index < encounter.enemies.length - 1 && healing > 0) {
      player = { ...player, hp: Math.min(player.maxHp, player.hp + healing) };
    }
  }

  return { encounterId: encounter.id, status: 'victory', combats, player, events };
}
