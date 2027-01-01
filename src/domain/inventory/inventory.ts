import { STORAGE_DEFINITIONS } from '../../data/storages';
import {
  addToStorage,
  createStorage,
  getRemainingCapacity,
  getUsedCapacity,
  removeFromStorage,
  toStoredItem,
  type Storage,
  type StorageDefinition,
  type StoredItem,
} from '../storage/storage';
import type { ContentDefinition } from '../shared/types';

export interface Inventory {
  readonly storages: readonly Storage[];
}

export interface InventoryEntry {
  readonly storage: Storage;
  readonly usedCapacity: number;
  readonly remainingCapacity: number;
}

export function createInventory(definitions: readonly StorageDefinition[] = STORAGE_DEFINITIONS): Inventory {
  if (definitions.length === 0) {
    throw new Error('Un inventaire doit contenir au moins un contenant');
  }

  const storages = definitions.map((definition) => createStorage(definition));
  const ids = new Set(storages.map((storage) => storage.id));
  if (ids.size !== storages.length) {
    throw new Error('Identifiants de contenants dupliqués dans l’inventaire');
  }

  return { storages };
}

function findStorage(inventory: Inventory, category: Storage['category']): Storage {
  const storage = inventory.storages.find((entry) => entry.category === category);
  if (!storage) {
    throw new Error(`Aucun contenant pour la catégorie : ${category}`);
  }
  return storage;
}

function replaceStorage(inventory: Inventory, storage: Storage): Inventory {
  return {
    storages: inventory.storages.map((entry) => (entry.id === storage.id ? storage : entry)),
  };
}

export function addToInventory(inventory: Inventory, item: StoredItem, quantity = 1): Inventory {
  const storage = findStorage(inventory, item.category);
  return replaceStorage(inventory, addToStorage(storage, item, quantity));
}

export function addContentToInventory(
  inventory: Inventory,
  definition: ContentDefinition,
  quantity = 1,
): Inventory {
  return addToInventory(inventory, toStoredItem(definition), quantity);
}

export function removeFromInventory(inventory: Inventory, itemId: string, quantity = 1): Inventory {
  const storage = inventory.storages.find((entry) =>
    entry.entries.some((storageEntry) => storageEntry.item.id === itemId),
  );
  if (!storage) {
    throw new Error('Objet absent de l’inventaire');
  }
  return replaceStorage(inventory, removeFromStorage(storage, itemId, quantity));
}

export function getInventoryEntries(inventory: Inventory): readonly InventoryEntry[] {
  return inventory.storages.map((storage) => ({
    storage,
    usedCapacity: getUsedCapacity(storage),
    remainingCapacity: getRemainingCapacity(storage),
  }));
}

export function getInventoryUsedCapacity(inventory: Inventory): number {
  return inventory.storages.reduce((total, storage) => total + getUsedCapacity(storage), 0);
}

export function getInventoryCapacity(inventory: Inventory): number {
  return inventory.storages.reduce((total, storage) => total + storage.capacity, 0);
}

export function findInventoryItem(inventory: Inventory, itemId: string): StoredItem | undefined {
  for (const storage of inventory.storages) {
    const entry = storage.entries.find((storageEntry) => storageEntry.item.id === itemId);
    if (entry) {
      return entry.item;
    }
  }
  return undefined;
}
