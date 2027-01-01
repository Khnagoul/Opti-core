import type { RewardOffer } from '../domain/loot/rewards';

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderRewardOffer(offer: RewardOffer, context: string): string {
  const choices = offer.choices
    .map((choice, index) => {
      const kindLabel: Record<string, string> = {
        equipment: 'Équipement',
        gem: 'Gemme',
        enchantment: 'Enchantement',
      };
      return `<button type="button" class="reward-choice reward-${choice.rarity}" data-context="${escapeHtml(context)}" data-offer="${escapeHtml(offer.id)}" data-choice="${index}">
  <span class="reward-name">${escapeHtml(choice.name)}</span>
  <span class="reward-meta">${kindLabel[choice.kind] ?? choice.kind} · ${choice.rarity}</span>
  <span class="reward-desc">${escapeHtml(choice.description)}</span>
</button>`;
    })
    .join('');

  return `<section class="reward-offer" data-offer-id="${escapeHtml(offer.id)}">
  <h3>${escapeHtml(offer.title)}</h3>
  <div class="reward-choices">${choices}</div>
</section>`;
}

export function renderRewardPanel(
  title: string,
  offers: readonly RewardOffer[],
  context: string,
): string {
  return `<section class="reward-panel" aria-label="Récompenses">
  <h2>${escapeHtml(title)}</h2>
  ${offers.map((offer) => renderRewardOffer(offer, context)).join('')}
</section>`;
}
