import { describe, expect, it } from 'vitest';
import {
  ALL_CONTENT,
  ARMORS,
  CONTENT_REGISTRY,
  DEFAULT_STORAGE_CAPACITY,
  ENCHANTMENTS,
  GEMS,
  STORAGE_DEFINITIONS,
  WEAPONS,
} from '../../data';
import { STORAGE_CATEGORIES } from '../shared/types';
import {
  addToStorage,
  createStorage,
  getRemainingCapacity,
  getStoredQuantity,
  getUsedCapacity,
  removeFromStorage,
  toStoredItem,
  type StoredItem,
} from './storage';

const weapon: StoredItem = { id: 'epee', name: 'Épée', category: 'weapon', storageSize: 2 };
const armor: StoredItem = { id: 'plastron', name: 'Plastron', category: 'armor', storageSize: 3 };
const gem: StoredItem = { id: 'ruby', name: 'Rubis', category: 'gem', storageSize: 1 };

function getWeapon(slot: string) {
  const definition = WEAPONS.find((weaponDefinition) => weaponDefinition.slot === slot);
  if (!definition) {
    throw new Error(`Arme absente pour le slot : ${slot}`);
  }
  return definition;
}

function getArmor(id: string) {
  const definition = ARMORS.find((armorDefinition) => armorDefinition.id === id);
  if (!definition) {
    throw new Error(`Armure absente : ${id}`);
  }
  return definition;
}

