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
    baseStats: [{ stat: 'armor', value: armorValue, unit: 'flat' }, ...bonuses],
    socketCount,
    effects: [],
  };
}

export const ARMORS: readonly EquipmentDefinition[] = [
  armor('casque-cuir', 'Casque de cuir', 'head', 'common', 6, 0, 0, 0, 2, [{ stat: 'stamina', value: 2, unit: 'flat' }], 'Un casque léger pour les premiers étages.'),
  armor('casque-prisme', 'Casque prisme', 'head', 'rare', 18, 2, 2, 1, 5, [{ stat: 'intellect', value: 3, unit: 'flat' }], 'Un casque cristallin qui soutient les sorts.'),
  armor('amulette-cuivre', 'Amulette de cuivre', 'neck', 'common', 5, 0, 0, 0, 1, [{ stat: 'spirit', value: 1, unit: 'flat' }], 'Une amulette simple avec une légère protection.'),
  armor('amulette-astrale', 'Amulette astrale', 'neck', 'epic', 26, 4, 3, 2, 3, [{ stat: 'all_stats', value: 2, unit: 'flat' }], 'Une amulette qui renforce toutes les caractéristiques.'),
  armor('epaulieres-toile', 'Épaulières de toile', 'shoulders', 'common', 7, 0, 0, 0, 2, [], 'Des épaulières souples sans socket.'),
  armor('epaulieres-gardien', 'Épaulières du gardien', 'shoulders', 'rare', 20, 2, 2, 1, 6, [{ stat: 'defense_rating', value: 3, unit: 'flat' }], 'Des épaulières renforcées pour encaisser les coups.'),
  armor('plastron-cuir', 'Plastron de cuir', 'chest', 'common', 10, 0, 0, 1, 4, [], 'Une armure de base avec un emplacement de gemme.'),
  armor('egide-prisme', 'Égide prisme', 'chest', 'epic', 32, 4, 3, 2, 9, [{ stat: 'stamina', value: 10, unit: 'flat' }], 'Une armure cristalline très résistante.'),
  armor('brassards-cuir', 'Brassards de cuir', 'wrists', 'common', 5, 0, 0, 0, 1, [], 'Des brassards simples et légers.'),
  armor('brassards-ronces', 'Brassards de ronces', 'wrists', 'rare', 16, 2, 2, 1, 3, [{ stat: 'attack_power', value: 2, unit: 'flat' }], 'Des brassards qui ajoutent un peu de puissance.'),
  armor('gants-toile', 'Gants de toile', 'hands', 'common', 5, 0, 0, 0, 1, [{ stat: 'haste_rating', value: 1, unit: 'flat' }], 'Des gants souples qui favorisent la rapidité.'),
  armor('gants-forge', 'Gants de forge', 'hands', 'epic', 24, 3, 3, 2, 4, [{ stat: 'strength', value: 5, unit: 'flat' }], 'Des gants robustes pour augmenter la force.'),
  armor('ceinture-toile', 'Ceinture de toile', 'waist', 'common', 5, 0, 0, 0, 1, [{ stat: 'mana_per_5_seconds', value: 1, unit: 'flat' }], 'Une ceinture qui améliore légèrement la régénération.'),
  armor('ceinture-bastion', 'Ceinture bastion', 'waist', 'rare', 19, 2, 2, 1, 5, [{ stat: 'stamina', value: 6, unit: 'flat' }], 'Une ceinture pensée pour la survie.'),
  armor('jambieres-cuir', 'Jambières de cuir', 'legs', 'common', 8, 0, 0, 0, 3, [], 'Des jambières solides sans emplacement de gemme.'),
  armor('jambieres-givre', 'Jambières de givre', 'legs', 'epic', 27, 4, 3, 2, 7, [{ stat: 'resist_all', value: 3, unit: 'flat' }], 'Des jambières froides qui renforcent les résistances.'),
  armor('bottes-cuir', 'Bottes de cuir', 'feet', 'common', 5, 0, 0, 0, 1, [{ stat: 'agility', value: 1, unit: 'flat' }], 'Des bottes légères pour rester mobile.'),
  armor('bottes-vent', 'Bottes du vent', 'feet', 'rare', 18, 2, 2, 2, 3, [{ stat: 'haste_rating', value: 5, unit: 'flat' }], 'Des bottes qui augmentent fortement la hâte.'),
  armor('anneau-cuivre', 'Anneau de cuivre', 'ring', 'common', 5, 0, 0, 0, 1, [{ stat: 'attack_power', value: 1, unit: 'flat' }], 'Un anneau simple avec un léger bonus d’attaque.'),
  armor('anneau-core', 'Anneau du Core', 'ring', 'mythic', 40, 7, 5, 3, 2, [{ stat: 'all_stats', value: 3, unit: 'flat' }], 'Un anneau mythique avec trois sockets et un bonus global.'),
];
