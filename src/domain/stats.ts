export const STAT_IDS = [
  'strength',
  'agility',
  'stamina',
  'intellect',
  'spirit',
  'all_stats',
  'attack_power',
  'spell_power',
  'melee_damage',
  'critical_strike_rating',
  'haste_rating',
  'hit_rating',
  'expertise_rating',
  'armor_penetration_rating',
  'spell_penetration',
  'defense_rating',
  'dodge_rating',
  'parry_rating',
  'resilience_rating',
  'shield_block_value',
  'resist_all',
  'mana',
  'mana_per_5_seconds',
] as const;

export const PRIMARY_STAT_IDS = ['strength', 'agility', 'stamina', 'intellect', 'spirit'] as const;

export type StatId = (typeof STAT_IDS)[number];
export type Stats = Partial<Record<StatId, number>>;

export function addStats(...sources: Stats[]): Stats {
  const total: Stats = {};

  for (const source of sources) {
    for (const stat of STAT_IDS) {
      const value = source[stat];
      if (value !== undefined) {
        total[stat] = (total[stat] ?? 0) + value;
      }
    }
  }

  return total;
}

export function applyAllStats(stats: Stats): Stats {
  const allStats = stats.all_stats ?? 0;
  if (allStats === 0) {
    return stats;
  }

  const result = { ...stats };
  delete result.all_stats;

  for (const stat of PRIMARY_STAT_IDS) {
    result[stat] = (result[stat] ?? 0) + allStats;
  }

  return result;
}
