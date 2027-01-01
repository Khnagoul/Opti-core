import { describe, expect, it } from 'vitest';
import { ENCHANTMENTS, GEMS } from '../../data';
import { addContentToInventory, createInventory, findInventoryItem } from '../inventory/inventory';
import { createEquipmentInstance } from '../shared/equipment';
import { WEAPONS } from '../../data/weapons';
import {
  applyEnchantmentToLoadout,
  createLoadout,
  getAvailableEnchantments,
  getAvailableGems,
  removeEnchantmentFromLoadout,
  socketGemInLoadout,
  unsocketGemFromLoadout,
} from './loadout';

const weaponDefinition = WEAPONS[0];
const gem = GEMS[0];
const enchantment = ENCHANTMENTS.find((candidate) => candidate.target === 'any' || candidate.target === 'weapon');

function createWeaponLoadout() {
  return createLoadout([createEquipmentInstance(weaponDefinition)]);
}

describe('loadout', () => {
  it('crée les 13 emplacements : 3 armes + 10 armures, et y place l’arme', () => {
    const loadout = createWeaponLoadout();

    expect(loadout.slots).toHaveLength(13);
    expect(loadout.slots[0]).toMatchObject({ key: 'main_hand', label: 'Main droite' });
    expect(loadout.slots[0].instance?.definition.id).toBe(weaponDefinition.id);
    expect(loadout.slots.slice(1).every((slot) => slot.instance === null)).toBe(true);
    expect(loadout.slots[6]).toMatchObject({ key: 'chest', label: 'Plastron' });
  });

  it('refuse un équipement sur un emplacement inconnu ou déjà pris', () => {
    expect(() =>
      createLoadout([
        createEquipmentInstance(weaponDefinition),
        createEquipmentInstance(weaponDefinition),
      ]),
    ).toThrow('déjà équipé');
  });

  it('sertit une gemme depuis l’inventaire et la retire du stock', () => {
    let inventory = addContentToInventory(createInventory(), gem);
    let loadout = createWeaponLoadout();

    const result = socketGemInLoadout(loadout, inventory, 'main_hand', 0, gem.id);
    loadout = result.loadout;
    inventory = result.inventory;

    expect(loadout.slots[0].instance?.gems[0]?.id).toBe(gem.id);
    expect(findInventoryItem(inventory, gem.id)).toBeUndefined();
  });

  it('désertit une gemme et la rend à l’inventaire', () => {
    let inventory = addContentToInventory(createInventory(), gem);
    let loadout = createWeaponLoadout();
    const socketed = socketGemInLoadout(loadout, inventory, 'main_hand', 0, gem.id);
    loadout = socketed.loadout;
    inventory = socketed.inventory;

    const unsocketed = unsocketGemFromLoadout(loadout, inventory, 'main_hand', 0);
    expect(unsocketed.loadout.slots[0].instance?.gems[0]).toBeNull();
    expect(findInventoryItem(unsocketed.inventory, gem.id)).toBeDefined();
  });

  it('applique et retire un enchantement depuis l’inventaire', () => {
    if (!enchantment) {
      throw new Error('Aucun enchantement compatible arme dans les données');
    }
    let inventory = addContentToInventory(createInventory(), enchantment);
    let loadout = createWeaponLoadout();

    const applied = applyEnchantmentToLoadout(loadout, inventory, 'main_hand', enchantment.id);
    loadout = applied.loadout;
    inventory = applied.inventory;
    expect(loadout.slots[0].instance?.enchantment?.id).toBe(enchantment.id);
    expect(findInventoryItem(inventory, enchantment.id)).toBeUndefined();

    const removed = removeEnchantmentFromLoadout(loadout, inventory, 'main_hand');
    expect(removed.loadout.slots[0].instance?.enchantment).toBeNull();
    expect(findInventoryItem(removed.inventory, enchantment.id)).toBeDefined();
  });

  it('liste les gemmes et enchantements disponibles selon la cible', () => {
    const inventory = addContentToInventory(addContentToInventory(createInventory(), gem), enchantment ?? ENCHANTMENTS[0]);

    expect(getAvailableGems(inventory).map((entry) => entry.id)).toContain(gem.id);
    expect(
      getAvailableEnchantments(inventory, 'weapon').map((entry) => entry.id),
    ).toContain(enchantment?.id ?? ENCHANTMENTS[0].id);
  });
});
