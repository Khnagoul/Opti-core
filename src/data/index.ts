import { createContentRegistry } from '../domain/shared/registry';
import type { ContentDefinition } from '../domain/shared/types';
import { ARMORS } from './armors';
import { ENCHANTMENTS } from './enchantments';
import { GEMS } from './gems';
import { WEAPONS } from './weapons';

export { ARMORS } from './armors';
export { ENCHANTMENTS } from './enchantments';
export { GEMS } from './gems';
export { WEAPONS } from './weapons';
export { DEFAULT_STORAGE_CAPACITY, STORAGE_DEFINITIONS } from './storages';

export const ALL_CONTENT: readonly ContentDefinition[] = [...WEAPONS, ...ARMORS, ...GEMS, ...ENCHANTMENTS];
export const CONTENT_REGISTRY = createContentRegistry(ALL_CONTENT);
