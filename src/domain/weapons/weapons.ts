import { calculateDamage, type DamageBreakdown } from '../combat/combat';
import { calculateStats, type StatValues } from '../shared/stats';
import type { EquipmentDefinition, WeaponDefinition } from '../shared/types';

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

export function getWeaponDamage(
  definition: WeaponDefinition,
  stats: StatValues,
): DamageBreakdown {
  return calculateDamage(definition.baseDamage, definition.damageType, stats);
}
