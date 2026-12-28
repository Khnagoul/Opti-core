import type {
  ContentDefinition,
  EnchantDefinition,
  GemDefinition,
  ItemDefinition,
  SpellDefinition,
  TalentDefinition,
} from './types';

export const ITEMS: ItemDefinition[] = [
  {
    id: 'lame-rouillee',
    kind: 'item',
    name: 'Lame rouillée',
    slot: 'arme',
    rarity: 'commun',
    price: 8,
    sockets: 1,
    stats: { attack: 4 },
    description: 'Une lame simple, mais déjà mieux que les poings.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'armure-tissu',
    kind: 'item',
    name: 'Armure de tissu',
    slot: 'armure',
    rarity: 'commun',
    price: 8,
    sockets: 1,
    stats: { defense: 2, maxHp: 10 },
    description: 'Léger protection tissée de fibres prismatiques.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'focus-fissure',
    kind: 'item',
    name: 'Focus fissuré',
    slot: 'focus',
    rarity: 'commun',
    price: 8,
    sockets: 1,
    stats: { power: 0.05 },
    description: 'Canalise une partie de l’énergie du Core.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'lame-onde',
    kind: 'item',
    name: 'Lame d’onde',
    slot: 'arme',
    rarity: 'rare',
    price: 18,
    sockets: 2,
    stats: { attack: 8, crit: 0.05 },
    description: 'Ses vibrations augmentent la précision des frappes.',
    unlockCost: 2,
    minFloor: 1,
  },
  {
    id: 'egide-prisme',
    kind: 'item',
    name: 'Égide prisme',
    slot: 'armure',
    rarity: 'rare',
    price: 22,
    sockets: 2,
    stats: { defense: 5, maxHp: 20 },
    description: 'Dévie les impacts vers ses facultés cristalines.',
    unlockCost: 3,
    minFloor: 2,
  },
  {
    id: 'armure-bastion',
    kind: 'item',
    name: 'Armure bastion',
    slot: 'armure',
    rarity: 'epique',
    price: 26,
    sockets: 1,
    stats: { defense: 8, maxHp: 35 },
    description: 'Privilégie la survie aux combinations les plus fragiles.',
    unlockCost: 3,
    minFloor: 2,
  },
  {
    id: 'orbite-relique',
    kind: 'item',
    name: 'Orbite relique',
    slot: 'focus',
    rarity: 'epique',
    price: 28,
    sockets: 2,
    stats: { power: 0.15, haste: 10 },
    description: 'Accélère le flux de mana et amplifie les sorts.',
    unlockCost: 4,
    minFloor: 3,
  },
  {
    id: 'coutelas-void',
    kind: 'item',
    name: 'Coutelas du vide',
    slot: 'arme',
    rarity: 'epique',
    price: 34,
    sockets: 1,
    stats: { attack: 14, crit: 0.1 },
    description: 'Peu de gemmes, mais une puissance brute redoutable.',
    unlockCost: 5,
    minFloor: 4,
  },
  {
    id: 'coeur-astral',
    kind: 'item',
    name: 'Cœur astral',
    slot: 'focus',
    rarity: 'mythique',
    price: 42,
    sockets: 3,
    stats: { power: 0.25, maxHp: 20 },
    description: 'Trois emplacements pour viser une optimisation parfaite.',
    unlockCost: 7,
    minFloor: 5,
  },
];

export const GEMS: GemDefinition[] = [
  {
    id: 'rubis',
    kind: 'gem',
    name: 'Rubis brut',
    rarity: 'commun',
    price: 7,
    stat: 'attack',
    value: 3,
    description: '+3 attaque.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'jade',
    kind: 'gem',
    name: 'Jade vital',
    rarity: 'commun',
    price: 7,
    stat: 'maxHp',
    value: 12,
    description: '+12 PV maximum.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'topaze',
    kind: 'gem',
    name: 'Topaze nerveuse',
    rarity: 'rare',
    price: 12,
    stat: 'crit',
    value: 0.06,
    description: '+6 % de chance critique.',
    unlockCost: 2,
    minFloor: 2,
  },
  {
    id: 'saphir',
    kind: 'gem',
    name: 'Saphir véloce',
    rarity: 'rare',
    price: 12,
    stat: 'haste',
    value: 8,
    description: '+8 hâte : mana et cooldowns.',
    unlockCost: 2,
    minFloor: 2,
  },
  {
    id: 'opale',
    kind: 'gem',
    name: 'Opale de puissance',
    rarity: 'epique',
    price: 20,
    stat: 'power',
    value: 0.08,
    description: '+8 % de puissance globale.',
    unlockCost: 5,
    minFloor: 4,
  },
];

export const ENCHANTS: EnchantDefinition[] = [
  {
    id: 'thorns',
    kind: 'enchant',
    name: 'Ronce',
    rarity: 'commun',
    price: 10,
    effect: 'thorns',
    value: 4,
    description: 'Inflige 4 dégâts à chaque attaque subie.',
    unlockCost: 0,
    minFloor: 1,
  },
  {
    id: 'leech',
    kind: 'enchant',
    name: 'Siphon',
    rarity: 'rare',
    price: 15,
    effect: 'leech',
    value: 0.15,
    description: 'Soigne de 15 % des dégâts infligés.',
    unlockCost: 2,
    minFloor: 1,
  },
  {
    id: 'echo',
    kind: 'enchant',
    name: 'Écho',
    rarity: 'epique',
    price: 20,
    effect: 'echo',
    value: 0.25,
    description: '25 % de chance de répéter un sort à 60 %.',
    unlockCost: 4,
    minFloor: 2,
  },
  {
    id: 'execution',
    kind: 'enchant',
    name: 'Exécution',
    rarity: 'epique',
    price: 22,
    effect: 'execution',
    value: 0.3,
    description: '+30 % de dégâts sous 35 % de PV ennemis.',
    unlockCost: 5,
    minFloor: 3,
  },
  {
    id: 'overcharge',
    kind: 'enchant',
    name: 'Surcharge',
    rarity: 'mythique',
    price: 24,
    effect: 'overcharge',
    value: 0.3,
    description: '+30 % de dégâts des sorts, -10 mana maximum.',
    unlockCost: 6,
    minFloor: 4,
  },
];

