import { ARMORS, ENCHANTMENTS, GEMS, WEAPONS } from '../../data';
import { createEquipmentInstance, type EquipmentInstance } from '../shared/equipment';
import type { FloorPlayerBuild } from './floors';

function getById<T extends { readonly id: string }>(items: readonly T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Contenu introuvable : ${id}`);
  }
  return item;
}

function createWeapon(
  id: string,
  gemIds: readonly string[],
  enchantmentId: string | null,
): EquipmentInstance {
  const instance = createEquipmentInstance(getById(WEAPONS, id));
  return {
    ...instance,
    gems: gemIds.map((gemId) => getById(GEMS, gemId)),
    enchantment: enchantmentId ? getById(ENCHANTMENTS, enchantmentId) : null,
  };
}

function createArmor(
  id: string,
  gemIds: readonly string[],
  enchantmentId: string | null,
): EquipmentInstance {
  const instance = createEquipmentInstance(getById(ARMORS, id));
  return {
    ...instance,
    gems: gemIds.map((gemId) => getById(GEMS, gemId)),
    enchantment: enchantmentId ? getById(ENCHANTMENTS, enchantmentId) : null,
  };
}

function createOptimizedArmor(): EquipmentInstance {
  return createArmor('plastron-cuir', ['jade-vital'], 'protection');
}

export function createBaseFloorBuild(): FloorPlayerBuild {
  return {
    equipment: [createWeapon('lame-rouillee', ['force-endurance'], null)],
  };
}

export function createUnderoptimizedFloorBuild(): FloorPlayerBuild {
  return {
    equipment: [
      createWeapon('lame-rouillee', ['attaque-critique'], null),
      createOptimizedArmor(),
    ],
  };
}

export function createOptimizedFloorBuild(): FloorPlayerBuild {
  return {
    equipment: [
      createWeapon('lame-rouillee', ['attaque-critique', 'attaque-critique'], 'affutage'),
      createOptimizedArmor(),
    ],
  };
}

export function createDeeperOptimizedFloorBuild(): FloorPlayerBuild {
  return {
    equipment: [
      createWeapon('lame-onde', ['saphir-veloce', 'saphir-veloce'], 'affutage'),
      createArmor('plastron-cuir', ['jade-vital'], 'vitalite'),
      createArmor('epaulieres-gardien', ['jade-vital'], 'protection'),
    ],
  };
}
