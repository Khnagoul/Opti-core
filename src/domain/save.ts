import { CONTENT_BY_ID } from './content';
import { createMeta } from './engine';
import type { MetaState } from './types';

const STORAGE_KEY = 'opti-core-meta-v1';

function defaultStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function safeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

export function loadMeta(storage: Storage | null = defaultStorage()): MetaState {
  const base = createMeta();
  if (!storage) {
    return base;
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return base;
    }
    const parsed = JSON.parse(raw) as Partial<MetaState>;
    const savedUnlocked = Array.isArray(parsed.unlocked)
      ? parsed.unlocked.filter((id): id is string => typeof id === 'string' && CONTENT_BY_ID.has(id))
      : [];
    return {
      fragments: safeNumber(parsed.fragments),
      bestFloor: safeNumber(parsed.bestFloor),
      runs: safeNumber(parsed.runs),
      victories: safeNumber(parsed.victories),
      unlocked: [...new Set([...base.unlocked, ...savedUnlocked])],
    };
  } catch {
    return base;
  }
}

export function saveMeta(meta: MetaState, storage: Storage | null = defaultStorage()): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(meta));
    return true;
  } catch {
    return false;
  }
}
