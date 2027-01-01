import { describe, expect, it } from 'vitest';
import { ENCHANTMENTS, GEMS, WEAPONS } from '../data';
import { addContentToInventory, createInventory } from '../domain/inventory/inventory';
import { createLoadout } from '../domain/equipment/loadout';
import { createEquipmentInstance } from '../domain/shared/equipment';
import { renderPreparationPanel } from './preparation';

function createView() {
  const weapon = WEAPONS[0];
  const gem = GEMS[0];
  const enchantment = ENCHANTMENTS[0];
  const inventory = addContentToInventory(
    addContentToInventory(createInventory(), gem),
    enchantment,
  );

  return {
    loadout: createLoadout([createEquipmentInstance(weapon)]),
    inventory,
    playerName: 'Joueur',
    level: 1,
    xp: 10,
    xpPerLevel: 30,
    maxHp: 60,
    stats: { armor: { flat: 5, percent: 0 } },
  };
}

describe('renderPreparationPanel', () => {
  it('affiche le personnage, les 13 emplacements et les 4 inventaires', () => {
    const html = renderPreparationPanel(createView());

    expect(html).toContain('Joueur');
    expect(html).toContain('Niveau 1 · EXP 10/30');
    expect(html).toContain('PV max');
    expect(html.match(/class="prep-slot"/g)).toHaveLength(13);
    expect(html).toContain('Main droite');
    expect(html).toContain('Plastron');
    expect(html.match(/class="inventory-storage"/g)).toHaveLength(4);
  });

  it('affiche l’arme équipée, les gemmes et enchantements disponibles en actions', () => {
    const view = createView();
    const html = renderPreparationPanel(view);

    expect(html).toContain(view.loadout.slots[0].instance?.definition.name ?? '');
    expect(html).toContain(`data-action="socket" data-slot="main_hand" data-socket="0" data-gem="${GEMS[0].id}"`);
    expect(html).toContain(`data-action="enchant" data-slot="main_hand" data-enchantment="${ENCHANTMENTS[0].id}"`);
    expect(html).toContain(GEMS[0].name);
    expect(html).toContain('×1');
  });

  it('échappe le HTML', () => {
    const view = { ...createView(), playerName: '<script>alert(1)</script>' };
    const html = renderPreparationPanel(view);

    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
