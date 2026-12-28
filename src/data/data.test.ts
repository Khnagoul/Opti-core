import { describe, expect, it } from 'vitest';
import equipment from './equipment.json';
import gems from './gems.json';
import stats from './stats.json';
import talents from './talents.json';

describe('bases de données Opti Core', () => {
  it('conserve des identifiants de gemmes uniques', () => {
    expect(gems.metadata.count).toBe(gems.gems.length);
    expect(new Set(gems.gems.map((gem) => gem.itemId)).size).toBe(gems.gems.length);
  });

  it('conserve des identifiants de statistiques uniques', () => {
    expect(stats.metadata.count).toBe(stats.stats.length);
    expect(stats.stats.length).toBeGreaterThan(0);
    expect(new Set(stats.stats.map((stat) => stat.id)).size).toBe(stats.stats.length);
  });

  it('limite les équipements à deux pièces par emplacement', () => {
    expect(equipment.metadata.slotCount).toBe(equipment.slots.length);
    expect(equipment.metadata.itemCount).toBe(equipment.items.length);
    expect(equipment.slots.length).toBeGreaterThan(0);
    for (const slot of equipment.slots) {
      expect(slot.selectedItemCount).toBeLessThanOrEqual(2);
      expect(slot.selectedItemIds).toHaveLength(slot.selectedItemCount);
    }
  });

  it('laisse les talents à définir', () => {
    expect(talents.metadata.count).toBe(0);
    expect(talents.talents).toEqual([]);
    expect(talents.fieldsToDefine.length).toBeGreaterThan(0);
  });
});
