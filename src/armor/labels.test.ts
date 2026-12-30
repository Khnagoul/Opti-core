import { describe, expect, it } from 'vitest';
import { ARMOR_SLOTS } from '../domain/armors/armors';
import { ARMOR_SLOT_LABELS, getArmorSlotLabel } from './labels';

describe('labels des emplacements d’armure', () => {
  it('couvre exactement les slots canoniques de #19', () => {
    expect(Object.keys(ARMOR_SLOT_LABELS).sort()).toEqual([...ARMOR_SLOTS].sort());
  });

  it('fournit les labels français dans l’ordre canonique', () => {
    expect(ARMOR_SLOTS.map((slot) => getArmorSlotLabel(slot))).toEqual([
      'Casque',
      'Amulette',
      'Épaulières',
      'Plastron',
      'Brassards',
      'Gants',
      'Ceinture',
      'Jambières',
      'Bottes',
      'Anneau',
    ]);
  });

  it('retrouve un label par son identifiant commun', () => {
    expect(getArmorSlotLabel('head')).toBe('Casque');
    expect(getArmorSlotLabel('ring')).toBe('Anneau');
  });
});
