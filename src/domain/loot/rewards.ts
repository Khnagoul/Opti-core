import { ALL_CONTENT, ARMORS, ENCHANTMENTS, GEMS, WEAPONS } from '../../data';
import { addContentToInventory, type Inventory } from '../inventory/inventory';
import type { ContentDefinition } from '../shared/types';

export interface RewardOffer {
  readonly id: string;
  readonly title: string;
  readonly choices: readonly ContentDefinition[];
}

function getById<T extends { readonly id: string }>(items: readonly T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Récompense introuvable : ${id}`);
  }
  return item;
}

function pickDistinct(
  pool: readonly ContentDefinition[],
  count: number,
  random: () => number,
): ContentDefinition[] {
  if (!Number.isInteger(count) || count < 1 || count > pool.length) {
    throw new Error('Nombre de récompenses invalide');
  }

  const shuffled = [...pool];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled.slice(0, count);
}

export function createWeaponStarterOffer(): RewardOffer {
  return {
    id: 'starter-arme',
    title: 'Choisis ton arme de départ',
    choices: [
      getById(WEAPONS, 'baton-ancien'),
      getById(WEAPONS, 'lame-rouillee'),
      getById(WEAPONS, 'arc-court'),
    ],
  };
}

export function createArmorStarterOffer(): RewardOffer {
  return {
    id: 'starter-armure',
    title: 'Choisis ton armure de départ',
    choices: [
      getById(ARMORS, 'plastron-cuir'),
      getById(ARMORS, 'epaulieres-gardien'),
      getById(ARMORS, 'epaulieres-toile'),
    ],
  };
}

export function createGemEnchantStarterOffer(random: () => number = Math.random): RewardOffer {
  const gems = pickDistinct(GEMS, 2, random);
  const enchantments = pickDistinct(ENCHANTMENTS, 1, random);
  return {
    id: 'starter-gemmes-enchantement',
    title: 'Choisis 2 gemmes et 1 enchantement',
    choices: [...gems, ...enchantments],
  };
}

export function createCombatRewardOffer(
  combatIndex: number,
  random: () => number = Math.random,
): RewardOffer {
  return {
    id: `recompense-combat-${combatIndex}`,
    title: `Récompense du combat ${combatIndex}`,
    choices: pickDistinct(ALL_CONTENT, 3, random),
  };
}

export function createStarterOffers(random: () => number = Math.random): readonly RewardOffer[] {
  return [
    createWeaponStarterOffer(),
    createArmorStarterOffer(),
    createGemEnchantStarterOffer(random),
  ];
}

export function createFloorRewardOffers(
  combatCount: number,
  random: () => number = Math.random,
): readonly RewardOffer[] {
  if (!Number.isInteger(combatCount) || combatCount < 1) {
    throw new Error('Nombre de combats invalide');
  }
  return Array.from({ length: combatCount }, (_, index) =>
    createCombatRewardOffer(index + 1, random),
  );
}

export function pickReward(inventory: Inventory, offer: RewardOffer, choiceIndex: number): Inventory {
  if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= offer.choices.length) {
    throw new Error('Choix de récompense invalide');
  }
  return addContentToInventory(inventory, offer.choices[choiceIndex]);
}
