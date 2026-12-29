import { describe, expect, it } from 'vitest';
import {
  ARMOR_SLOTS,
  ARMOR_SLOT_COUNT,
  getArmorSlot,
} from './slots';
import {
  BASE_ARMORS,
  getBaseArmorForSlot,
  getTotalBaseArmor,
} from './armor';

describe('slots d’armure', () => {
  it('définit exactement 10 emplacements', () => {
    expect(ARMOR_SLOTS).toHaveLength(10);
    expect(ARMOR_SLOT_COUNT).toBe(10);
  });

  it('a des identifiants uniques et ordonnés', () => {
    const ids = ARMOR_SLOTS.map((s) => s.id);
    expect(new Set(ids).size).toBe(10);
    const orders = ARMOR_SLOTS.map((s) => s.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it('retrouve un emplacement par son id', () => {
    expect(getArmorSlot('casque').label).toBe('Casque');
    expect(getArmorSlot('anneau').order).toBe(10);
  });
});

describe('armures de base', () => {
  it('fournit une armure de base pour chacun des 10 emplacements', () => {
    expect(BASE_ARMORS).toHaveLength(10);
    for (const slot of ARMOR_SLOTS) {
      const piece = getBaseArmorForSlot(slot.id);
      expect(piece.slot).toBe(slot.id);
      expect(piece.armor).toBeGreaterThan(0);
    }
  });

  it('calcule la somme totale des armures de base', () => {
    expect(getTotalBaseArmor()).toBe(
      BASE_ARMORS.reduce((total, piece) => total + piece.armor, 0),
    );
    expect(getTotalBaseArmor()).toBeGreaterThan(0);
  });
});
