import { describe, expect, it } from 'vitest';
import {
  calculateStats,
  getHasteAttackProfile,
  HASTE_ATTACK_THRESHOLDS,
  MAX_HASTE_BONUS_ATTACKS,
} from './stats';

function hasteStats(flat = 0, percent = 0) {
  return calculateStats(
    [{ stat: 'haste_rating', value: flat, unit: 'flat' }],
    [{ stat: 'haste_rating', value: percent, unit: 'percent' }],
  );
}

describe('Hâte et attaques par round', () => {
  it('définit quatre paliers et un maximum de quatre attaques bonus', () => {
    expect(HASTE_ATTACK_THRESHOLDS).toEqual([20, 50, 100, 200]);
    expect(MAX_HASTE_BONUS_ATTACKS).toBe(4);
  });

  it('accorde une attaque supplémentaire à chaque palier franchi', () => {
    const cases = [
      { haste: 0, bonus: 0, total: 1, next: 20 },
      { haste: 19.99, bonus: 0, total: 1, next: 20 },
      { haste: 20, bonus: 1, total: 2, next: 50 },
      { haste: 49.99, bonus: 1, total: 2, next: 50 },
      { haste: 50, bonus: 2, total: 3, next: 100 },
      { haste: 99.99, bonus: 2, total: 3, next: 100 },
      { haste: 100, bonus: 3, total: 4, next: 200 },
      { haste: 199.99, bonus: 3, total: 4, next: 200 },
      { haste: 200, bonus: 4, total: 5, next: null },
      { haste: 500, bonus: 4, total: 5, next: null },
    ];

    for (const testCase of cases) {
      expect(getHasteAttackProfile(hasteStats(testCase.haste))).toEqual({
        effectiveHaste: testCase.haste,
        baseAttacks: 1,
        bonusAttacks: testCase.bonus,
        totalAttacks: testCase.total,
        nextThreshold: testCase.next,
      });
    }
  });

  it('applique les bonus percent avant de déterminer les paliers', () => {
    const profile = getHasteAttackProfile(hasteStats(50, 1));

    expect(profile).toEqual({
      effectiveHaste: 100,
      baseAttacks: 1,
      bonusAttacks: 3,
      totalAttacks: 4,
      nextThreshold: 200,
    });
  });

  it('ajoute les attaques bonus à un nombre d’attaques de base personnalisé', () => {
    const profile = getHasteAttackProfile(hasteStats(200), 2);

    expect(profile.baseAttacks).toBe(2);
    expect(profile.bonusAttacks).toBe(4);
    expect(profile.totalAttacks).toBe(6);
    expect(profile.nextThreshold).toBeNull();
  });

  it('refuse les scores et nombres d’attaques invalides', () => {
    expect(() => getHasteAttackProfile(hasteStats(-1))).toThrow(/Score de hâte invalide/);
    expect(() => getHasteAttackProfile(hasteStats(Number.NaN))).toThrow(/Score de hâte invalide/);
    expect(() => getHasteAttackProfile(hasteStats(20, -2))).toThrow(/Score de hâte invalide/);
    expect(() => getHasteAttackProfile(hasteStats(20), 0)).toThrow(/entier positif/);
    expect(() => getHasteAttackProfile(hasteStats(20), 1.5)).toThrow(/entier positif/);
  });
});
