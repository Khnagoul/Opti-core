import { describe, expect, it } from 'vitest';
import {
  ALL_CONTENT,
  CONTENT_REGISTRY,
  DEFAULT_STORAGE_CAPACITY,
  STORAGE_DEFINITIONS,
} from '../../data';
import { STORAGE_CATEGORIES } from '../shared/types';
import {
  addToStorage,
  createStorage,
  getRemainingCapacity,
  getStoredQuantity,
  removeFromStorage,
  type StoredItem,
} from './storage';

const weapon: StoredItem = { id: 'epee', name: 'Épée', category: 'weapon' };
const armor: StoredItem = { id: 'plastron', name: 'Plastron', category: 'armor' };
const gem: StoredItem = { id: 'ruby', name: 'Rubis', category: 'gem' };

describe('contenants de stockage spécialisés', () => {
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
      expect(CONTENT_REGISTRY.has(definition.id)).toBe(false);
    }
  });

  it('accepte les objets de la catégorie du contenant', () => {
    for (const definition of STORAGE_DEFINITIONS) {
      const item: StoredItem = {
        id: `${definition.id}-item`,
        name: 'Objet de test',
        category: definition.category,
      };
      const storage = addToStorage(createStorage(definition), item);

      expect(getStoredQuantity(storage)).toBe(1);
    }
  });

  it('refuse les autres catégories sans modifier le contenant initial', () => {
    const storage = createStorage(STORAGE_DEFINITIONS[0]);
    const result = addToStorage(storage, weapon);

    expect(getStoredQuantity(storage)).toBe(0);
    expect(getStoredQuantity(result)).toBe(1);
    expect(() => addToStorage(storage, armor)).toThrow(/Catégorie refusée/);
  });

  it('respecte la capacité maximale', () => {
    const storage = createStorage({ ...STORAGE_DEFINITIONS[0], capacity: 2 });
    const full = addToStorage(storage, weapon, 2);

    expect(getRemainingCapacity(full)).toBe(0);
    expect(() => addToStorage(full, { ...weapon, id: 'epee-2' })).toThrow(/Capacité maximale/);
  });

  it('ajoute et retire des quantités en libérant la capacité', () => {
    const storage = createStorage(STORAGE_DEFINITIONS[3]);
    const stored = addToStorage(storage, gem, 3);

    expect(getStoredQuantity(stored)).toBe(3);
    expect(getRemainingCapacity(stored)).toBe(7);

    const removed = removeFromStorage(stored, gem.id, 2);
    expect(getStoredQuantity(removed)).toBe(1);
    expect(getRemainingCapacity(removed)).toBe(9);
    expect(removeFromStorage(removed, gem.id).entries).toHaveLength(0);
  });

  it('refuse les quantités invalides et les retraits impossibles', () => {
    const storage = createStorage(STORAGE_DEFINITIONS[3]);
    const stored = addToStorage(storage, gem);

    expect(() => addToStorage(storage, gem, 0)).toThrow(/entier positif/);
    expect(() => removeFromStorage(stored, gem.id, 2)).toThrow(/Quantité insuffisante/);
    expect(() => removeFromStorage(stored, 'inconnu')).toThrow(/absent/);
  });
});
