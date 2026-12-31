import type { AttackEvent, CombatResult } from '../domain/combat/engine';
import type { FloorRunResult } from '../domain/progression/run-floor';

export interface JournalFrame {
  readonly event: AttackEvent;
  readonly combat: CombatResult;
  readonly playerHp: number;
  readonly enemyHp: number;
}

function getCombat(result: FloorRunResult, combatIndex: number): CombatResult {
  const combat = result.combats.find((candidate) => candidate.combatIndex === combatIndex);
  if (!combat) {
    throw new Error(`Combat ${combatIndex} introuvable dans le résultat`);
  }
  return combat;
}

export function getCombatStartPlayerHp(
  result: FloorRunResult,
  combatIndex: number,
  healingBetweenCombats: number,
): number {
  if (!Number.isInteger(combatIndex) || combatIndex < 1 || combatIndex > result.combats.length) {
    throw new Error('Index de combat invalide');
  }
  if (!Number.isFinite(healingBetweenCombats) || healingBetweenCombats < 0) {
    throw new Error('Soin entre les combats invalide');
  }
  if (combatIndex === 1) {
    return result.player.maxHp;
  }

  const previous = result.combats[combatIndex - 2];
  return Math.min(result.player.maxHp, previous.player.hp + healingBetweenCombats);
}

export function createJournalFrames(
  result: FloorRunResult,
  healingBetweenCombats = 0,
): JournalFrame[] {
  let currentCombatIndex = 0;
  let playerHp = 0;
  let enemyHp = 0;

  return result.events.map((event) => {
    if (event.combatIndex !== currentCombatIndex) {
      currentCombatIndex = event.combatIndex;
      playerHp = getCombatStartPlayerHp(result, currentCombatIndex, healingBetweenCombats);
      enemyHp = getCombat(result, currentCombatIndex).enemy.maxHp;
    }

    const combat = getCombat(result, currentCombatIndex);
    if (event.defenderId === combat.player.id) {
      playerHp = event.defenderHp;
    } else if (event.defenderId === combat.enemy.id) {
      enemyHp = event.defenderHp;
    } else {
      throw new Error(`Défenseur ${event.defenderId} inconnu dans le combat ${currentCombatIndex}`);
    }

    return { event, combat, playerHp, enemyHp };
  });
}
