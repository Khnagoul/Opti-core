import { describe, expect, it } from 'vitest';
import { ARMORS, ENCHANTMENTS, GEMS, WEAPONS } from '../../data';
import { createEquipmentInstance, getEquipmentStats } from '../shared/equipment';
import { getFlatStat } from '../shared/stats';
import {
  applyEnchantment,
  removeEnchantment,
  socketGem,
  unsocketGem,
} from './modifications';

function getById<T extends { readonly id: string }>(items: readonly T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Contenu introuvable : ${id}`);
  }
  return item;
}

const weapon = getById(WEAPONS, 'lame-onde');
const armor = getById(ARMORS, 'plastron-cuir');
const strengthGem = getById(GEMS, 'force-endurance');
const criticalGem = getById(GEMS, 'attaque-critique');
const allStatsGem = getById(GEMS, 'polyvalente');
const weaponEnchantment = getById(ENCHANTMENTS, 'affutage');
const armorEnchantment = getById(ENCHANTMENTS, 'protection');

describe('modifications des armes et armures', () => {
  it('crée des instances à partir des définitions communes', () => {
    const weaponInstance = createEquipmentInstance(weapon);
    const armorInstance = createEquipmentInstance(armor);
    const withoutSocket = createEquipmentInstance(getById(WEAPONS, 'coutelas-chasse'));

    expect(weaponInstance.gems).toHaveLength(2);
    expect(armorInstance.gems).toHaveLength(1);
    expect(withoutSocket.gems).toHaveLength(0);
    expect(weaponInstance.enchantment).toBeNull();
  });

  it('sertit une gemme sur une arme sans muter l’instance ni le stock', () => {
    const initial = createEquipmentInstance(weapon);
    const inventory = { [strengthGem.id]: 1 };
    const result = socketGem(initial, strengthGem, 0, inventory);
    const stats = getEquipmentStats(result.equipment);

    expect(result.equipment.gems[0]).toBe(strengthGem);
    expect(result.inventory[strengthGem.id]).toBe(0);
    expect(initial.gems[0]).toBeNull();
    expect(inventory[strengthGem.id]).toBe(1);
    expect(getFlatStat(stats, 'strength')).toBe(10);
    expect(getFlatStat(stats, 'stamina')).toBe(6);
    expect(getFlatStat(stats, 'critical_strike_rating')).toBe(5);
  });

  it('cumule les gemmes et applique all_stats avec le calcul commun', () => {
    const initial = createEquipmentInstance(weapon);
    const first = socketGem(initial, allStatsGem, 0, { [allStatsGem.id]: 1 });
    const second = socketGem(first.equipment, strengthGem, 1, {
      ...first.inventory,
      [strengthGem.id]: 1,
    });
    const stats = getEquipmentStats(second.equipment);

    expect(getFlatStat(stats, 'strength')).toBe(12);
    expect(getFlatStat(stats, 'agility')).toBe(2);
    expect(getFlatStat(stats, 'stamina')).toBe(8);
    expect(getFlatStat(stats, 'intellect')).toBe(2);
    expect(getFlatStat(stats, 'spirit')).toBe(2);
    expect(stats.all_stats).toBeUndefined();
  });

  it('combine une gemme et un enchantement sur une armure', () => {
    const initial = createEquipmentInstance(armor);
    const socketed = socketGem(initial, strengthGem, 0, { [strengthGem.id]: 1 });
    const enchanted = applyEnchantment(socketed.equipment, armorEnchantment, {
      [armorEnchantment.id]: 1,
    });
    const stats = getEquipmentStats(enchanted.equipment);

    expect(getFlatStat(stats, 'armor')).toBe(20);
    expect(getFlatStat(stats, 'strength')).toBe(6);
    expect(getFlatStat(stats, 'stamina')).toBe(14);
    expect(enchanted.equipment.enchantment).toBe(armorEnchantment);
  });

  it('refuse les sockets invalides, occupés ou vides', () => {
    const initial = createEquipmentInstance(weapon);
    const socketed = socketGem(initial, strengthGem, 0, { [strengthGem.id]: 1 });

    expect(() => socketGem(socketed.equipment, criticalGem, 0, socketed.inventory)).toThrow(/occupé/);
    expect(() => socketGem(initial, criticalGem, 2, { [criticalGem.id]: 1 })).toThrow(/invalide/);
    expect(() => unsocketGem(initial, 0, {})).toThrow(/vide/);
  });

  it('respecte le stock de gemmes et le restaure lors du retrait', () => {
    const initial = createEquipmentInstance(weapon);
    const socketed = socketGem(initial, strengthGem, 0, { [strengthGem.id]: 1 });

    expect(() => socketGem(createEquipmentInstance(weapon), strengthGem, 1, socketed.inventory)).toThrow(/indisponible/);

    const removed = unsocketGem(socketed.equipment, 0, socketed.inventory);
    expect(removed.equipment.gems[0]).toBeNull();
    expect(removed.inventory[strengthGem.id]).toBe(1);
    expect(getEquipmentStats(removed.equipment)).toEqual(getEquipmentStats(initial));
  });

  it('applique un enchantement compatible sans muter l’instance', () => {
    const initial = createEquipmentInstance(weapon);
    const inventory = { [weaponEnchantment.id]: 1 };
    const result = applyEnchantment(initial, weaponEnchantment, inventory);

    expect(result.equipment.enchantment).toBe(weaponEnchantment);
    expect(result.inventory[weaponEnchantment.id]).toBe(0);
    expect(initial.enchantment).toBeNull();
    expect(inventory[weaponEnchantment.id]).toBe(1);
    expect(getFlatStat(getEquipmentStats(result.equipment), 'damage_bonus')).toBe(2);
  });

  it('conserve les bonus d’enchantement en pourcentage', () => {
    const initial = createEquipmentInstance(weapon);
    const haste = getById(ENCHANTMENTS, 'hate');
    const result = applyEnchantment(initial, haste, { [haste.id]: 1 });

    expect(getEquipmentStats(result.equipment).haste_rating).toEqual({
      flat: 0,
      percent: 0.1,
    });
  });

  it('refuse une cible incompatible, un second enchantement ou un stock vide', () => {
    const armorInstance = createEquipmentInstance(armor);
    const weaponInstance = createEquipmentInstance(weapon);
    const enchanted = applyEnchantment(weaponInstance, weaponEnchantment, {
      [weaponEnchantment.id]: 1,
    });
    const anyEnchantment = getById(ENCHANTMENTS, 'vitalite');

    expect(() => applyEnchantment(armorInstance, weaponEnchantment, {
      [weaponEnchantment.id]: 1,
    })).toThrow(/incompatible/);
    expect(() => applyEnchantment(enchanted.equipment, anyEnchantment, {
      [anyEnchantment.id]: 1,
    })).toThrow(/déjà enchanté/);
    expect(() => applyEnchantment(weaponInstance, weaponEnchantment, {})).toThrow(/indisponible/);
  });

  it('retire un enchantement et restaure son stock', () => {
    const initial = createEquipmentInstance(armor);
    const applied = applyEnchantment(initial, armorEnchantment, { [armorEnchantment.id]: 1 });
    const removed = removeEnchantment(applied.equipment, applied.inventory);

    expect(removed.equipment.enchantment).toBeNull();
    expect(removed.inventory[armorEnchantment.id]).toBe(1);
    expect(getEquipmentStats(removed.equipment)).toEqual(getEquipmentStats(initial));
    expect(() => removeEnchantment(removed.equipment, removed.inventory)).toThrow(/Aucun enchantement/);
  });
});
