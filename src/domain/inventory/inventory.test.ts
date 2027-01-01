import { describe, expect, it } from 'vitest';
import { ENCHANTMENTS, GEMS, WEAPONS } from '../../data';
import { DEFAULT_STORAGE_CAPACITY } from '../../data/storages';
import {
  addContentToInventory,
  addToInventory,
  createInventory,
  findInventoryItem,
  getInventoryCapacity,
  getInventoryEntries,
  getInventoryUsedCapacity,
  removeFromInventory,
} from './inventory';

describe('inventory', () => {
  it('crée un inventaire vide à partir des contenants par défaut', () => {
    const inventory = createInventory();

    expect(inventory.storages).toHaveLength(4);
    expect(getInventoryUsedCapacity(inventory)).toBe(0);
    expect(getInventoryCapacity(inventory)).toBe(4 * DEFAULT_STORAGE_CAPACITY);
    for (const entry of getInventoryEntries(inventory)) {
      expect(entry.storage.entries).toHaveLength(0);
      expect(entry.remainingCapacity).toBe(entry.storage.capacity);
    }
  });

  it('refuse un inventaire sans contenant', () => {
    expect(() => createInventory([])).toThrow('au moins un contenant');
  });

  it('ajoute un objet dans le contenant de sa catégorie', () => {
    const inventory = createInventory();
    const gem = GEMS[0];
    const next = addContentToInventory(inventory, gem);

    expect(findInventoryItem(next, gem.id)).toMatchObject({ id: gem.id });
    expect(getInventoryUsedCapacity(next)).toBe(gem.storageSize);
    expect(getInventoryUsedCapacity(inventory)).toBe(0);
  });

  it('route les armes et les enchantements vers leurs contenants dédiés', () => {
    const weapon = WEAPONS[0];
    const enchantment = ENCHANTMENTS[0];
    let inventory = addContentToInventory(createInventory(), weapon);
    inventory = addContentToInventory(inventory, enchantment);

    const entries = getInventoryEntries(inventory);
    const weaponStorage = entries.find((entry) => entry.storage.category === 'weapon');
    const enchantmentStorage = entries.find((entry) => entry.storage.category === 'enchantment');

    expect(weaponStorage?.storage.entries[0]?.item.id).toBe(weapon.id);
    expect(enchantmentStorage?.storage.entries[0]?.item.id).toBe(enchantment.id);
  });

  it('retire un objet de l’inventaire', () => {
    const gem = GEMS[0];
    let inventory = addContentToInventory(createInventory(), gem, 2);
    inventory = removeFromInventory(inventory, gem.id, 1);

    expect(findInventoryItem(inventory, gem.id)).toBeDefined();
    expect(getInventoryUsedCapacity(inventory)).toBe(gem.storageSize);

    inventory = removeFromInventory(inventory, gem.id, 1);
    expect(findInventoryItem(inventory, gem.id)).toBeUndefined();
    expect(getInventoryUsedCapacity(inventory)).toBe(0);
  });

  it('respecte la capacité du contenant via l’inventaire', () => {
    const gem = GEMS[0];
    let inventory = createInventory();
    const maxQuantity = Math.floor(DEFAULT_STORAGE_CAPACITY / gem.storageSize);

    inventory = addToInventory(inventory, { id: gem.id, name: gem.name, category: 'gem', storageSize: gem.storageSize }, maxQuantity);
    expect(() =>
      addToInventory(inventory, { id: gem.id, name: gem.name, category: 'gem', storageSize: gem.storageSize }, 1),
    ).toThrow('Capacité maximale atteinte');
  });

  it('refuse un objet absent lors du retrait', () => {
    expect(() => removeFromInventory(createInventory(), 'inconnu')).toThrow('absent de l’inventaire');
  });
});
