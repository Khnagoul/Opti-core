import { describe, expect, it } from 'vitest';
import { createEquipmentInstance, getEquipmentStats } from './equipment';
import { addStatBonuses, calculateStats, getFlatStat } from './stats';
import type { EnchantmentDefinition, GemDefinition, WeaponDefinition } from './types';

const metadata = {
  description: 'Contenu de test',
  rarity: 'common',
  price: 1,
  unlockCost: 0,
  minFloor: 0,
  storageSize: 1,
} as const;

const equipment: WeaponDefinition = {
  id: 'sword',
  kind: 'equipment',
  name: 'Épée',
  ...metadata,
  category: 'weapon',
  slot: 'main_hand',
  baseDamage: 10,
  damageType: 'melee',
  baseStats: [{ stat: 'damage_bonus', value: 10, unit: 'flat' }],
  socketCount: 2,
  effects: [],
};

const gem: GemDefinition = {
  id: 'ruby',
  kind: 'gem',
  name: 'Rubis',
  ...metadata,
  color: 'red',
  bonuses: [{ stat: 'strength', value: 6, unit: 'flat' }],
  effects: [],
};

const enchantment: EnchantmentDefinition = {
  id: 'sharp',
  kind: 'enchantment',
  name: 'Affûtage',
  ...metadata,
  target: 'weapon',
  bonuses: [{ stat: 'damage_bonus', value: 0.1, unit: 'percent' }],
  effects: [],
};

describe('stats et équipements partagés', () => {
  it('additionne séparément les bonus plats et les pourcentages', () => {
    const stats = addStatBonuses(
      [{ stat: 'damage_bonus', value: 10, unit: 'flat' }],
      [
        { stat: 'damage_bonus', value: 5, unit: 'flat' },
        { stat: 'damage_bonus', value: 0.1, unit: 'percent' },
      ],
    );

    expect(stats.damage_bonus).toEqual({ flat: 15, percent: 0.1 });
    expect(getFlatStat(stats, 'damage_bonus')).toBe(15);
  });

  it('applique all_stats aux cinq caractéristiques principales', () => {
    const stats = calculateStats([{ stat: 'all_stats', value: 2, unit: 'flat' }]);

    expect(stats.all_stats).toBeUndefined();
    for (const stat of ['strength', 'agility', 'stamina', 'intellect', 'spirit'] as const) {
      expect(stats[stat]?.flat).toBe(2);
    }
  });

  it('calcule les stats avec les gemmes et un enchantement', () => {
    const instance = createEquipmentInstance(equipment);
    const withGem = { ...instance, gems: [gem, null] };
    const withEnchantment = { ...withGem, enchantment };

    expect(instance.gems).toHaveLength(2);
    expect(getEquipmentStats(withEnchantment).damage_bonus).toEqual({ flat: 10, percent: 0.1 });
    expect(getEquipmentStats(withEnchantment).strength?.flat).toBe(6);
  });
});