export const TALENTS: TalentDefinition[] = [
  {
    id: 'talent-attack',
    kind: 'talent',
    name: 'Lame affûtée',
    maxRank: 3,
    stat: 'attack',
    valuePerRank: 3,
    description: '+3 attaque par rang.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'talent-defense',
    kind: 'talent',
    name: 'Carapace',
    maxRank: 3,
    stat: 'defense',
    valuePerRank: 2,
    description: '+2 défense par rang.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'talent-vitality',
    kind: 'talent',
    name: 'Vitalité',
    maxRank: 3,
    stat: 'maxHp',
    valuePerRank: 12,
    description: '+12 PV maximum par rang.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'talent-crit',
    kind: 'talent',
    name: 'Précision',
    maxRank: 2,
    stat: 'crit',
    valuePerRank: 0.04,
    description: '+4 % de critique par rang.',
    unlockCost: 2,
    minFloor: 0,
  },
  {
    id: 'talent-haste',
    kind: 'talent',
    name: 'Célérité',
    maxRank: 2,
    stat: 'haste',
    valuePerRank: 8,
    description: '+8 hâte par rang.',
    unlockCost: 3,
    minFloor: 0,
  },
  {
    id: 'talent-power',
    kind: 'talent',
    name: 'Résonance',
    maxRank: 2,
    stat: 'power',
    valuePerRank: 0.08,
    description: '+8 % de puissance par rang.',
    unlockCost: 5,
    minFloor: 0,
  },
];

export const SPELLS: SpellDefinition[] = [
  {
    id: 'etincelle',
    kind: 'spell',
    name: 'Étincelle',
    spellKind: 'damage',
    mana: 8,
    cooldown: 0,
    multiplier: 1.35,
    price: 0,
    description: 'Une attaque fiable et peu coûteuse.',
    unlockCost: 0,
    minFloor: 0,
  },
  {
    id: 'soin',
    kind: 'spell',
    name: 'Mending',
    spellKind: 'heal',
    mana: 12,
    cooldown: 2,
    multiplier: 1.1,
    price: 12,
    description: 'Soin automatique sous 70 % des PV.',
    unlockCost: 2,
    minFloor: 1,
  },
  {
    id: 'prisme',
    kind: 'spell',
    name: 'Prisme',
    spellKind: 'shield',
    mana: 10,
    cooldown: 2,
    multiplier: 1,
    price: 14,
    description: 'Crée un bouclier qui absorbe les dégâts.',
    unlockCost: 2,
    minFloor: 1,
  },
  {
    id: 'nova',
    kind: 'spell',
    name: 'Nova',
    spellKind: 'damage',
    mana: 18,
    cooldown: 2,
    multiplier: 2.4,
    price: 20,
    description: 'Un burst puissant à placer dans la rotation.',
    unlockCost: 4,
    minFloor: 2,
  },
  {
    id: 'siphon',
    kind: 'spell',
    name: 'Siphon',
    spellKind: 'drain',
    mana: 14,
    cooldown: 1,
    multiplier: 1.25,
    price: 18,
    description: 'Inflige des dégâts et rend 50 % en PV.',
    unlockCost: 3,
    minFloor: 3,
  },
  {
    id: 'singularite',
    kind: 'spell',
    name: 'Singularité',
    spellKind: 'damage',
    mana: 30,
    cooldown: 4,
    multiplier: 4.2,
    price: 32,
    description: 'Un sort dévastateur, mais très coûteux.',
    unlockCost: 7,
    minFloor: 5,
  },
];

export const ALL_CONTENT: ContentDefinition[] = [...ITEMS, ...GEMS, ...ENCHANTS, ...TALENTS, ...SPELLS];
export const CONTENT_BY_ID = new Map(ALL_CONTENT.map((definition) => [definition.id, definition]));

export function getDefinition(id: string): ContentDefinition {
  const definition = CONTENT_BY_ID.get(id);
  if (!definition) {
    throw new Error(`Contenu inconnu : ${id}`);
  }
  return definition;
}

export function isUnlocked(metaUnlocked: string[], id: string): boolean {
  return metaUnlocked.includes(id) || getDefinition(id).unlockCost === 0;
}

export function getItemDefinition(id: string): ItemDefinition {
  const definition = getDefinition(id);
  if (definition.kind !== 'item') {
    throw new Error(`Objet invalide : ${id}`);
  }
  return definition;
}

export function getGemDefinition(id: string): GemDefinition {
  const definition = getDefinition(id);
  if (definition.kind !== 'gem') {
    throw new Error(`Gemme invalide : ${id}`);
  }
  return definition;
}

export function getEnchantDefinition(id: string): EnchantDefinition {
  const definition = getDefinition(id);
  if (definition.kind !== 'enchant') {
    throw new Error(`Enchantement invalide : ${id}`);
  }
  return definition;
}

export function getTalentDefinition(id: string): TalentDefinition {
  const definition = getDefinition(id);
  if (definition.kind !== 'talent') {
    throw new Error(`Talent invalide : ${id}`);
  }
  return definition;
}

export function getSpellDefinition(id: string): SpellDefinition {
  const definition = getDefinition(id);
  if (definition.kind !== 'spell') {
    throw new Error(`Sort invalide : ${id}`);
  }
  return definition;
}
