import { getEffectiveStat, getHasteAttackProfile, type StatValues } from '../shared/stats';
import type { DamageType, StatId } from '../shared/types';

export interface CombatCoefficients {
  readonly damagePerPrimaryStat: Readonly<Record<DamageType, number>>;
  readonly baseCritChance: number;
  readonly critChancePerAgility: number;
  readonly critChancePerRating: number;
  readonly maxCritChance: number;
  readonly baseCritMultiplier: number;
  readonly critMultiplierPerStrength: number;
  readonly baseHealth: number;
  readonly healthPerStamina: number;
  readonly highStaminaThreshold: number;
  readonly highHealthPerStamina: number;
  readonly maxHealth: number;
  readonly regenerationPerSpirit: number;
  readonly healingMultiplierPerSpirit: number;
  readonly shieldMultiplierPerSpirit: number;
  readonly armorConstant: number;
  readonly resistanceConstant: number;
}

export const DEFAULT_COMBAT_COEFFICIENTS: CombatCoefficients = {
  damagePerPrimaryStat: { melee: 0.5, ranged: 0.5, magic: 0.5 },
  baseCritChance: 0.05,
  critChancePerAgility: 0.005,
  critChancePerRating: 0.001,
  maxCritChance: 1,
  baseCritMultiplier: 1.5,
  critMultiplierPerStrength: 0.01,
  baseHealth: 30,
  healthPerStamina: 5,
  highStaminaThreshold: 100,
  highHealthPerStamina: 20,
  maxHealth: 10000,
  regenerationPerSpirit: 0.5,
  healingMultiplierPerSpirit: 0.01,
  shieldMultiplierPerSpirit: 0.01,
  armorConstant: 100,
  resistanceConstant: 100,
};

export interface DamageBreakdown {
  readonly rawDamage: number;
  readonly primaryStatContribution: number;
  readonly flatBonus: number;
  readonly percentBonus: number;
  readonly critChance: number;
  readonly critMultiplier: number;
  readonly expectedDamage: number;
  readonly attacksPerRound: number;
  readonly expectedRoundDamage: number;
}

export interface SpiritBonuses {
  readonly regeneration: number;
  readonly healingMultiplier: number;
  readonly shieldMultiplier: number;
}

function assertNonNegative(value: number, message: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(message);
  }
}

function getPrimaryStat(damageType: DamageType): StatId {
  if (damageType === 'melee') {
    return 'strength';
  }
  return damageType === 'ranged' ? 'agility' : 'intellect';
}

function getDamageBonusStat(damageType: DamageType): StatId {
  if (damageType === 'melee') {
    return 'melee_damage';
  }
  return damageType === 'ranged' ? 'ranged_damage' : 'spell_power';
}

export function calculateCritChance(
  stats: StatValues,
  coefficients: CombatCoefficients = DEFAULT_COMBAT_COEFFICIENTS,
): number {
  if (!Number.isFinite(coefficients.maxCritChance) || coefficients.maxCritChance < 0 || coefficients.maxCritChance > 1) {
    throw new Error('Plafond de critique invalide');
  }

  const chance = coefficients.baseCritChance
    + getEffectiveStat(stats, 'agility') * coefficients.critChancePerAgility
    + getEffectiveStat(stats, 'critical_strike_rating') * coefficients.critChancePerRating;
  assertNonNegative(chance, 'Chance de critique invalide');
  return Math.min(coefficients.maxCritChance, chance);
}

export function calculateCritMultiplier(
  stats: StatValues,
  coefficients: CombatCoefficients = DEFAULT_COMBAT_COEFFICIENTS,
): number {
  const multiplier = coefficients.baseCritMultiplier
    + getEffectiveStat(stats, 'strength') * coefficients.critMultiplierPerStrength;
  assertNonNegative(multiplier, 'Multiplicateur de critique invalide');
  return multiplier;
}

