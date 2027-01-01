import type { InventoryEntry } from '../domain/inventory/inventory';

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderInventoryPanel(entries: readonly InventoryEntry[]): string {
  if (entries.length === 0) {
    return '<p class="inventory-empty">Inventaire vide.</p>';
  }

  const sections = entries.map(({ storage, usedCapacity, remainingCapacity }) => {
    const items = storage.entries.length === 0
      ? '<li class="inventory-item inventory-item-empty">— vide —</li>'
      : storage.entries
          .map(
            (entry) => `<li class="inventory-item">
  <button type="button" class="inventory-remove" data-item-id="${escapeHtml(entry.item.id)}" title="Retirer 1 unité">−</button>
  <span class="inventory-item-name">${escapeHtml(entry.item.name)}</span>
  <span class="inventory-item-quantity">×${entry.quantity}</span>
</li>`,
          )
          .join('');

    return `<section class="inventory-storage" data-storage-id="${escapeHtml(storage.id)}">
  <h3>${escapeHtml(storage.name)} <span class="inventory-capacity">${usedCapacity}/${storage.capacity}</span></h3>
  <ul class="inventory-items">${items}</ul>
  <p class="inventory-remaining">${remainingCapacity} emplacement(s) restant(s)</p>
</section>`;
  });

  return sections.join('');
}
