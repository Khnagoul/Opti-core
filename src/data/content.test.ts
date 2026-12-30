import { describe, expect, it } from 'vitest';
import { getArmorValue } from '../domain/armors/armors';
import { CORE_STAT_IDS } from '../domain/shared/types';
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
      }
    }
  });

  it('répartit les 20 armures sur 10 emplacements avec deux variantes', () => {
    const slots = new Set(ARMORS.map((armor) => armor.slot));

    expect(slots.size).toBe(10);
    for (const slot of slots) {
      expect(ARMORS.filter((armor) => armor.slot === slot)).toHaveLength(2);
    }
  });

  it('conserve les dix anciens exemples dans le set centralisé', () => {
    const expected = {
      'Casque de cuir': 2,
      'Amulette de cuivre': 1,
      'Épaulières de toile': 2,
      'Plastron de cuir': 4,
      'Brassards de cuir': 1,
      'Gants de toile': 1,
      'Ceinture de toile': 1,
      'Jambières de cuir': 3,
      'Bottes de cuir': 1,
      'Anneau de cuivre': 1,
    };
    const actual = Object.fromEntries(
      ARMORS.map((armor) => [armor.name, getArmorValue(armor)]),
    );

    expect(actual).toMatchObject(expected);
  });
});