describe('contenants de stockage spécialisé', () => {
  it('définit les quatre contenants avec les catégories communes, hors registre de contenu', () => {
    expect(STORAGE_DEFINITIONS.map((definition) => definition.name)).toEqual([
      'Râtelier d’armes',
      'Coffre d’armures',
      'Bibliothèque de parchemins',
      'Sac de gemmes',
    ]);
    expect(STORAGE_DEFINITIONS.map((definition) => definition.category)).toEqual([
      ...STORAGE_CATEGORIES,
    ]);
    expect(ALL_CONTENT).toHaveLength(80);
    expect(CONTENT_REGISTRY.size).toBe(80);

    for (const definition of STORAGE_DEFINITIONS) {
      const storage = createStorage(definition);
      expect(storage.capacity).toBe(DEFAULT_STORAGE_CAPACITY);
      expect(storage.entries).toEqual([]);
      expect(getUsedCapacity(storage)).toBe(0);
      expect(CONTENT_REGISTRY.has(definition.id)).toBe(false);
    }
  });

  it('accepte les objets de la catégorie du contenant', () => {
    for (const definition of STORAGE_DEFINITIONS) {
      const item: StoredItem = {
        id: `${definition.id}-item`,
        name: 'Objet de test',
        category: definition.category,
        storageSize: 1,
      };
      const storage = addToStorage(createStorage(definition), item);

      expect(getStoredQuantity(storage)).toBe(1);
      expect(getUsedCapacity(storage)).toBe(1);
    }
  });

  it('refuse les autres catégories sans modifier le contenant initial', () => {
    const storage = createStorage(STORAGE_DEFINITIONS[0]);
    const result = addToStorage(storage, weapon);

    expect(getStoredQuantity(storage)).toBe(0);
    expect(getStoredQuantity(result)).toBe(1);
    expect(getUsedCapacity(result)).toBe(2);
    expect(() => addToStorage(storage, armor)).toThrow(/Catégorie refusée/);
  });

  it('respecte la capacité en emplacements', () => {
    const storage = createStorage({ ...STORAGE_DEFINITIONS[0], capacity: 4 });
    const full = addToStorage(storage, weapon, 2);

    expect(getStoredQuantity(full)).toBe(2);
    expect(getUsedCapacity(full)).toBe(4);
    expect(getRemainingCapacity(full)).toBe(0);
    expect(() => addToStorage(full, { ...weapon, id: 'epee-2' })).toThrow(/Capacité maximale/);
  });

  it('ajoute et retire des quantités en libérant la capacité', () => {
    const storage = createStorage(STORAGE_DEFINITIONS[3]);
    const stored = addToStorage(storage, gem, 3);

    expect(getStoredQuantity(stored)).toBe(3);
    expect(getUsedCapacity(stored)).toBe(3);
    expect(getRemainingCapacity(stored)).toBe(7);

    const removed = removeFromStorage(stored, gem.id, 2);
    expect(getStoredQuantity(removed)).toBe(1);
    expect(getUsedCapacity(removed)).toBe(1);
    expect(getRemainingCapacity(removed)).toBe(9);
    expect(removeFromStorage(removed, gem.id).entries).toHaveLength(0);
  });

  it('refuse les quantités et les tailles invalides ainsi que les retraits impossibles', () => {
    const storage = createStorage(STORAGE_DEFINITIONS[3]);
    const stored = addToStorage(storage, gem);

    expect(() => addToStorage(storage, gem, 0)).toThrow(/entier positif/);
    expect(() => addToStorage(storage, { ...gem, storageSize: 0 })).toThrow(/taille de stockage/);
    expect(() => addToStorage(storage, { ...gem, storageSize: 1.5 })).toThrow(/taille de stockage/);
    expect(() => removeFromStorage(stored, gem.id, 2)).toThrow(/Quantité insuffisante/);
    expect(() => removeFromStorage(stored, 'inconnu')).toThrow(/absent/);
  });

  it('attribue une taille explicite aux contenus et les convertit en objets stockables', () => {
    expect(WEAPONS.filter((definition) => definition.slot === 'main_hand').every((definition) => definition.storageSize === 2)).toBe(true);
    expect(WEAPONS.filter((definition) => definition.slot === 'two_hand').every((definition) => definition.storageSize === 3)).toBe(true);
    expect(WEAPONS.filter((definition) => definition.slot === 'ranged').every((definition) => definition.storageSize === 3)).toBe(true);
    expect(getArmor('plastron-cuir').storageSize).toBe(3);
    expect(getArmor('jambieres-cuir').storageSize).toBe(3);
    expect(getArmor('casque-cuir').storageSize).toBe(2);
    expect(getArmor('amulette-cuivre').storageSize).toBe(1);
    expect(GEMS.every((definition) => definition.storageSize === 1)).toBe(true);
    expect(ENCHANTMENTS.every((definition) => definition.storageSize === 1)).toBe(true);

    expect(toStoredItem(getWeapon('main_hand'))).toEqual({
      id: 'lame-rouillee',
      name: 'Lame rouillée',
      category: 'weapon',
      storageSize: 2,
    });
    expect(toStoredItem(GEMS[0]).category).toBe('gem');
    expect(toStoredItem(ENCHANTMENTS[0]).category).toBe('enchantment');
  });

  it('combine les tailles des vraies armes et libère leurs emplacements au retrait', () => {
    const oneHanded = toStoredItem(getWeapon('main_hand'));
    const twoHanded = toStoredItem(getWeapon('two_hand'));
    const storage = createStorage({ ...STORAGE_DEFINITIONS[0], capacity: 7 });
    const withOneHanded = addToStorage(storage, oneHanded, 2);

    expect(getUsedCapacity(withOneHanded)).toBe(4);
    expect(getRemainingCapacity(withOneHanded)).toBe(3);

    const full = addToStorage(withOneHanded, twoHanded);
    expect(getStoredQuantity(full)).toBe(3);
    expect(getUsedCapacity(full)).toBe(7);
    expect(getRemainingCapacity(full)).toBe(0);
    expect(() => addToStorage(full, oneHanded)).toThrow(/Capacité maximale/);

    const removed = removeFromStorage(full, twoHanded.id);
    expect(getUsedCapacity(removed)).toBe(4);
    expect(getRemainingCapacity(removed)).toBe(3);
  });

  it('refuse une armure trop grande et accepte une grosse gemme de deux emplacements', () => {
    const heavyArmor = toStoredItem(getArmor('plastron-cuir'));
    const smallArmorStorage = createStorage({ ...STORAGE_DEFINITIONS[1], capacity: 2 });
    expect(() => addToStorage(smallArmorStorage, heavyArmor)).toThrow(/Capacité maximale/);

    const armorStorage = addToStorage(
      createStorage({ ...STORAGE_DEFINITIONS[1], capacity: 3 }),
      heavyArmor,
    );
    expect(getRemainingCapacity(armorStorage)).toBe(0);

    const bigGem: StoredItem = { ...gem, id: 'grosse-gemme', storageSize: 2 };
    const withStandardGems = addToStorage(
      createStorage({ ...STORAGE_DEFINITIONS[3], capacity: 4 }),
      gem,
      2,
    );
    const full = addToStorage(withStandardGems, bigGem);

    expect(getStoredQuantity(full)).toBe(3);
    expect(getUsedCapacity(full)).toBe(4);
    expect(getRemainingCapacity(full)).toBe(0);
    expect(getUsedCapacity(removeFromStorage(full, bigGem.id))).toBe(2);
  });
});
