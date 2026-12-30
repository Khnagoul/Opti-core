import type { EquipmentDefinition, Rarity, StatBonus } from '../domain/shared/types';

function armor(
  id: string,
  name: string,
  slot: string,
  rarity: Rarity,
  price: number,
  unlockCost: number,
  minFloor: number,
  socketCount: number,
  armorValue: number,
  staminaValue: number,
  bonuses: readonly StatBonus[],
  description: string,
): EquipmentDefinition {
  return {
    id,
    kind: 'equipment',
    name,
    description,
    rarity,
    price,
    unlockCost,
    minFloor,
    category: 'armor',
    slot,
    baseStats: [
      { stat: 'armor', value: armorValue, unit: 'flat' },
      { stat: 'stamina', value: staminaValue, unit: 'flat' },
      ...bonuses,
    ],
    socketCount,
    effects: [],
  };
}

export const ARMORS: readonly EquipmentDefinition[] = [
  armor('casque-cuir', 'Casque de cuir', 'head', 'common', 6, 0, 0, 0, 6, 4, [], 'Un casque léger pour les premiers étages.'),
  armor('casque-prisme', 'Casque prisme', 'head', 'rare', 18, 2, 2, 1, 25, 20, [{ stat: 'intellect', value: 4, unit: 'flat' }], 'Un casque cristallin qui soutient les sorts.'),
  armor('amulette-cuivre', 'Amulette de cuivre', 'neck', 'common', 5, 0, 0, 0, 2, 3, [{ stat: 'spirit', value: 2, unit: 'flat' }], 'Une amulette simple avec une légère protection.'),
  armor('amulette-astrale', 'Amulette astrale', 'neck', 'epic', 26, 4, 3, 2, 35, 50, [{ stat: 'all_stats', value: 3, unit: 'flat' }], 'Une amulette qui renforce toutes les caractéristiques.'),
  armor('epaulieres-toile', 'Épaulières de toile', 'shoulders', 'common', 7, 0, 0, 0, 6, 5, [], 'Des épaulières souples sans socket.'),
  armor('epaulieres-gardien', 'Épaulières du gardien', 'shoulders', 'rare', 20, 2, 2, 1, 30, 20, [{ stat: 'defense_rating', value: 4, unit: 'flat' }], 'Des épaulières renforcées pour encaisser les coups.'),
  armor('plastron-cuir', 'Plastron de cuir', 'chest', 'common', 10, 0, 0, 1, 10, 8, [], 'Une armure de base avec un emplacement de gemme.'),
  armor('egide-prisme', 'Égide prisme', 'chest', 'epic', 32, 4, 3, 2, 70, 60, [{ stat: 'resist_all', value: 5, unit: 'flat' }], 'Une armure cristalline très résistante.'),
  armor('brassards-cuir', 'Brassards de cuir', 'wrists', 'common', 5, 0, 0, 0, 4, 4, [], 'Des brassards simples et légers.'),
  armor('brassards-ronces', 'Brassards de ronces', 'wrists', 'rare', 16, 2, 2, 1, 18, 15, [{ stat: 'strength', value: 4, unit: 'flat' }], 'Des brassards qui ajoutent un peu de puissance.'),
  armor('gants-toile', 'Gants de toile', 'hands', 'common', 5, 0, 0, 0, 3, 3, [{ stat: 'haste_rating', value: 2, unit: 'flat' }], 'Des gants souples qui favorisent la rapidité.'),
  armor('gants-forge', 'Gants de forge', 'hands', 'epic', 24, 3, 3, 2, 40, 45, [{ stat: 'strength', value: 8, unit: 'flat' }], 'Des gants robustes pour augmenter la force.'),
  armor('ceinture-toile', 'Ceinture de toile', 'waist', 'common', 5, 0, 0, 0, 3, 4, [{ stat: 'mana_per_5_seconds', value: 1, unit: 'flat' }], 'Une ceinture qui améliore légèrement la régénération.'),
  armor('ceinture-bastion', 'Ceinture bastion', 'waist', 'rare', 19, 2, 2, 1, 22, 25, [], 'Une ceinture pensée pour la survie.'),
  armor('jambieres-cuir', 'Jambières de cuir', 'legs', 'common', 8, 0, 0, 0, 8, 6, [], 'Des jambières solides sans emplacement de gemme.'),
  armor('jambieres-givre', 'Jambières de givre', 'legs', 'epic', 27, 4, 3, 2, 55, 55, [{ stat: 'resist_all', value: 6, unit: 'flat' }], 'Des jambières froides qui renforcent les résistances.'),
  armor('bottes-cuir', 'Bottes de cuir', 'feet', 'common', 5, 0, 0, 0, 4, 4, [{ stat: 'agility', value: 2, unit: 'flat' }], 'Des bottes légères pour rester mobile.'),
  armor('bottes-vent', 'Bottes du vent', 'feet', 'rare', 18, 2, 2, 2, 18, 20, [{ stat: 'haste_rating', value: 12, unit: 'flat' }], 'Des bottes qui augmentent fortement la hâte.'),
  armor('anneau-cuivre', 'Anneau de cuivre', 'ring', 'common', 5, 0, 0, 0, 1, 2, [{ stat: 'strength', value: 2, unit: 'flat' }], 'Un anneau simple avec un léger bonus d’attaque.'),
  armor('anneau-core', 'Anneau du Core', 'ring', 'mythic', 40, 7, 5, 3, 45, 100, [{ stat: 'all_stats', value: 5, unit: 'flat' }], 'Un anneau mythique avec trois sockets et un bonus global.'),
];
