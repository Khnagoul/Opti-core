import { describe, expect, it } from 'vitest';
import { createContentRegistry, getContentDefinition } from './registry';
import type { EquipmentDefinition, GemDefinition, WeaponDefinition } from './types';

const metadata = {
  description: 'Contenu de test',
  rarity: 'common',
  price: 1,
  unlockCost: 0,
  minFloor: 0,
  storageSize: 1,
} as const;

function makeGem(id: string): GemDefinition {
  return {
    id,
    kind: 'gem',
    name: id,
    ...metadata,
    color: 'red',
    bonuses: [{ stat: 'strength', value: 1, unit: 'flat' }],
    effects: [],
  };
}

function makeEquipment(id: string, socketCount = 1): WeaponDefinition {
  return {
    id,
    kind: 'equipment',
    name: id,
    ...metadata,
    category: 'weapon',
    slot: 'main_hand',
    baseDamage: 10,
    damageType: 'melee',
    baseStats: [{ stat: 'damage_bonus', value: 5, unit: 'flat' }],
    socketCount,
    effects: [],
  };
}

describe('registre de contenu partagé', () => {
  it('retrouve les définitions par identifiant', () => {
    const gem = makeGem('ruby');
    const equipment = makeEquipment('sword');
    const registry = createContentRegistry([gem, equipment]);

    expect(registry.size).toBe(2);
    expect(getContentDefinition(registry, 'ruby')).toBe(gem);
    expect(getContentDefinition(registry, 'sword')).toBe(equipment);
  });

  it('refuse les identifiants dupliqués ou vides', () => {
    expect(() => createContentRegistry([makeGem('ruby'), makeGem('ruby')])).toThrow(/dupliqué/);
    expect(() => createContentRegistry([makeGem('')])).toThrow(/vide/);
  });

  it('refuse les contenus inconnus et les sockets invalides', () => {
    const registry = createContentRegistry([makeGem('ruby')]);

    expect(() => getContentDefinition(registry, 'missing')).toThrow(/inconnu/);
    expect(() => createContentRegistry([makeEquipment('sword', -1)])).toThrow(/sockets invalide/);
  });

  it('refuse les armes sans dégâts de base ou type de dégât valides', () => {
    const invalidDamage: EquipmentDefinition = { ...makeEquipment('sword'), baseDamage: 0 };
    const invalidType: EquipmentDefinition = { ...makeEquipment('sword'), damageType: undefined };

    expect(() => createContentRegistry([invalidDamage])).toThrow(/Dégât de base invalide/);
    expect(() => createContentRegistry([invalidType])).toThrow(/Type de dégât invalide/);
  });

  it('refuse les tailles de stockage invalides', () => {
    expect(() => createContentRegistry([{ ...makeGem('ruby'), storageSize: 0 }])).toThrow(/Taille de stockage invalide/);
    expect(() => createContentRegistry([{ ...makeGem('ruby'), storageSize: 1.5 }])).toThrow(/Taille de stockage invalide/);
  });
});
