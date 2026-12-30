import type { StorageDefinition } from '../domain/storage/storage';

export const DEFAULT_STORAGE_CAPACITY = 10;

export const STORAGE_DEFINITIONS: readonly StorageDefinition[] = [
  {
    id: 'ratelier-armes',
    name: 'Râtelier d’armes',
    category: 'weapon',
    capacity: DEFAULT_STORAGE_CAPACITY,
  },
  {
    id: 'coffre-armures',
    name: 'Coffre d’armures',
    category: 'armor',
    capacity: DEFAULT_STORAGE_CAPACITY,
  },
  {
    id: 'bibliotheque-parchemins',
    name: 'Bibliothèque de parchemins',
    category: 'enchantment',
    capacity: DEFAULT_STORAGE_CAPACITY,
  },
  {
    id: 'sac-gemmes',
    name: 'Sac de gemmes',
    category: 'gem',
    capacity: DEFAULT_STORAGE_CAPACITY,
  },
];
