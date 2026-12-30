import type { EquipmentInstance } from '../shared/equipment';
import type { EnchantmentDefinition, GemDefinition } from '../shared/types';

export { createEquipmentInstance, getEquipmentStats } from '../shared/equipment';

export type ItemInventory = Readonly<Record<string, number>>;
export type GemInventory = ItemInventory;
export type EnchantmentInventory = ItemInventory;

export interface GemModificationResult {
  readonly equipment: EquipmentInstance;
  readonly inventory: GemInventory;
}

export interface EnchantmentModificationResult {
  readonly equipment: EquipmentInstance;
  readonly inventory: EnchantmentInventory;
}

function assertSocketIndex(equipment: EquipmentInstance, socketIndex: number): void {
  if (!Number.isInteger(socketIndex) || socketIndex < 0 || socketIndex >= equipment.gems.length) {
    throw new Error('Emplacement de gemme invalide');
  }
}

function getAvailable(inventory: ItemInventory, id: string): number {
  return inventory[id] ?? 0;
}

export function socketGem(
  equipment: EquipmentInstance,
  gem: GemDefinition,
  socketIndex: number,
  inventory: GemInventory,
): GemModificationResult {
  assertSocketIndex(equipment, socketIndex);

  if (equipment.gems[socketIndex] !== null) {
    throw new Error('Emplacement de gemme déjà occupé');
  }

  const available = getAvailable(inventory, gem.id);
  if (available <= 0) {
    throw new Error(`Gemme indisponible : ${gem.name}`);
  }

  const gems = [...equipment.gems];
  gems[socketIndex] = gem;

  return {
    equipment: { ...equipment, gems },
    inventory: { ...inventory, [gem.id]: available - 1 },
  };
}

export function unsocketGem(
  equipment: EquipmentInstance,
  socketIndex: number,
  inventory: GemInventory,
): GemModificationResult {
  assertSocketIndex(equipment, socketIndex);

  const gem = equipment.gems[socketIndex];
  if (!gem) {
    throw new Error('Emplacement de gemme vide');
  }

  const gems = [...equipment.gems];
  gems[socketIndex] = null;

  return {
    equipment: { ...equipment, gems },
    inventory: { ...inventory, [gem.id]: getAvailable(inventory, gem.id) + 1 },
  };
}

function assertEnchantmentTarget(
  equipment: EquipmentInstance,
  enchantment: EnchantmentDefinition,
): void {
  if (enchantment.target !== 'any' && enchantment.target !== equipment.definition.category) {
    throw new Error(`Enchantement incompatible avec : ${equipment.definition.name}`);
  }
}

export function applyEnchantment(
  equipment: EquipmentInstance,
  enchantment: EnchantmentDefinition,
  inventory: EnchantmentInventory,
): EnchantmentModificationResult {
  assertEnchantmentTarget(equipment, enchantment);

  if (equipment.enchantment !== null) {
    throw new Error('Objet déjà enchanté');
  }

  const available = getAvailable(inventory, enchantment.id);
  if (available <= 0) {
    throw new Error(`Enchantement indisponible : ${enchantment.name}`);
  }

  return {
    equipment: { ...equipment, enchantment },
    inventory: { ...inventory, [enchantment.id]: available - 1 },
  };
}

export function removeEnchantment(
  equipment: EquipmentInstance,
  inventory: EnchantmentInventory,
): EnchantmentModificationResult {
  const enchantment = equipment.enchantment;
  if (!enchantment) {
    throw new Error('Aucun enchantement à retirer');
  }

  return {
    equipment: { ...equipment, enchantment: null },
    inventory: {
      ...inventory,
      [enchantment.id]: getAvailable(inventory, enchantment.id) + 1,
    },
  };
}
