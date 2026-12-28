import { describe, expect, it } from 'vitest';
import { createMeta } from './engine';
import { loadMeta, saveMeta } from './save';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  };
}

describe('sauvegarde du Nexus', () => {
  it('conserve les fragments et les déblocages', () => {
    const storage = memoryStorage();
    const meta = createMeta();
    meta.fragments = 4;
    meta.bestFloor = 3;
    meta.unlocked.push('lame-onde');
    expect(saveMeta(meta, storage)).toBe(true);
    const loaded = loadMeta(storage);
    expect(loaded.fragments).toBe(4);
    expect(loaded.bestFloor).toBe(3);
    expect(loaded.unlocked).toContain('lame-onde');
  });

  it('revient à une progression saine si la sauvegarde est invalide', () => {
    const storage = memoryStorage();
    storage.setItem('opti-core-meta-v1', '{invalide');
    expect(loadMeta(storage)).toEqual(createMeta());
  });
});
