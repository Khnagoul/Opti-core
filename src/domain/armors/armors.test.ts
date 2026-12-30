import { describe, expect, it } from 'vitest';
import { ARMORS, WEAPONS } from '../../data';
import { ARMOR_SLOTS, getArmorValue, getArmorsBySlot, getTotalArmorValue } from './armors';

describe('domaine des armures', () => {
  it('couvre les 10 emplacements avec deux variantes chacun', () => {
    expect(ARMOR_SLOTS).toHaveLength(10);
    for (const slot of ARMOR_SLOTS) {
      expect(getArmorsBySlot(ARMORS, slot)).toHaveLength(2);
    }
  });

  it('calcule la valeur d’armure de chaque pièce et du set', () => {
    expect(getArmorValue(ARMORS[0])).toBe(6);
    expect(getArmorValue(ARMORS[7])).toBe(70);
    expect(getTotalArmorValue(ARMORS)).toBe(405);
  });

  it('refuse une définition qui nest pas une armure', () => {
    expect(() => getArmorValue(WEAPONS[0])).toThrow(/invalide/);
  });
});
