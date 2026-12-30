import type { EffectDefinition, GemDefinition, GemColor, Rarity, StatBonus } from '../domain/shared/types';

function gem(
  id: string,
  name: string,
  color: GemColor,
  rarity: Rarity,
  price: number,
  unlockCost: number,
  minFloor: number,
  bonuses: readonly StatBonus[],
  description: string,
  effects: readonly EffectDefinition[] = [],
  storageSize = 1,
): GemDefinition {
  return {
    id,
    kind: 'gem',
    name,
    description,
    rarity,
    price,
    unlockCost,
    minFloor,
    storageSize,
    color,
    bonuses,
    effects,
  };
}

export const GEMS: readonly GemDefinition[] = [
  gem('force-endurance', 'Gemme de force et d’endurance', 'red', 'common', 6, 0, 0, [{ stat: 'strength', value: 6, unit: 'flat' }, { stat: 'stamina', value: 4, unit: 'flat' }], 'Un bonus équilibré entre force et survie.'),
  gem('agilite-esquive', 'Gemme d’agilité et d’esquive', 'red', 'common', 6, 0, 0, [{ stat: 'agility', value: 6, unit: 'flat' }, { stat: 'dodge_rating', value: 4, unit: 'flat' }], 'Une gemme pour les builds mobiles.'),
  gem('intelligence-mana', 'Gemme d’intelligence et de mana', 'blue', 'common', 7, 0, 0, [{ stat: 'intellect', value: 6, unit: 'flat' }, { stat: 'mana_per_5_seconds', value: 2, unit: 'flat' }], 'Elle soutient les sorts et la régénération.'),
  gem('esprit-sorts', 'Gemme d’esprit et de sorts', 'blue', 'common', 7, 0, 0, [{ stat: 'spirit', value: 5, unit: 'flat' }, { stat: 'spell_power', value: 7, unit: 'flat' }], 'Un bonus dédié à la magie.'),
  gem('polyvalente', 'Gemme polyvalente', 'prismatic', 'rare', 14, 2, 2, [{ stat: 'all_stats', value: 2, unit: 'flat' }], 'Elle augmente les cinq caractéristiques principales.'),
  gem('attaque-critique', 'Gemme d’attaque critique', 'orange', 'rare', 12, 1, 1, [{ stat: 'attack_power', value: 8, unit: 'flat' }, { stat: 'critical_strike_rating', value: 4, unit: 'flat' }], 'Un mélange de puissance et de critique.'),
  gem('melee-toucher', 'Gemme de mêlée précise', 'orange', 'common', 8, 0, 1, [{ stat: 'melee_damage', value: 3, unit: 'flat' }, { stat: 'hit_rating', value: 4, unit: 'flat' }], 'Elle améliore les coups de mêlée et leur précision.'),
  gem('hate-expertise', 'Gemme de hâte et d’expertise', 'yellow', 'rare', 12, 1, 1, [{ stat: 'haste_rating', value: 5, unit: 'flat' }, { stat: 'expertise_rating', value: 4, unit: 'flat' }], 'Une gemme rapide et précise.'),
  gem('penetration', 'Gemme de pénétration', 'purple', 'rare', 13, 2, 2, [{ stat: 'armor_penetration_rating', value: 4, unit: 'flat' }, { stat: 'spell_penetration', value: 5, unit: 'flat' }], 'Elle perce les défenses physiques et magiques.'),
  gem('defense-parade', 'Gemme de défense et de parade', 'green', 'common', 8, 0, 1, [{ stat: 'defense_rating', value: 5, unit: 'flat' }, { stat: 'parry_rating', value: 4, unit: 'flat' }], 'Un bonus défensif pour les builds au corps à corps.'),
  gem('resilience-blocage', 'Gemme de résilience et de blocage', 'meta', 'rare', 15, 2, 2, [{ stat: 'resilience_rating', value: 4, unit: 'flat' }, { stat: 'shield_block_value', value: 3, unit: 'flat' }], 'Une gemme méta orientée protection.'),
  gem('resistances-mana', 'Gemme de résistances et de mana', 'prismatic', 'rare', 14, 2, 2, [{ stat: 'resist_all', value: 3, unit: 'flat' }, { stat: 'mana', value: 5, unit: 'flat' }], 'Elle protège contre les éléments et augmente le mana.'),
  gem('rubis-brut', 'Rubis brut', 'red', 'common', 7, 0, 0, [{ stat: 'attack_power', value: 3, unit: 'flat' }], 'Un rubis simple qui augmente l’attaque.'),
  gem('jade-vital', 'Jade vital', 'green', 'common', 7, 0, 0, [{ stat: 'stamina', value: 12, unit: 'flat' }], 'Un jade qui renforce fortement l’endurance.'),
  gem('topaze-nerveuse', 'Topaze nerveuse', 'yellow', 'rare', 12, 2, 2, [{ stat: 'critical_strike_rating', value: 6, unit: 'flat' }], 'Une topaze qui augmente le score de critique.'),
  gem('saphir-veloce', 'Saphir véloce', 'blue', 'rare', 12, 2, 2, [{ stat: 'haste_rating', value: 8, unit: 'flat' }], 'Un saphir qui accélère les actions.'),
  gem('opale-puissance', 'Opale de puissance', 'prismatic', 'epic', 20, 5, 4, [{ stat: 'all_stats', value: 3, unit: 'flat' }], 'Une opale épique au bonus global.'),
  gem('grenat-sang', 'Grenat de sang', 'red', 'epic', 18, 4, 3, [{ stat: 'strength', value: 10, unit: 'flat' }, { stat: 'stamina', value: 4, unit: 'flat' }], 'Un grenat puissant pour les builds de force.'),
  gem('larme-cauchemar', 'Larme de cauchemar', 'prismatic', 'mythic', 35, 8, 5, [{ stat: 'all_stats', value: 6, unit: 'flat' }], 'Une larme mythique au bonus global exceptionnel.'),
  gem('diamant-terre', 'Diamant de terre', 'meta', 'epic', 22, 4, 3, [{ stat: 'stamina', value: 12, unit: 'flat' }], 'Un diamant qui renforce l’armure des objets.', [{ id: 'armor_from_items', value: 0.02, unit: 'percent' }]),
];
