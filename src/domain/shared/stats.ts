import type { StatBonus, StatId } from './types';

export const PRIMARY_STAT_IDS = ['strength', 'agility', 'stamina', 'intellect', 'spirit'] as const;
export const HASTE_ATTACK_THRESHOLDS = [20, 50, 100, 200] as const;
export const MAX_HASTE_BONUS_ATTACKS = HASTE_ATTACK_THRESHOLDS.length;

export interface StatValue {
  readonly flat: number;
  readonly percent: number;
}

export type StatValues = Partial<Record<StatId, StatValue>>;

export interface HasteAttackProfile {
  readonly effectiveHaste: number;
  readonly baseAttacks: number;
  readonly bonusAttacks: number;
  readonly totalAttacks: number;
  readonly nextThreshold: number | null;
}

export function addStatBonuses(...sources: (readonly StatBonus[])[]): StatValues {
  const total: StatValues = {};

  for (const source of sources) {
    for (const bonus of source) {
      const current = total[bonus.stat] ?? { flat: 0, percent: 0 };
      total[bonus.stat] = {
        flat: current.flat + (bonus.unit === 'flat' ? bonus.value : 0),
        percent: current.percent + (bonus.unit === 'percent' ? bonus.value : 0),
      };
    }
  }

  return total;
}

export function applyAllStats(stats: StatValues): StatValues {
  const allStats = stats.all_stats;
  if (!allStats || (allStats.flat === 0 && allStats.percent === 0)) {
    return stats;
  }

  const result: StatValues = { ...stats };
  delete result.all_stats;

  for (const stat of PRIMARY_STAT_IDS) {
    const current = result[stat] ?? { flat: 0, percent: 0 };
    result[stat] = {
      flat: current.flat + allStats.flat,
      percent: current.percent + allStats.percent,
    };
  }

  return result;
}

export function calculateStats(...sources: (readonly StatBonus[])[]): StatValues {
  return applyAllStats(addStatBonuses(...sources));
}

export function mergeStatValues(...sources: readonly StatValues[]): StatValues {
  const total: StatValues = {};

  for (const source of sources) {
    for (const [stat, value] of Object.entries(source) as [StatId, StatValue][]) {
      const current = total[stat] ?? { flat: 0, percent: 0 };
      total[stat] = {
        flat: current.flat + value.flat,
        percent: current.percent + value.percent,
      };
    }
  }

  return applyAllStats(total);
}

export function getFlatStat(stats: StatValues, stat: StatId): number {
  return stats[stat]?.flat ?? 0;
}

export function getEffectiveStat(stats: StatValues, stat: StatId): number {
  const value = stats[stat] ?? { flat: 0, percent: 0 };
  return value.flat * (1 + value.percent);
}

export function getHasteAttackProfile(stats: StatValues, baseAttacks = 1): HasteAttackProfile {
  if (!Number.isInteger(baseAttacks) || baseAttacks < 1) {
    throw new Error('Le nombre d’attaques de base doit être un entier positif');
  }

  const effectiveHaste = getEffectiveStat(stats, 'haste_rating');
  if (!Number.isFinite(effectiveHaste) || effectiveHaste < 0) {
    throw new Error('Score de hâte invalide');
  }

  const bonusAttacks = HASTE_ATTACK_THRESHOLDS.filter(
    (threshold) => effectiveHaste >= threshold,
  ).length;
  const nextThreshold = HASTE_ATTACK_THRESHOLDS.find(
    (threshold) => effectiveHaste < threshold,
  ) ?? null;

  return {
    effectiveHaste,
    baseAttacks,
    bonusAttacks,
    totalAttacks: baseAttacks + bonusAttacks,
    nextThreshold,
  };
}
