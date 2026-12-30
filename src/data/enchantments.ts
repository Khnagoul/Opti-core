import type { EffectDefinition, EnchantmentDefinition, EquipmentCategory, Rarity, StatBonus } from '../domain/shared/types';

function enchantment(
  id: string,
  name: string,
  target: EquipmentCategory | 'any',
  rarity: Rarity,
  price: number,
  unlockCost: number,
  minFloor: number,
  bonuses: readonly StatBonus[],
  description: string,
  effects: readonly EffectDefinition[] = [],
  storageSize = 1,
): EnchantmentDefinition {
  return {
    id,
    kind: 'enchantment',
    name,
    description,
    rarity,
    price,
    unlockCost,
    minFloor,
    storageSize,
    target,
    bonuses,
    effects,
  };
}

export const ENCHANTMENTS: readonly EnchantmentDefinition[] = [
  enchantment('ronce', 'Ronce', 'any', 'common', 10, 0, 1, [], 'Inflige 4 dégâts à chaque attaque subie.', [{ id: 'thorns', value: 4, unit: 'flat' }]),
  enchantment('siphon', 'Siphon', 'any', 'rare', 15, 2, 1, [], 'Soigne de 15 % des dégâts infligés.', [{ id: 'leech', value: 0.15, unit: 'percent' }]),
  enchantment('echo', 'Écho', 'focus', 'epic', 20, 4, 2, [], 'Répète parfois un sort à puissance réduite.', [{ id: 'echo', value: 0.25, unit: 'percent' }]),
  enchantment('execution', 'Exécution', 'weapon', 'epic', 22, 5, 3, [], 'Augmente les dégâts contre les ennemis affaiblis.', [{ id: 'execution', value: 0.3, unit: 'percent' }]),
  enchantment('surcharge', 'Surcharge', 'focus', 'mythic', 24, 6, 4, [{ stat: 'mana', value: -10, unit: 'flat' }], 'Augmente les sorts au prix du mana maximum.', [{ id: 'overcharge', value: 0.3, unit: 'percent' }]),
  enchantment('affutage', 'Affûtage', 'weapon', 'common', 8, 0, 0, [{ stat: 'damage_bonus', value: 2, unit: 'flat' }], 'Ajoute 2 dégâts à toutes les attaques.'),
  enchantment('protection', 'Protection', 'armor', 'common', 8, 0, 0, [{ stat: 'armor', value: 10, unit: 'flat' }], 'Ajoute 10 points d’armure.'),
  enchantment('vitalite', 'Vitalité', 'any', 'common', 10, 0, 0, [{ stat: 'stamina', value: 15, unit: 'flat' }], 'Ajoute 15 points d’endurance.'),
  enchantment('precision', 'Précision', 'weapon', 'rare', 12, 1, 1, [{ stat: 'hit_rating', value: 4, unit: 'flat' }], 'Augmente le score de toucher.'),
  enchantment('hate', 'Hâte', 'weapon', 'rare', 14, 2, 2, [{ stat: 'haste_rating', value: 0.1, unit: 'percent' }], 'Augmente la hâte de 10 %.'),
  enchantment('puissance-sorts', 'Puissance des sorts', 'focus', 'rare', 14, 2, 2, [{ stat: 'spell_power', value: 0.1, unit: 'percent' }], 'Augmente la puissance des sorts de 10 %.'),
  enchantment('endurance', 'Endurance', 'armor', 'rare', 12, 1, 1, [{ stat: 'stamina', value: 0.2, unit: 'percent' }], 'Augmente l’endurance de 20 %.'),
  enchantment('penetration-enchantement', 'Pénétration', 'weapon', 'epic', 20, 4, 3, [{ stat: 'armor_penetration_rating', value: 10, unit: 'flat' }], 'Ajoute 10 points de pénétration d’armure.'),
  enchantment('resistance', 'Résistance', 'any', 'epic', 18, 3, 3, [{ stat: 'resist_all', value: 8, unit: 'flat' }], 'Augmente toutes les résistances de 8 points.'),
  enchantment('critique', 'Critique', 'weapon', 'epic', 22, 4, 3, [{ stat: 'critical_strike_rating', value: 12, unit: 'flat' }], 'Ajoute 12 points de score de critique.'),
  enchantment('expertise', 'Expertise', 'any', 'rare', 15, 2, 2, [{ stat: 'expertise_rating', value: 5, unit: 'flat' }], 'Augmente le score d’expertise.'),
  enchantment('mana', 'Mana', 'any', 'rare', 14, 2, 2, [{ stat: 'mana_per_5_seconds', value: 3, unit: 'flat' }], 'Régénère 3 mana supplémentaires toutes les 5 secondes.'),
  enchantment('defense', 'Défense', 'armor', 'epic', 20, 3, 3, [{ stat: 'defense_rating', value: 10, unit: 'flat' }], 'Ajoute 10 points de score de défense.'),
  enchantment('agilite', 'Agilité', 'any', 'epic', 20, 4, 3, [{ stat: 'agility', value: 10, unit: 'flat' }], 'Ajoute 10 points d’agilité.'),
  enchantment('benediction', 'Bénédiction', 'any', 'mythic', 35, 8, 5, [{ stat: 'all_stats', value: 0.05, unit: 'percent' }], 'Augmente les caractéristiques principales de 5 %.'),
];
