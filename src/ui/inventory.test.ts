import { describe, expect, it } from 'vitest';
import { addContentToInventory, createInventory, getInventoryEntries } from '../domain/inventory/inventory';
import { GEMS } from '../data';
import { renderInventoryPanel } from './inventory';

describe('renderInventoryPanel', () => {
  it('affiche un message quand l’inventaire est vide', () => {
    const html = renderInventoryPanel(getInventoryEntries(createInventory()));

    for (const entry of getInventoryEntries(createInventory())) {
      expect(html).toContain('— vide —');
      expect(entry.storage.entries).toHaveLength(0);
    }
    expect(html).toContain('0/');
  });

  it('affiche les objets stockés avec leur quantité et la capacité utilisée', () => {
    const gem = GEMS[0];
    const inventory = addContentToInventory(createInventory(), gem, 2);
    const html = renderInventoryPanel(getInventoryEntries(inventory));

    expect(html).toContain(gem.name);
    expect(html).toContain('×2');
    expect(html).toContain(`data-item-id="${gem.id}"`);
    expect(html).toContain(`${2 * gem.storageSize}/`);
  });

  it('échappe le HTML dans les noms', () => {
    const inventory = createInventory();
    const entries = getInventoryEntries(inventory).map((entry) => ({
      ...entry,
      storage: {
        ...entry.storage,
        name: '<script>alert(1)</script>',
        entries: [
          {
            item: { id: 'x', name: '<b>objet</b>', category: entry.storage.category, storageSize: 1 },
            quantity: 1,
          },
        ],
      },
    }));

    const html = renderInventoryPanel(entries);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('&lt;b&gt;objet&lt;/b&gt;');
  });
});
