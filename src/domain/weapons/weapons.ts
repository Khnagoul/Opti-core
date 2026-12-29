import { calculateStats, getFlatStat, type StatValues } from '../shared/stats';
import type { EquipmentDefinition } from '../shared/types';

export function getWeaponsBySlot(
  definitions: readonly EquipmentDefinition[],
  slot: string,
): readonly EquipmentDefinition[] {
  return definitions.filter((definition) => definition.category === 'weapon' && definition.slot === slot);
}

export function getWeaponStats(definition: EquipmentDefinition): StatValues {
  if (definition.category !== 'weapon') {
    throw new Error(`Définition d’arme invalide : ${definition.id}`);
  }
  return calculateStats(definition.baseStats);
}

export function getWeaponAttack(definition: EquipmentDefinition): number {
  const stats = getWeaponStats(definition);
  return getFlatStat(stats, 'attack_power') + getFlatStat(stats, 'melee_damage');
}
