import { describe, expect, it } from 'vitest';
import { ARMOR_SLOTS, getArmorValue } from '../domain/armors/armors';
import { calculateMaxHealth } from '../domain/combat/combat';
import { calculateStats, getEffectiveStat } from '../domain/shared/stats';
import { CORE_STAT_IDS, DAMAGE_TYPES } from '../domain/shared/types';
import { ALL_CONTENT, ARMORS, CONTENT_REGISTRY, ENCHANTMENTS, GEMS, WEAPONS } from './index';

describe('sets de base unifiés', () => {
  it('contient 20 définitions par domaine et 80 identifiants uniques', () => {
    expect(WEAPONS).toHaveLength(20);
    expect(ARMORS).toHaveLength(20);
    expect(GEMS).toHaveLength(20);
    expect(ENCHANTMENTS).toHaveLength(20);
    expect(ALL_CONTENT).toHaveLength(80);
    expect(CONTENT_REGISTRY.size).toBe(80);
  });

  it('conserve les dégâts de base des armes communes entre 1 et 3', () => {
    const commonWeapons = WEAPONS.filter((weapon) => weapon.rarity === 'common');

    expect(commonWeapons.length).toBeGreaterThan(0);
    for (const weapon of commonWeapons) {
      expect(weapon.baseDamage).toBeGreaterThanOrEqual(1);
      expect(weapon.baseDamage).toBeLessThanOrEqual(3);
    }
  });

  it('utilise uniquement les stats communes dans les nouveaux sets', () => {
    const coreStats = new Set<string>(CORE_STAT_IDS);

    for (const definition of ALL_CONTENT) {
      const bonuses = definition.kind === 'equipment' ? definition.baseStats : definition.bonuses;
      for (const bonus of bonuses) {
        expect(coreStats.has(bonus.stat)).toBe(true);
      }
    }
  });

  it('valide les métadonnées et les nombres de sockets', () => {
    for (const definition of ALL_CONTENT) {
      expect(definition.id.trim()).not.toBe('');
      expect(definition.price).toBeGreaterThanOrEqual(0);
      expect(definition.unlockCost).toBeGreaterThanOrEqual(0);
      expect(definition.minFloor).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(definition.storageSize)).toBe(true);
      expect(definition.storageSize).toBeGreaterThanOrEqual(1);

      if (definition.kind === 'equipment') {
        expect(Number.isInteger(definition.socketCount)).toBe(true);
        expect(definition.socketCount).toBeGreaterThanOrEqual(0);

        if (definition.category === 'weapon') {
          expect(definition.baseDamage).toBeGreaterThan(0);
          expect(DAMAGE_TYPES).toContain(definition.damageType);
        }

        if (definition.category === 'armor') {
          const stamina = definition.baseStats.find((bonus) => bonus.stat === 'stamina');
          expect(stamina?.value).toBeGreaterThan(0);
        }
      }
    }
  });

  it('permet au réservoir optimisé de contenus d’atteindre le plafond de 10 000 PV', () => {
    const bestArmors = ARMOR_SLOTS.map((slot) => {
      const candidates = ARMORS.filter((armor) => armor.slot === slot);
      return candidates.reduce((best, current) => {
        const bestStamina = getEffectiveStat(calculateStats(best.baseStats), 'stamina');
        const currentStamina = getEffectiveStat(calculateStats(current.baseStats), 'stamina');
        return currentStamina > bestStamina ? current : best;
      });
    });
    const bonuses = [
      ...bestArmors.flatMap((armor) => armor.baseStats),
      ...GEMS.flatMap((gem) => gem.bonuses),
      ...ENCHANTMENTS.flatMap((enchantment) => enchantment.bonuses),
    ];

    expect(calculateMaxHealth(calculateStats(bonuses))).toBe(10000);
  });

  it('répartit les 20 armures sur 10 emplacements avec deux variantes', () => {
    const slots = new Set(ARMORS.map((armor) => armor.slot));

    expect(slots.size).toBe(10);
    for (const slot of slots) {
      expect(ARMORS.filter((armor) => armor.slot === slot)).toHaveLength(2);
    }
  });

  it('conserve les dix emplacements historiques avec leurs valeurs rééquilibrées', () => {
    const expected = {
      'Casque de cuir': 6,
      'Amulette de cuivre': 2,
      'Épaulières de toile': 6,
      'Plastron de cuir': 10,
      'Brassards de cuir': 4,
      'Gants de toile': 3,
      'Ceinture de toile': 3,
      'Jambières de cuir': 8,
      'Bottes de cuir': 4,
      'Anneau de cuivre': 1,
    };
    const actual = Object.fromEntries(
      ARMORS.map((armor) => [armor.name, getArmorValue(armor)]),
    );

    expect(actual).toMatchObject(expected);
  });
});