export function calculateDamage(
  baseDamage: number,
  damageType: DamageType,
  stats: StatValues,
  coefficients: CombatCoefficients = DEFAULT_COMBAT_COEFFICIENTS,
): DamageBreakdown {
  assertNonNegative(baseDamage, 'Dégât de base invalide');

  const primaryStat = getPrimaryStat(damageType);
  const primaryStatContribution = getEffectiveStat(stats, primaryStat)
    * coefficients.damagePerPrimaryStat[damageType];
  const genericBonus = stats.damage_bonus ?? { flat: 0, percent: 0 };
  const typeBonus = stats[getDamageBonusStat(damageType)] ?? { flat: 0, percent: 0 };
  const flatBonus = genericBonus.flat + typeBonus.flat;
  const percentBonus = genericBonus.percent + typeBonus.percent;
  const rawDamage = (baseDamage + primaryStatContribution + flatBonus) * (1 + percentBonus);
  assertNonNegative(rawDamage, 'Dégâts calculés invalides');

  const critChance = calculateCritChance(stats, coefficients);
  const critMultiplier = calculateCritMultiplier(stats, coefficients);
  const expectedDamage = rawDamage * (1 + critChance * (critMultiplier - 1));
  const attacksPerRound = getHasteAttackProfile(stats).totalAttacks;

  return {
    rawDamage,
    primaryStatContribution,
    flatBonus,
    percentBonus,
    critChance,
    critMultiplier,
    expectedDamage,
    attacksPerRound,
    expectedRoundDamage: expectedDamage * attacksPerRound,
  };
}

export function applyMitigation(
  damage: number,
  damageType: DamageType,
  stats: StatValues,
  coefficients: CombatCoefficients = DEFAULT_COMBAT_COEFFICIENTS,
): number {
  assertNonNegative(damage, 'Dégâts à mitiger invalides');

  const defenseStat: StatId = damageType === 'magic' ? 'resist_all' : 'armor';
  const penetrationStat: StatId = damageType === 'magic'
    ? 'spell_penetration'
    : 'armor_penetration_rating';
  const constant = damageType === 'magic'
    ? coefficients.resistanceConstant
    : coefficients.armorConstant;
  if (!Number.isFinite(constant) || constant <= 0) {
    throw new Error('Constante de mitigation invalide');
  }

  const defense = getEffectiveStat(stats, defenseStat);
  const penetration = getEffectiveStat(stats, penetrationStat);
  assertNonNegative(defense, 'Défense invalide');
  assertNonNegative(penetration, 'Pénétration invalide');

  const effectiveDefense = Math.max(0, defense - penetration);
  const reduction = effectiveDefense / (effectiveDefense + constant);
  return damage * (1 - reduction);
}

export function calculateMaxHealth(
  stats: StatValues,
  coefficients: CombatCoefficients = DEFAULT_COMBAT_COEFFICIENTS,
): number {
  const stamina = getEffectiveStat(stats, 'stamina');
  assertNonNegative(stamina, 'PV maximum invalides');
  assertNonNegative(coefficients.healthPerStamina, 'Gain de PV par Endurance invalide');
  assertNonNegative(coefficients.highStaminaThreshold, 'Seuil d’Endurance invalide');
  assertNonNegative(coefficients.highHealthPerStamina, 'Gain de PV élevé invalide');
  const lowStamina = Math.min(stamina, coefficients.highStaminaThreshold);
  const highStamina = Math.max(0, stamina - coefficients.highStaminaThreshold);
  const health = coefficients.baseHealth
    + lowStamina * coefficients.healthPerStamina
    + highStamina * coefficients.highHealthPerStamina;
  assertNonNegative(health, 'PV maximum invalides');
  assertNonNegative(coefficients.maxHealth, 'Plafond de PV invalide');
  return Math.min(coefficients.maxHealth, health);
}

export function calculateSpiritBonuses(
  stats: StatValues,
  coefficients: CombatCoefficients = DEFAULT_COMBAT_COEFFICIENTS,
): SpiritBonuses {
  const spirit = getEffectiveStat(stats, 'spirit');
  const regeneration = getEffectiveStat(stats, 'mana_per_5_seconds')
    + spirit * coefficients.regenerationPerSpirit;
  const healingMultiplier = 1 + spirit * coefficients.healingMultiplierPerSpirit;
  const shieldMultiplier = 1 + spirit * coefficients.shieldMultiplierPerSpirit;
  assertNonNegative(regeneration, 'Régénération invalide');
  assertNonNegative(healingMultiplier, 'Bonus de soins invalide');
  assertNonNegative(shieldMultiplier, 'Bonus de bouclier invalide');

  return { regeneration, healingMultiplier, shieldMultiplier };
}
