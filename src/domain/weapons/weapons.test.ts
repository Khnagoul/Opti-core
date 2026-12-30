import { describe, expect, it } from 'vitest';
import { ARMORS, WEAPONS } from '../../data';
import { getWeaponDamage, getWeaponsBySlot, getWeaponStats } from './weapons';

describe('domaine des armes', () => {
  it('répartit les 20 armes entre les emplacements', () => {
    expect(WEAPONS).toHaveLength(20);
    expect(getWeaponsBySlot(WEAPONS, 'main_hand')).toHaveLength(10);
    expect(getWeaponsBySlot(WEAPONS, 'two_hand')).toHaveLength(6);
    expect(getWeaponsBySlot(WEAPONS, 'ranged')).toHaveLength(4);
  });

  it('calcule les dégâts depuis baseDamage, damageType et la stat principale', () => {
    const first = WEAPONS[0];
    const last = WEAPONS[19];

    expect(first.baseDamage).toBe(1);
    expect(first.damageType).toBe('melee');
    expect(getWeaponStats(first).strength?.flat).toBe(2);
    expect(getWeaponDamage(first, getWeaponStats(first)).rawDamage).toBe(2);

    expect(last.baseDamage).toBe(14);
    expect(getWeaponDamage(last, getWeaponStats(last)).rawDamage).toBe(21);
  });

  it('distingue les armes magiques et à distance', () => {
    expect(WEAPONS.find((weapon) => weapon.id === 'baton-ancien')?.damageType).toBe('magic');
    expect(WEAPONS.find((weapon) => weapon.id === 'arc-court')?.damageType).toBe('ranged');
  });

  it('refuse une définition qui n’est pas une arme', () => {
    expect(() => getWeaponStats(ARMORS[0])).toThrow(/invalide/);
  });
});
