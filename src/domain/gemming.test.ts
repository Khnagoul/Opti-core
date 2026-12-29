import { describe, expect, it } from 'vitest';
import { BASE_EQUIPMENT, BASE_GEMS, STARTER_INVENTORY } from '../data/baseSet';
import {
  createEquipment,
  getEquipmentStats,
  socketGem,
  unsocketGem,
} from './gemming';
import { STAT_IDS } from './stats';

describe('premier set de gemmes', () => {
  it('couvre les 23 types de bonus', () => {
    const usedStats = new Set(BASE_GEMS.flatMap((gem) => Object.keys(gem.bonus)));

    expect(STAT_IDS).toHaveLength(23);
    expect(usedStats.size).toBe(23);
    for (const stat of STAT_IDS) {
      expect(usedStats.has(stat)).toBe(true);
    }
  });

  it('crée des objets avec un nombre variable de sockets', () => {
    const socketCounts = BASE_EQUIPMENT.map((definition) => createEquipment(definition).sockets.length);

    expect(socketCounts).toEqual([2, 1, 3, 0]);
  });

  it('sertit une gemme et applique son bonus sans muter l’objet initial', () => {
    const equipment = createEquipment(BASE_EQUIPMENT[0]);
    const gem = BASE_GEMS[0];
    const result = socketGem(equipment, gem, 0, STARTER_INVENTORY);

    expect(result.equipment.sockets[0]).toBe(gem);
    expect(result.inventory[gem.id]).toBe(0);
    expect(equipment.sockets[0]).toBeNull();
    expect(STARTER_INVENTORY[gem.id]).toBe(1);
    expect(getEquipmentStats(result.equipment)).toMatchObject({
      strength: 8,
      stamina: 4,
      attack_power: 10,
    });
  });

  it('additionne les bonus de plusieurs gemmes', () => {
    const equipment = createEquipment(BASE_EQUIPMENT[0]);
    const first = socketGem(equipment, BASE_GEMS[0], 0, STARTER_INVENTORY);
    const second = socketGem(first.equipment, BASE_GEMS[5], 1, first.inventory);

    expect(getEquipmentStats(second.equipment)).toMatchObject({
      strength: 8,
      stamina: 4,
      attack_power: 18,
      critical_strike_rating: 4,
    });
  });

  it('applique les bonus polyvalents aux caractéristiques principales', () => {
    const equipment = createEquipment(BASE_EQUIPMENT[2]);
    const result = socketGem(equipment, BASE_GEMS[4], 0, STARTER_INVENTORY);
    const stats = getEquipmentStats(result.equipment);

    expect(stats).toMatchObject({
      strength: 2,
      agility: 2,
      stamina: 2,
      intellect: 2,
      spirit: 2,
      spell_power: 8,
    });
    expect(stats.all_stats).toBeUndefined();
  });

  it('refuse les sockets invalides et les emplacements déjà occupés', () => {
    const equipment = createEquipment(BASE_EQUIPMENT[0]);
    const result = socketGem(equipment, BASE_GEMS[0], 0, STARTER_INVENTORY);

    expect(() => socketGem(result.equipment, BASE_GEMS[1], 0, result.inventory)).toThrow(/occupé/);
    expect(() => socketGem(equipment, BASE_GEMS[1], 2, STARTER_INVENTORY)).toThrow(/invalide/);
    expect(() => socketGem(createEquipment(BASE_EQUIPMENT[3]), BASE_GEMS[1], 0, STARTER_INVENTORY)).toThrow(/invalide/);
  });

  it('respecte le stock limité et le restaure lors du retrait', () => {
    const equipment = createEquipment(BASE_EQUIPMENT[1]);
    const gem = BASE_GEMS[0];
    const result = socketGem(equipment, gem, 0, STARTER_INVENTORY);

    expect(result.inventory[gem.id]).toBe(0);
    expect(() => socketGem(createEquipment(BASE_EQUIPMENT[1]), gem, 0, result.inventory)).toThrow(/indisponible/);

    const removed = unsocketGem(result.equipment, 0, result.inventory);
    expect(removed.equipment.sockets[0]).toBeNull();
    expect(removed.inventory[gem.id]).toBe(1);
    expect(getEquipmentStats(removed.equipment)).toEqual(equipment.baseStats);
  });
});
