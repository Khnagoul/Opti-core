import type { StorageCategory } from '../shared/types';

export { STORAGE_CATEGORIES } from '../shared/types';
export type { StorageCategory } from '../shared/types';

export interface StoredItem {
  readonly id: string;
  readonly name: string;
  readonly category: StorageCategory;
}

export interface StorageEntry {
  readonly item: StoredItem;
  readonly quantity: number;
}

export interface StorageDefinition {
  readonly id: string;
  readonly name: string;
  readonly category: StorageCategory;
  readonly capacity: number;
}

export interface Storage extends StorageDefinition {
  readonly entries: readonly StorageEntry[];
}

function assertPositiveQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('La quantité doit être un entier positif');
  }
}

export function createStorage(definition: StorageDefinition): Storage {
  if (!Number.isInteger(definition.capacity) || definition.capacity < 0) {
    throw new Error('Capacité de contenant invalide');
  }

  return { ...definition, entries: [] };
}

export function getStoredQuantity(storage: Storage): number {
  return storage.entries.reduce((total, entry) => total + entry.quantity, 0);
}

export function getRemainingCapacity(storage: Storage): number {
  return storage.capacity - getStoredQuantity(storage);
}

export function addToStorage(storage: Storage, item: StoredItem, quantity = 1): Storage {
  assertPositiveQuantity(quantity);

  if (item.category !== storage.category) {
    throw new Error(`Catégorie refusée : ${item.category}`);
  }

  if (getRemainingCapacity(storage) < quantity) {
    throw new Error('Capacité maximale atteinte');
  }

  const existing = storage.entries.find((entry) => entry.item.id === item.id);
  if (existing) {
    return {
      ...storage,
      entries: storage.entries.map((entry) =>
        entry.item.id === item.id
          ? { ...entry, quantity: entry.quantity + quantity }
          : entry,
      ),
    };
  }

  return {
    ...storage,
    entries: [...storage.entries, { item, quantity }],
  };
}

export function removeFromStorage(storage: Storage, itemId: string, quantity = 1): Storage {
  assertPositiveQuantity(quantity);

  const existing = storage.entries.find((entry) => entry.item.id === itemId);
  if (!existing) {
    throw new Error('Objet absent du contenant');
  }

  if (existing.quantity < quantity) {
    throw new Error('Quantité insuffisante pour cet objet');
  }

  return {
    ...storage,
    entries: existing.quantity === quantity
      ? storage.entries.filter((entry) => entry.item.id !== itemId)
      : storage.entries.map((entry) =>
          entry.item.id === itemId
            ? { ...entry, quantity: entry.quantity - quantity }
            : entry,
        ),
  };
}
