import type { ContentDefinition, Rarity, Slot, StatKey, Stats } from '../domain/types';

export const SLOT_LABELS: Record<Slot, string> = {
  arme: 'Arme',
  armure: 'Armure',
  focus: 'Focus',
};

export const RARITY_LABELS: Record<Rarity, string> = {
  commun: 'Commun',
  rare: 'Rare',
  epique: 'Épique',
  mythique: 'Mythique',
};

export const STAT_LABELS: Record<StatKey, string> = {
  attack: 'Attaque',
  defense: 'Défense',
  maxHp: 'PV max',
  crit: 'Critique',
  haste: 'Hâte',
  power: 'Puissance',
};

export function rarityOf(definition: ContentDefinition): Rarity {
  return 'rarity' in definition ? definition.rarity : 'commun';
}

export function formatStat(key: StatKey, value: number): string {
  if (key === 'crit' || key === 'power') {
    return `+${Math.round(value * 100)} % ${STAT_LABELS[key]}`;
  }
  return `+${value} ${STAT_LABELS[key]}`;
}

export function statChips(stats: Partial<Stats>): string {
  const entries = Object.entries(stats) as [StatKey, number][];
  return entries.map(([key, value]) => `<span class="stat-chip">${formatStat(key, value)}</span>`).join('');
}

export function contentDetails(definition: ContentDefinition): string {
  let details = '';
  if (definition.kind === 'item') {
    details = `<div class="stat-chips">${statChips(definition.stats)}</div><div class="content-meta">${SLOT_LABELS[definition.slot]} · ${definition.sockets} socket${definition.sockets > 1 ? 's' : ''}</div>`;
  } else if (definition.kind === 'gem') {
    details = `<div class="stat-chips">${statChips({ [definition.stat]: definition.value })}</div>`;
  } else if (definition.kind === 'spell') {
    details = `<div class="content-meta">${definition.mana} mana · CD ${definition.cooldown} · puissance ×${definition.multiplier}</div>`;
  } else if (definition.kind === 'talent') {
    details = `<div class="content-meta">Rang maximum ${definition.maxRank}</div>`;
  }
  return `${details}<p class="content-description">${definition.description}</p>`;
}
