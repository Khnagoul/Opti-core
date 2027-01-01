import { describe, expect, it } from 'vitest';
import { createWeaponStarterOffer, createFloorRewardOffers } from '../domain/loot/rewards';
import { renderRewardOffer, renderRewardPanel } from './rewards';

describe('renderRewardOffer', () => {
  it('affiche les 3 choix avec boutons actionnables', () => {
    const offer = createWeaponStarterOffer();
    const html = renderRewardOffer(offer, 'starter');

    expect(html).toContain(offer.title);
    expect(html.match(/class="reward-choice reward-/g)).toHaveLength(3);
    expect(html).toContain('data-context="starter"');
    expect(html).toContain('data-offer="starter-arme"');
    expect(html).toContain('data-choice="0"');
    expect(html).toContain('Bâton ancien');
    expect(html).toContain('Arc court');
  });

  it('rend un panneau avec une offre par combat', () => {
    const offers = createFloorRewardOffers(3, () => 0.5);
    const html = renderRewardPanel('Récompenses de l’étage 1', offers, 'floor-1');

    expect(html).toContain('Récompenses de l’étage 1');
    expect(html.match(/class="reward-offer"/g)).toHaveLength(3);
    expect(html).toContain('data-context="floor-1"');
  });

  it('échappe le HTML', () => {
    const offer = {
      ...createWeaponStarterOffer(),
      title: '<script>alert(1)</script>',
    };
    const html = renderRewardOffer(offer, 'x');

    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
