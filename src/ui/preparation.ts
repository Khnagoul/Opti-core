import { getInventoryEntries, type Inventory } from '../domain/inventory/inventory';
import {
  getAvailableEnchantments,
  getAvailableGems,
  type Loadout,
} from '../domain/equipment/loadout';
import type { StatValues } from '../domain/shared/stats';
import type { StatId } from '../domain/shared/types';

export interface PreparationView {
  readonly loadout: Loadout;
  readonly inventory: Inventory;
  readonly playerName: string;
  readonly level: number;
  readonly xp: number;
  readonly xpPerLevel: number;
  readonly maxHp: number;
  readonly stats: StatValues;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderStatLine(label: string, value: number | undefined): string {
  if (value === undefined) {
    return '';
  }
  return `<li><span>${label}</span><strong>${Number.isInteger(value) ? value : value.toFixed(1)}</strong></li>`;
}

function renderCharacter(view: PreparationView): string {
  const flat = (stat: StatId) => view.stats[stat]?.flat ?? 0;
  const stats = [
    renderStatLine('PV max', view.maxHp),
    renderStatLine('Armure', flat('armor')),
    renderStatLine('Force', flat('strength')),
    renderStatLine('Endurance', flat('stamina')),
    renderStatLine('Bonus dégâts', flat('damage_bonus')),
    renderStatLine('Critique', flat('critical_strike_rating')),
    renderStatLine('Hâte', flat('haste_rating')),
  ].join('');

  return `<section class="prep-character" aria-label="Personnage">
  <h2>${escapeHtml(view.playerName)}</h2>
  <p class="prep-level">Niveau ${view.level} · EXP ${view.xp}/${view.xpPerLevel}</p>
  <ul class="prep-stats">${stats}</ul>
</section>`;
}

function gemOptionButton(slotKey: string, socketIndex: number, gemId: string, gemName: string): string {
  return `<button type="button" class="chip chip-small" data-action="socket" data-slot="${escapeHtml(slotKey)}" data-socket="${socketIndex}" data-gem="${escapeHtml(gemId)}">${escapeHtml(gemName)}</button>`;
}

function enchantOptionButton(slotKey: string, enchantmentId: string, enchantmentName: string): string {
  return `<button type="button" class="chip chip-small" data-action="enchant" data-slot="${escapeHtml(slotKey)}" data-enchantment="${escapeHtml(enchantmentId)}">${escapeHtml(enchantmentName)}</button>`;
}

function renderEquipment(view: PreparationView): string {
  const availableGems = getAvailableGems(view.inventory);

  const slots = view.loadout.slots
    .map((slot) => {
      const instance = slot.instance;
      if (!instance) {
        return `<section class="prep-slot" data-slot="${escapeHtml(slot.key)}">
  <h3>${escapeHtml(slot.label)}</h3>
  <p class="equip-empty">— aucun équipement —</p>
</section>`;
      }

      const category = instance.definition.category;
      const availableEnchantments = getAvailableEnchantments(view.inventory, category);

      const sockets = instance.gems
        .map((gem, index) => {
          if (gem) {
            return `<li class="socket socket-filled">
  <span>${escapeHtml(gem.name)}</span>
  <button type="button" class="chip chip-small" data-action="unsocket" data-slot="${escapeHtml(slot.key)}" data-socket="${index}" title="Retirer la gemme">−</button>
</li>`;
          }
          const options = availableGems
            .map((available) => gemOptionButton(slot.key, index, available.id, available.name))
            .join('');
          return `<li class="socket socket-empty">
  <span>Socket ${index + 1} — ${options || '<em>aucune gemme</em>'}</span>
</li>`;
        })
        .join('');

      const enchantment = instance.enchantment
        ? `<span class="enchant-filled">${escapeHtml(instance.enchantment.name)}</span>
  <button type="button" class="chip chip-small" data-action="unenchant" data-slot="${escapeHtml(slot.key)}" title="Retirer l’enchantement">−</button>`
        : `<span class="enchant-empty">Enchantement : ${availableEnchantments
            .map((available) => enchantOptionButton(slot.key, available.id, available.name))
            .join(' ') || '<em>aucun disponible</em>'}</span>`;

      return `<section class="prep-slot" data-slot="${escapeHtml(slot.key)}">
  <h3>${escapeHtml(slot.label)}</h3>
  <p class="equip-name equip-${instance.definition.rarity}">${escapeHtml(instance.definition.name)}</p>
  <ul class="sockets">${sockets}</ul>
  <div class="enchant-row">${enchantment}</div>
</section>`;
    })
    .join('');

  return `<section class="prep-equipment" aria-label="Équipement">
  <h2>Équipement</h2>
  <div class="prep-slots">${slots}</div>
</section>`;
}

function renderInventories(view: PreparationView): string {
  const sections = getInventoryEntries(view.inventory)
    .map(({ storage, usedCapacity }) => {
      const items = storage.entries
        .map(
          (entry) => `<li><span>${escapeHtml(entry.item.name)}</span><span class="inventory-item-quantity">×${entry.quantity}</span></li>`,
        )
        .join('');
      return `<section class="inventory-storage" data-storage-id="${escapeHtml(storage.id)}">
  <h3>${escapeHtml(storage.name)} <span class="inventory-capacity">${usedCapacity}/${storage.capacity}</span></h3>
  <ul class="inventory-items">${items || '<li class="inventory-item-empty">— vide —</li>'}</ul>
</section>`;
    })
    .join('');

  return `<section class="prep-inventories" aria-label="Inventaires">
  <h2>Inventaires</h2>
  <div class="inventory">${sections}</div>
</section>`;
}

export function renderPreparationPanel(view: PreparationView): string {
  return `<div class="prep-grid">
  ${renderCharacter(view)}
  ${renderEquipment(view)}
</div>
${renderInventories(view)}`;
}
