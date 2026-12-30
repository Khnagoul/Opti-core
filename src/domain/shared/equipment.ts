import { calculateStats, mergeStatValues, type StatValues } from './stats';
import type { EnchantmentDefinition, EquipmentDefinition, GemDefinition } from './types';

export interface EquipmentInstance {
  readonly definition: EquipmentDefinition;
  readonly gems: readonly (GemDefinition | null)[];
  readonly enchantment: EnchantmentDefinition | null;
}

export function createEquipmentInstance(definition: EquipmentDefinition): EquipmentInstance {
  if (!Number.isInteger(definition.socketCount) || definition.socketCount < 0) {
    throw new Error(`Nombre de sockets invalide pour : ${definition.id}`);
  }

  return {
    definition,
    gems: Array.from({ length: definition.socketCount }, () => null),
    enchantment: null,
  };
}

export function getEquipmentStats(instance: EquipmentInstance): StatValues {
  return calculateStats(
    instance.definition.baseStats,
    ...instance.gems.map((gem) => gem?.bonuses ?? []),
    instance.enchantment?.bonuses ?? [],
  );
}

export function getLoadoutStats(
  instances: readonly EquipmentInstance[],
  baseStats: StatValues = {},
): StatValues {
  return mergeStatValues(baseStats, ...instances.map((instance) => getEquipmentStats(instance)));
}
