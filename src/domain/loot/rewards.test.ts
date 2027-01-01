import { describe, expect, it } from 'vitest';
import { findInventoryItem } from '../inventory/inventory';
import { createInventory } from '../inventory/inventory';
import {
  createArmorStarterOffer,
  createCombatRewardOffer,
  createFloorRewardOffers,
  createGemEnchantStarterOffer,
  createStarterOffers,
  createWeaponStarterOffer,
  pickReward,
} from './rewards';

const fixedRandom = () => 0.5;

describe('rewards', () => {
  it('propose les 3 armes de départ fixes : bâton, épée, arc', () => {
    const offer = createWeaponStarterOffer();

    expect(offer.choices.map((choice) => choice.id)).toEqual([
      'baton-ancien',
      'lame-rouillee',
      'arc-court',
    ]);
  });

  it('propose 3 armures de départ : cuir, gardien (maille), toile (tissu)', () => {
    const offer = createArmorStarterOffer();

    expect(offer.choices.map((choice) => choice.id)).toEqual([
      'plastron-cuir',
      'epaulieres-gardien',
      'epaulieres-toile',
    ]);
  });

  it('propose 2 gemmes + 1 enchantement aléatoires au départ', () => {
    const offer = createGemEnchantStarterOffer(fixedRandom);

    expect(offer.choices).toHaveLength(3);
    expect(offer.choices.filter((choice) => choice.kind === 'gem')).toHaveLength(2);
    expect(offer.choices.filter((choice) => choice.kind === 'enchantment')).toHaveLength(1);
  });

  it('propose 3 récompenses aléatoires distinctes par combat', () => {
    const offer = createCombatRewardOffer(1, fixedRandom);
    const ids = offer.choices.map((choice) => choice.id);

    expect(offer.choices).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);
  });

  it('crée une offre par combat de l’étage', () => {
    const offers = createFloorRewardOffers(3, fixedRandom);

    expect(offers).toHaveLength(3);
    expect(offers.map((offer) => offer.id)).toEqual([
      'recompense-combat-1',
      'recompense-combat-2',
      'recompense-combat-3',
    ]);
  });

  it('crée les 3 offres de début de run dans l’ordre', () => {
    const offers = createStarterOffers(fixedRandom);

    expect(offers.map((offer) => offer.id)).toEqual([
      'starter-arme',
      'starter-armure',
      'starter-gemmes-enchantement',
    ]);
  });

  it('ajoute la récompense choisie à l’inventaire', () => {
    const offer = createWeaponStarterOffer();
    const inventory = pickReward(createInventory(), offer, 0);

    expect(findInventoryItem(inventory, 'baton-ancien')).toBeDefined();
  });

  it('refuse un choix hors limites', () => {
    const offer = createWeaponStarterOffer();

    expect(() => pickReward(createInventory(), offer, 3)).toThrow('invalide');
    expect(() => pickReward(createInventory(), offer, -1)).toThrow('invalide');
  });
});
