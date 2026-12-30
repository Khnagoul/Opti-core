import { describe, expect, it } from 'vitest';
import { calculateStats, type StatValues } from '../shared/stats';
import type { StatBonus } from '../shared/types';
import {
  applyMitigation,
  calculateCritChance,
  calculateDamage,
  calculateMaxHealth,
  calculateSpiritBonuses,
  DEFAULT_COMBAT_COEFFICIENTS,
} from './combat';

function stats(...bonuses: StatBonus[]): StatValues {
  return calculateStats(bonuses);
}

describe('formules de combat configurables', () => {
  it('calcule les dégâts de mêlée, la Force et le multiplicateur de critique', () => {
    const result = calculateDamage(10, 'melee', stats(
      { stat: 'strength', value: 20, unit: 'flat' },
    ));

    expect(result.rawDamage).toBe(20);
    expect(result.primaryStatContribution).toBe(10);
    expect(result.critChance).toBe(0.05);
    expect(result.critMultiplier).toBe(1.7);
    expect(result.expectedDamage).toBeCloseTo(20.7);
    expect(result.attacksPerRound).toBe(1);
    expect(result.expectedRoundDamage).toBeCloseTo(20.7);
  });

  it('utilise l’Agilité pour les dégâts à distance et la chance de critique', () => {
    const result = calculateDamage(10, 'ranged', stats(
      { stat: 'agility', value: 20, unit: 'flat' },
    ));

    expect(result.rawDamage).toBe(20);
    expect(result.critChance).toBeCloseTo(0.15);
    expect(result.critMultiplier).toBe(1.5);
    expect(result.expectedDamage).toBeCloseTo(21.5);
  });

  it('combine Intelligence, bonus génériques et bonus magiques', () => {
    const result = calculateDamage(10, 'magic', stats(
      { stat: 'intellect', value: 20, unit: 'flat' },
      { stat: 'spell_power', value: 5, unit: 'flat' },
      { stat: 'spell_power', value: 0.1, unit: 'percent' },
      { stat: 'damage_bonus', value: 2, unit: 'flat' },
      { stat: 'damage_bonus', value: 0.2, unit: 'percent' },
    ));

    expect(result.primaryStatContribution).toBe(10);
    expect(result.flatBonus).toBe(7);
    expect(result.percentBonus).toBeCloseTo(0.3);
    expect(result.rawDamage).toBeCloseTo(35.1);
  });

  it('multiplie les dégâts moyens par les attaques accordées par la Hâte', () => {
    const result = calculateDamage(10, 'melee', stats(
      { stat: 'strength', value: 20, unit: 'flat' },
      { stat: 'haste_rating', value: 20, unit: 'flat' },
    ));

    expect(result.attacksPerRound).toBe(2);
    expect(result.expectedRoundDamage).toBeCloseTo(41.4);
  });

  it('plafonne la chance de critique à la limite configurée', () => {
    const chance = calculateCritChance(stats(
      { stat: 'agility', value: 1000, unit: 'flat' },
    ));

    expect(chance).toBe(1);
  });

  it('applique une mitigation proportionnelle après pénétration', () => {
    expect(applyMitigation(20, 'melee', stats(
      { stat: 'armor', value: 100, unit: 'flat' },
    ))).toBe(10);

    const penetrated = applyMitigation(20, 'melee', stats(
      { stat: 'armor', value: 100, unit: 'flat' },
      { stat: 'armor_penetration_rating', value: 50, unit: 'flat' },
    ));
    expect(penetrated).toBeCloseTo(13.333333);

    expect(applyMitigation(20, 'magic', stats(
      { stat: 'resist_all', value: 100, unit: 'flat' },
    ))).toBe(10);
  });

  it('calcule les PV avec l’Endurance effective et le plafond de 10 000', () => {
    expect(calculateMaxHealth(stats())).toBe(30);
    expect(calculateMaxHealth(stats(
      { stat: 'stamina', value: 5, unit: 'flat' },
    ))).toBe(55);
    expect(calculateMaxHealth(stats(
      { stat: 'stamina', value: 50, unit: 'flat' },
      { stat: 'stamina', value: 1, unit: 'percent' },
    ))).toBe(530);
    expect(calculateMaxHealth(stats(
      { stat: 'stamina', value: 495, unit: 'flat' },
    ))).toBe(8430);
    expect(calculateMaxHealth(stats(
      { stat: 'stamina', value: 1000, unit: 'flat' },
    ))).toBe(10000);
    expect(calculateMaxHealth(stats(
      { stat: 'stamina', value: 101, unit: 'flat' },
    ))).toBe(550);
    expect(calculateMaxHealth(stats(
      { stat: 'stamina', value: 2000, unit: 'flat' },
    ))).toBe(10000);
  });

  it('utilise l’Esprit pour la régénération, les soins et les boucliers', () => {
    const bonuses = calculateSpiritBonuses(stats(
      { stat: 'spirit', value: 10, unit: 'flat' },
      { stat: 'mana_per_5_seconds', value: 2, unit: 'flat' },
    ));

    expect(bonuses.regeneration).toBe(7);
    expect(bonuses.healingMultiplier).toBeCloseTo(1.1);
    expect(bonuses.shieldMultiplier).toBeCloseTo(1.1);
  });

  it('permet de remplacer les coefficients par défaut', () => {
    const coefficients = {
      ...DEFAULT_COMBAT_COEFFICIENTS,
      damagePerPrimaryStat: {
        ...DEFAULT_COMBAT_COEFFICIENTS.damagePerPrimaryStat,
        melee: 1,
      },
    };
    const result = calculateDamage(10, 'melee', stats(
      { stat: 'strength', value: 20, unit: 'flat' },
    ), coefficients);

    expect(result.rawDamage).toBe(30);
  });

  it('refuse les valeurs de combat invalides', () => {
    expect(() => calculateDamage(-1, 'melee', stats())).toThrow(/Dégât de base invalide/);
    expect(() => applyMitigation(10, 'melee', stats(), {
      ...DEFAULT_COMBAT_COEFFICIENTS,
      armorConstant: 0,
    })).toThrow(/Constante de mitigation invalide/);
    expect(() => calculateMaxHealth(stats(
      { stat: 'stamina', value: -1, unit: 'flat' },
    ))).toThrow(/PV maximum invalides/);
    expect(() => calculateCritChance(stats(), {
      ...DEFAULT_COMBAT_COEFFICIENTS,
      maxCritChance: 2,
    })).toThrow(/Plafond de critique invalide/);
    expect(() => calculateMaxHealth(stats(), {
      ...DEFAULT_COMBAT_COEFFICIENTS,
      maxHealth: -1,
    })).toThrow(/Plafond de PV invalide/);
  });
});
