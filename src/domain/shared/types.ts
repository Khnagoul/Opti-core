export const CORE_STAT_IDS = [
  'strength',
  'agility',
  'stamina',
  'intellect',
  'spirit',
  'all_stats',
  'armor',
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

export const LEGACY_STAT_IDS = [
  'attack',
  'defense',
  'maxHp',
  'crit',
  'haste',
  'power',
  'block',
  'shield_block_rating',
] as const;

export const STAT_IDS = [...CORE_STAT_IDS, ...LEGACY_STAT_IDS] as const;

export const RARITIES = ['common', 'rare', 'epic', 'mythic'] as const;
export const EQUIPMENT_CATEGORIES = ['weapon', 'armor', 'focus'] as const;
export const GEM_COLORS = ['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'meta', 'prismatic'] as const;
export const STORAGE_CATEGORIES = ['weapon', 'armor', 'enchantment', 'gem'] as const;

export type CoreStatId = (typeof CORE_STAT_IDS)[number];
export type LegacyStatId = (typeof LEGACY_STAT_IDS)[number];
export type StatId = (typeof STAT_IDS)[number];
export type Rarity = (typeof RARITIES)[number];
export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];
export type GemColor = (typeof GEM_COLORS)[number];
export type StorageCategory = (typeof STORAGE_CATEGORIES)[number];
export type StatUnit = 'flat' | 'percent';

export interface StatBonus {
  readonly stat: StatId;
  readonly value: number;
  readonly unit: StatUnit;
}

export interface EffectDefinition {
  readonly id: string;
  readonly value: number;
  readonly unit: StatUnit;
}

interface ContentBase {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly rarity: Rarity;
  readonly price: number;
  readonly unlockCost: number;
  readonly minFloor: number;
  readonly storageSize: number;
}

export interface EquipmentDefinition extends ContentBase {
  readonly kind: 'equipment';
  readonly category: EquipmentCategory;
  readonly slot: string;
  readonly baseStats: readonly StatBonus[];
  readonly socketCount: number;
  readonly effects: readonly EffectDefinition[];
}

export interface GemDefinition extends ContentBase {
  readonly kind: 'gem';
  readonly color: GemColor;
  readonly bonuses: readonly StatBonus[];
  readonly effects: readonly EffectDefinition[];
}

export interface EnchantmentDefinition extends ContentBase {
  readonly kind: 'enchantment';
  readonly target: EquipmentCategory | 'any';
  readonly bonuses: readonly StatBonus[];
  readonly effects: readonly EffectDefinition[];
}

export type ContentDefinition = EquipmentDefinition | GemDefinition | EnchantmentDefinition;
