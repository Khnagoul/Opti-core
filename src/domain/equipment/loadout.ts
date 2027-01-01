import { ARMOR_SLOTS } from '../armors/armors';
import { ARMOR_SLOT_LABELS } from '../../armor/labels';

export const WEAPON_SLOT_LABELS: Readonly<Record<string, string>> = {
  main_hand: 'Main droite',
  two_hand: 'Deux mains',
  ranged: 'À distance',
};
import { ENCHANTMENTS, GEMS } from '../../data';
import {
  addContentToInventory,
  findInventoryItem,
  removeFromInventory,
  type Inventory,
} from '../inventory/inventory';
import type { EnchantmentDefinition, EquipmentDefinition, GemDefinition } from '../shared/types';
import type { EquipmentInstance } from '../shared/equipment';
import {
  applyEnchantment,
  removeEnchantment,
  socketGem,
  unsocketGem,
} from './modifications';

export interface LoadoutSlot {
  readonly key: string;
  readonly label: string;
  readonly instance: EquipmentInstance | null;
}

export interface Loadout {
  readonly slots: readonly LoadoutSlot[];
}

export interface LoadoutModification {
  readonly loadout: Loadout;
  readonly inventory: Inventory;
}

export function createLoadout(equipment: readonly EquipmentInstance[]): Loadout {
  const slots: LoadoutSlot[] = (Object.keys(WEAPON_SLOT_LABELS) as string[]).map((key) => ({
    key,
    label: WEAPON_SLOT_LABELS[key],
    instance: null,
  }));

  for (const armorSlot of ARMOR_SLOTS) {
    slots.push({ key: armorSlot, label: ARMOR_SLOT_LABELS[armorSlot], instance: null });
  }

  for (const instance of equipment) {
    const index = slots.findIndex((slot) => slot.key === instance.definition.slot);
    if (index === -1) {
      throw new Error(`Emplacement inconnu : ${instance.definition.slot}`);
    }
    if (slots[index].instance !== null) {
      throw new Error(`Emplacement déjà équipé : ${slots[index].key}`);
    }
    slots[index] = { ...slots[index], instance };
  }

  return { slots };
}

function getSlot(loadout: Loadout, slotKey: string): LoadoutSlot & { instance: EquipmentInstance } {
  const slot = loadout.slots.find((candidate) => candidate.key === slotKey);
  if (!slot) {
    throw new Error(`Emplacement inconnu : ${slotKey}`);
  }
  if (!slot.instance) {
    throw new Error(`Aucun équipement sur : ${slot.label}`);
  }
  return slot as LoadoutSlot & { instance: EquipmentInstance };
}

function replaceSlot(loadout: Loadout, slotKey: string, instance: EquipmentInstance): Loadout {
  return {
    slots: loadout.slots.map((slot) => (slot.key === slotKey ? { ...slot, instance } : slot)),
  };
}

function getGemDefinition(gemId: string): GemDefinition {
  const gem = GEMS.find((candidate) => candidate.id === gemId);
  if (!gem) {
    throw new Error(`Gemme introuvable : ${gemId}`);
  }
  return gem;
}

function getEnchantmentDefinition(enchantmentId: string): EnchantmentDefinition {
  const enchantment = ENCHANTMENTS.find((candidate) => candidate.id === enchantmentId);
  if (!enchantment) {
    throw new Error(`Enchantement introuvable : ${enchantmentId}`);
  }
  return enchantment;
}

export function socketGemInLoadout(
  loadout: Loadout,
  inventory: Inventory,
  slotKey: string,
  socketIndex: number,
  gemId: string,
): LoadoutModification {
  const slot = getSlot(loadout, slotKey);
  const gem = getGemDefinition(gemId);
  const item = findInventoryItem(inventory, gemId);
  if (!item) {
    throw new Error(`Gemme absente de l’inventaire : ${gem.name}`);
  }

  const result = socketGem(slot.instance, gem, socketIndex, { [gemId]: 1 });
  return {
    loadout: replaceSlot(loadout, slotKey, result.equipment),
    inventory: removeFromInventory(inventory, gemId),
  };
}

export function unsocketGemFromLoadout(
  loadout: Loadout,
  inventory: Inventory,
  slotKey: string,
  socketIndex: number,
): LoadoutModification {
  const slot = getSlot(loadout, slotKey);
  const result = unsocketGem(slot.instance, socketIndex, {});
  const gem = slot.instance.gems[socketIndex];
  if (!gem) {
    throw new Error('Emplacement de gemme vide');
  }

  return {
    loadout: replaceSlot(loadout, slotKey, result.equipment),
    inventory: addContentToInventory(inventory, gem),
  };
}

export function applyEnchantmentToLoadout(
  loadout: Loadout,
  inventory: Inventory,
  slotKey: string,
  enchantmentId: string,
): LoadoutModification {
  const slot = getSlot(loadout, slotKey);
  const enchantment = getEnchantmentDefinition(enchantmentId);
  const item = findInventoryItem(inventory, enchantmentId);
  if (!item) {
    throw new Error(`Enchantement absent de l’inventaire : ${enchantment.name}`);
  }

  const result = applyEnchantment(slot.instance, enchantment, { [enchantmentId]: 1 });
  return {
    loadout: replaceSlot(loadout, slotKey, result.equipment),
    inventory: removeFromInventory(inventory, enchantmentId),
  };
}

export function removeEnchantmentFromLoadout(
  loadout: Loadout,
  inventory: Inventory,
  slotKey: string,
): LoadoutModification {
  const slot = getSlot(loadout, slotKey);
  const result = removeEnchantment(slot.instance, {});
  const enchantment = slot.instance.enchantment;
  if (!enchantment) {
    throw new Error('Aucun enchantement à retirer');
  }

  return {
    loadout: replaceSlot(loadout, slotKey, result.equipment),
    inventory: addContentToInventory(inventory, enchantment),
  };
}

export function getAvailableGems(inventory: Inventory): readonly GemDefinition[] {
  return GEMS.filter((gem) => findInventoryItem(inventory, gem.id) !== undefined);
}

export function getAvailableEnchantments(
  inventory: Inventory,
  target: EquipmentDefinition['category'] | 'any',
): readonly EnchantmentDefinition[] {
  return ENCHANTMENTS.filter(
    (enchantment) =>
      findInventoryItem(inventory, enchantment.id) !== undefined
      && (enchantment.target === 'any' || enchantment.target === target),
  );
}
