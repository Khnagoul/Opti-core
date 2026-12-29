import type { EquipmentDefinition, Rarity, StatBonus } from '../domain/shared/types';

function weapon(
  id: string,
  name: string,
  slot: string,
  rarity: Rarity,
  price: number,
  unlockCost: number,
  minFloor: number,
  socketCount: number,
  baseStats: readonly StatBonus[],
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
    category: 'weapon',
    slot,
    baseStats,
    socketCount,
    effects: [],
  };
}

export const WEAPONS: readonly EquipmentDefinition[] = [
  weapon('lame-rouillee', 'Lame rouillée', 'main_hand', 'common', 8, 0, 0, 1, [{ stat: 'attack_power', value: 4, unit: 'flat' }], 'Une lame simple pour commencer l’aventure.'),
  weapon('coutelas-chasse', 'Coutelas de chasse', 'main_hand', 'common', 7, 0, 0, 0, [{ stat: 'attack_power', value: 3, unit: 'flat' }, { stat: 'hit_rating', value: 2, unit: 'flat' }], 'Une lame légère sans emplacement de gemme.'),
  weapon('masse-apprenti', 'Masse d’apprenti', 'main_hand', 'common', 9, 0, 0, 1, [{ stat: 'attack_power', value: 5, unit: 'flat' }], 'Une masse équilibrée pour les premiers combats.'),
  weapon('arc-court', 'Arc court', 'ranged', 'common', 12, 1, 1, 1, [{ stat: 'attack_power', value: 4, unit: 'flat' }, { stat: 'hit_rating', value: 3, unit: 'flat' }], 'Un arc souple adapté aux cibles proches.'),
  weapon('hache-bucheron', 'Hache de bûcheron', 'two_hand', 'common', 14, 1, 1, 1, [{ stat: 'attack_power', value: 7, unit: 'flat' }], 'Une hache robuste à deux mains.'),
  weapon('lame-onde', 'Lame d’onde', 'main_hand', 'rare', 18, 2, 2, 2, [{ stat: 'attack_power', value: 8, unit: 'flat' }, { stat: 'critical_strike_rating', value: 5, unit: 'flat' }], 'Ses vibrations améliorent la précision des frappes.'),
  weapon('coutelas-void', 'Coutelas du vide', 'main_hand', 'epic', 34, 5, 4, 1, [{ stat: 'attack_power', value: 14, unit: 'flat' }, { stat: 'armor_penetration_rating', value: 6, unit: 'flat' }], 'Peu de sockets, mais une puissance brute redoutable.'),
  weapon('baton-ancien', 'Bâton ancien', 'two_hand', 'rare', 24, 2, 2, 3, [{ stat: 'spell_power', value: 8, unit: 'flat' }, { stat: 'mana_per_5_seconds', value: 2, unit: 'flat' }], 'Un bâton qui favorise les sorts et la régénération.'),
  weapon('dague-ombre', 'Dague de l’ombre', 'main_hand', 'rare', 20, 2, 2, 2, [{ stat: 'attack_power', value: 7, unit: 'flat' }, { stat: 'dodge_rating', value: 4, unit: 'flat' }], 'Une dague discrète qui aide à éviter les coups.'),
  weapon('marteau-siege', 'Marteau de siège', 'two_hand', 'epic', 30, 4, 3, 1, [{ stat: 'attack_power', value: 16, unit: 'flat' }, { stat: 'stamina', value: 6, unit: 'flat' }], 'Une arme lourde pensée pour briser les défenses.'),
  weapon('arc-long', 'Arc long', 'ranged', 'rare', 24, 3, 2, 2, [{ stat: 'attack_power', value: 10, unit: 'flat' }, { stat: 'hit_rating', value: 6, unit: 'flat' }], 'Un arc précis pour les combats à distance.'),
  weapon('arbalete-lourde', 'Arbalète lourde', 'ranged', 'epic', 32, 4, 4, 1, [{ stat: 'attack_power', value: 15, unit: 'flat' }, { stat: 'armor_penetration_rating', value: 8, unit: 'flat' }], 'Ses projectiles perforent facilement les armures.'),
  weapon('lame-givre', 'Lame de givre', 'main_hand', 'epic', 28, 3, 3, 2, [{ stat: 'attack_power', value: 12, unit: 'flat' }, { stat: 'spell_power', value: 6, unit: 'flat' }], 'Une lame froide qui mélange attaque et magie.'),
  weapon('lame-flamme', 'Lame de flamme', 'main_hand', 'epic', 29, 3, 3, 2, [{ stat: 'attack_power', value: 13, unit: 'flat' }, { stat: 'critical_strike_rating', value: 8, unit: 'flat' }], 'Une lame brûlante qui augmente les coups critiques.'),
  weapon('lance-gardien', 'Lance du gardien', 'two_hand', 'rare', 25, 3, 2, 2, [{ stat: 'attack_power', value: 11, unit: 'flat' }, { stat: 'defense_rating', value: 5, unit: 'flat' }], 'Une lance qui protège autant qu’elle frappe.'),
  weapon('couteau-rapide', 'Couteau rapide', 'main_hand', 'rare', 19, 2, 2, 2, [{ stat: 'attack_power', value: 6, unit: 'flat' }, { stat: 'haste_rating', value: 8, unit: 'flat' }], 'Un couteau léger qui privilégie la vitesse.'),
  weapon('masse-lourde', 'Masse lourde', 'two_hand', 'epic', 33, 5, 4, 0, [{ stat: 'attack_power', value: 18, unit: 'flat' }, { stat: 'stamina', value: 8, unit: 'flat' }], 'Une puissance maximale sans socket pour les gemmes.'),
  weapon('arc-elfique', 'Arc elfique', 'ranged', 'mythic', 45, 7, 5, 3, [{ stat: 'attack_power', value: 18, unit: 'flat' }, { stat: 'agility', value: 10, unit: 'flat' }, { stat: 'critical_strike_rating', value: 10, unit: 'flat' }], 'Un arc d’exception aux trois emplacements.'),
  weapon('lame-astrale', 'Lame astrale', 'main_hand', 'mythic', 48, 8, 5, 3, [{ stat: 'attack_power', value: 20, unit: 'flat' }, { stat: 'all_stats', value: 4, unit: 'flat' }], 'Une lame qui renforce toutes les caractéristiques.'),
  weapon('coutelas-neant', 'Coutelas du néant', 'two_hand', 'mythic', 55, 10, 6, 1, [{ stat: 'attack_power', value: 24, unit: 'flat' }, { stat: 'armor_penetration_rating', value: 12, unit: 'flat' }], 'L’ultime arme de perforation du set de base.'),
];
