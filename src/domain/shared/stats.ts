import type { StatBonus, StatId } from './types';

export const PRIMARY_STAT_IDS = ['strength', 'agility', 'stamina', 'intellect', 'spirit'] as const;

export interface StatValue {
  readonly flat: number;
  readonly percent: number;
}

export type StatValues = Partial<Record<StatId, StatValue>>;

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

export function getFlatStat(stats: StatValues, stat: StatId): number {
  return stats[stat]?.flat ?? 0;
}
