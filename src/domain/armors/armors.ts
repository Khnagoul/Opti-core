import { calculateStats, getFlatStat } from '../shared/stats';
import type { EquipmentDefinition } from '../shared/types';

export const ARMOR_SLOTS = [
  'head',
  'neck',
  'shoulders',
  'chest',
  'wrists',
  'hands',
  'waist',
  'legs',
  'feet',
  'ring',
] as const;

export type ArmorSlot = (typeof ARMOR_SLOTS)[number];

export function getArmorsBySlot(
  definitions: readonly EquipmentDefinition[],
  slot: ArmorSlot,
): readonly EquipmentDefinition[] {
  return definitions.filter((definition) => definition.category === 'armor' && definition.slot === slot);
}

export function getArmorValue(definition: EquipmentDefinition): number {
  if (definition.category !== 'armor') {
    throw new Error(`Définition d’armure invalide : ${definition.id}`);
  }
  return getFlatStat(calculateStats(definition.baseStats), 'armor');
}

export function getTotalArmorValue(definitions: readonly EquipmentDefinition[]): number {
  return definitions.reduce((total, definition) => total + getArmorValue(definition), 0);
}
