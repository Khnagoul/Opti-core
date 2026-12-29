import { describe, expect, it } from 'vitest';
import { ARMORS, WEAPONS } from '../../data';
import { getWeaponAttack, getWeaponsBySlot, getWeaponStats } from './weapons';

describe('domaine des armes', () => {
  it('répartit les 20 armes entre les emplacements', () => {
    expect(WEAPONS).toHaveLength(20);
    expect(getWeaponsBySlot(WEAPONS, 'main_hand')).toHaveLength(10);
    expect(getWeaponsBySlot(WEAPONS, 'two_hand')).toHaveLength(6);
    expect(getWeaponsBySlot(WEAPONS, 'ranged')).toHaveLength(4);
  });

  it('calcule les stats et l’attaque de base', () => {
    expect(getFlatAttack(WEAPONS[0])).toBe(4);
    expect(getWeaponAttack(WEAPONS[19])).toBe(24);
    expect(getWeaponStats(WEAPONS[0]).attack_power?.flat).toBe(4);
  });

  it('refuse une définition qui nest pas une arme', () => {
    expect(() => getWeaponStats(ARMORS[0])).toThrow(/invalide/);
  });
});

function getFlatAttack(definition: (typeof WEAPONS)[number]): number {
  return getWeaponAttack(definition);
}
