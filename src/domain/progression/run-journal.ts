import type { CombatResult, CombatStatus } from '../combat/engine';
import type { FloorDefinition } from './floors';
import type { FloorRunResult } from './run-floor';

export const XP_PER_LEVEL = 30;
export const XP_PER_ENEMY = 10;

export interface JournalSideStats {
  attacks: number;
  rawDamage: number;
  appliedDamage: number;
  criticalHits: number;
  criticalDamage: number;
  damageTaken: number;
  damageReduced: number;
}

export interface RunJournalPage {
  readonly depth: number;
  readonly status: CombatStatus;
  readonly bossTimeout: boolean;
  readonly rounds: number;
  readonly player: JournalSideStats;
  readonly enemies: JournalSideStats;
  readonly playerHp: number;
  readonly playerMaxHp: number;
  readonly enemyId: string;
  readonly enemyName: string;
  readonly assessment: readonly string[];
  readonly levelBefore: number;
  readonly xpBefore: number;
  readonly levelAfter: number;
  readonly xpAfter: number;
  readonly experienceGained: number;
  readonly leveledUp: boolean;
}

function createSideStats(): JournalSideStats {
  return {
    attacks: 0,
    rawDamage: 0,
    appliedDamage: 0,
    criticalHits: 0,
    criticalDamage: 0,
    damageTaken: 0,
    damageReduced: 0,
  };
}

function getSide(
  combat: CombatResult,
  entityId: string,
  player: JournalSideStats,
  enemies: JournalSideStats,
): JournalSideStats {
  if (entityId === combat.player.id) {
    return player;
  }
  if (entityId === combat.enemy.id) {
    return enemies;
  }
  throw new Error(`Combattant ${entityId} inconnu dans le combat ${combat.combatIndex}`);
}

function aggregateStats(result: FloorRunResult): {
  player: JournalSideStats;
  enemies: JournalSideStats;
  rounds: number;
} {
  const player = createSideStats();
  const enemies = createSideStats();
  let rounds = 0;

  for (const combat of result.combats) {
    rounds += combat.rounds;
    for (const event of combat.events) {
      const attacker = getSide(combat, event.attackerId, player, enemies);
      attacker.attacks += 1;
      attacker.rawDamage += event.rawDamage;
      attacker.appliedDamage += event.amount;
      if (event.critical) {
        attacker.criticalHits += 1;
        attacker.criticalDamage += event.amount;
      }

      const defender = getSide(combat, event.defenderId, player, enemies);
      defender.damageTaken += event.amount;
      defender.damageReduced += Math.max(0, event.rawDamage - event.amount);
    }
  }

  return { player, enemies, rounds };
}

function isBossTimeout(floor: FloorDefinition, result: FloorRunResult): boolean {
  const lastCombat = result.combats.at(-1);
  if (!lastCombat || result.status !== 'defeat') {
    return false;
  }
  return lastCombat.enemy.id === floor.boss.id
    && lastCombat.rounds === floor.boss.roundLimit
    && lastCombat.player.hp > 0
    && lastCombat.enemy.hp > 0;
}

function createAssessment(
  status: CombatStatus,
  bossTimeout: boolean,
  player: JournalSideStats,
  rounds: number,
  playerHp: number,
  playerMaxHp: number,
): string[] {
  const notes: string[] = [];
  if (status === 'victory') {
    notes.push(playerHp / playerMaxHp < 0.35
      ? 'Victoire arrachée : le build passe, mais la survie reste juste.'
      : 'Build validé : les PV et la mitigation ont suffi pour terminer l’étage.');
  } else if (bossTimeout) {
    notes.push('DPS insuffisant : augmente les dégâts, les critiques ou la Hâte avant de retenter le boss.');
  } else {
    notes.push('Survie insuffisante : renforce l’Endurance, l’armure ou les soins avant le boss.');
  }

  const bonusAttacks = player.attacks - rounds;
  notes.push(bonusAttacks > 0
    ? `Hâte rentable : ${bonusAttacks} attaque(s) supplémentaire(s) pendant l’étage.`
    : 'Hâte non activée : aucun palier franchi pendant cet étage.');

  notes.push(player.criticalHits === 0
    ? 'Aucun critique : la Chance et l’Agilité restent à optimiser.'
    : `${player.criticalHits} critique(s) pour ${player.criticalDamage} dégâts critiques infligés.`);

  notes.push(player.damageReduced > 0
    ? `Défense utile : ${player.damageReduced} dégâts réduits grâce à la mitigation.`
    : 'Défense à revoir : aucune réduction de dégâts enregistrée.');
  return notes;
}

export function createRunJournalPage(
  floor: FloorDefinition,
  result: FloorRunResult,
  levelBefore: number,
  xpBefore: number,
): RunJournalPage {
  if (!Number.isInteger(levelBefore) || levelBefore < 1
    || !Number.isInteger(xpBefore) || xpBefore < 0 || xpBefore >= XP_PER_LEVEL) {
    throw new Error('Progression de niveau invalide');
  }

  const selectedCombat = [...result.combats].reverse().find((combat) => combat.enemy.hp === 0)
    ?? result.combats.at(-1);
  if (!selectedCombat) {
    throw new Error('Aucun combat à ajouter au carnet');
  }

  const { player, enemies, rounds } = aggregateStats(result);
  const bossTimeout = isBossTimeout(floor, result);
  const victories = result.combats.filter((combat) => combat.status === 'victory').length;
  const experienceGained = victories * XP_PER_ENEMY;
  const totalXp = xpBefore + experienceGained;
  const levelAfter = levelBefore + Math.floor(totalXp / XP_PER_LEVEL);
  const xpAfter = totalXp % XP_PER_LEVEL;

  return {
    depth: floor.depth,
    status: result.status,
    bossTimeout,
    rounds,
    player,
    enemies,
    playerHp: result.player.hp,
    playerMaxHp: result.player.maxHp,
    enemyId: selectedCombat.enemy.id,
    enemyName: selectedCombat.enemy.name,
    assessment: createAssessment(
      result.status,
      bossTimeout,
      player,
      rounds,
      result.player.hp,
      result.player.maxHp,
    ),
    levelBefore,
    xpBefore,
    levelAfter,
    xpAfter,
    experienceGained,
    leveledUp: levelAfter > levelBefore,
  };
}
