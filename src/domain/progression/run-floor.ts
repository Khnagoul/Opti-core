import {
  createEnemyCombatant,
  runCombat,
  type AttackEvent,
  type CombatantState,
  type CombatResult,
  type CombatStatus,
  type EnemyDefinition,
} from '../combat/engine';
import {
  createFloorPlayerSnapshot,
  type FloorDefinition,
  type FloorOpponent,
  type FloorPlayerBuild,
} from './floors';

export interface RunFloorOptions {
  readonly random?: () => number;
  readonly maxRounds?: number;
  readonly healingBetweenCombats?: number;
}

export interface FloorRunResult {
  readonly depth: number;
  readonly status: CombatStatus;
  readonly combats: readonly CombatResult[];
  readonly player: CombatantState;
  readonly events: readonly AttackEvent[];
}

function createPlayer(build: FloorPlayerBuild): CombatantState {
  const snapshot = createFloorPlayerSnapshot(build);
  return {
    id: 'player',
    name: 'Joueur',
    side: 'player',
    maxHp: snapshot.maxHp,
    hp: snapshot.maxHp,
    stats: snapshot.stats,
    baseDamage: snapshot.baseDamage,
    damageType: snapshot.damageType,
  };
}

function toEnemyDefinition(opponent: FloorOpponent): EnemyDefinition {
  return {
    id: opponent.id,
    name: opponent.name,
    maxHp: opponent.maxHp,
    baseDamage: opponent.baseDamage,
    damageType: opponent.damageType,
    stats: opponent.stats,
  };
}

function createResult(
  depth: number,
  status: CombatStatus,
  combats: readonly CombatResult[],
  player: CombatantState,
  events: readonly AttackEvent[],
): FloorRunResult {
  return { depth, status, combats, player, events };
}

export function runFloor(
  floor: FloorDefinition,
  build: FloorPlayerBuild,
  options: RunFloorOptions = {},
): FloorRunResult {
  if (!Number.isInteger(floor.depth) || floor.depth < 1) {
    throw new Error('Profondeur d’étage invalide');
  }
  if (floor.combats.length === 0) {
    throw new Error('Un étage doit contenir au moins 1 combat');
  }

  const healing = options.healingBetweenCombats ?? 0;
  if (!Number.isFinite(healing) || healing < 0) {
    throw new Error('Soin entre les combats invalide');
  }
  const maxRounds = options.maxRounds ?? 100;
  if (!Number.isInteger(maxRounds) || maxRounds < 1) {
    throw new Error('Le nombre maximum de rounds est invalide');
  }
  if (!Number.isInteger(floor.boss.roundLimit) || floor.boss.roundLimit < 1) {
    throw new Error('Limite de rounds du boss invalide');
  }

  const opponents = [...floor.combats, floor.boss];
  let player = createPlayer(build);
  const combats: CombatResult[] = [];
  const events: AttackEvent[] = [];

  for (let index = 0; index < opponents.length; index += 1) {
    const isBoss = index === opponents.length - 1;
    const enemy = createEnemyCombatant(toEnemyDefinition(opponents[index]));
    const result = runCombat(player, enemy, {
      random: options.random,
      maxRounds: isBoss ? floor.boss.roundLimit : maxRounds,
      onTimeout: isBoss ? 'defeat' : 'error',
    }, index + 1);

    combats.push(result);
    events.push(...result.events);
    player = result.player;

    if (result.status === 'defeat') {
      return createResult(floor.depth, 'defeat', combats, player, events);
    }
    if (index < opponents.length - 1 && healing > 0) {
      player = { ...player, hp: Math.min(player.maxHp, player.hp + healing) };
    }
  }

  return createResult(floor.depth, 'victory', combats, player, events);
}
