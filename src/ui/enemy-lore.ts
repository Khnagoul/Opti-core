export interface EnemyLore {
  readonly name: string;
  readonly quote: string;
  readonly lore: string;
}

const LORE_BY_ROLE: Readonly<Record<string, EnemyLore>> = {
  'combat-1': {
    name: 'Slime Grippo',
    quote: 'Je m’appelle Grippo… et je suis déjà en retard pour ma propre mort !',
    lore: 'Les slimes des premières galeries gardent les miettes des anciens explorateurs. Grippo prétend que ce sont des provisions.',
  },
  'combat-2': {
    name: 'Squelette Comptable',
    quote: 'Vos PV sont une erreur de calcul que je vais corriger !',
    lore: 'Les squelettes comptent les dettes des runners. Leur encre invisible apparaît seulement sur les pages de défaite.',
  },
  'combat-3': {
    name: 'Gargouille du Pont',
    quote: 'Je garde ce pont depuis 300 ans… personne ne m’a jamais apporté de café.',
    lore: 'Derrière le pont se trouve la première porte du Core. Les gargouilles ont été créées pour empêcher qu’elle ne s’ouvre trop vite.',
  },
  boss: {
    name: 'L’Auditeur',
    quote: 'JE VEUX VOIR VOS GEMMES… ET VOS REÇUS !',
    lore: 'L’Auditeur ne cherche pas votre or : il cherche la preuve que votre build est réellement optimisé.',
  },
};

const EXACT_LORE: Readonly<Record<string, EnemyLore>> = {
  'etage-1-combat-1': LORE_BY_ROLE['combat-1'],
  'etage-1-combat-2': LORE_BY_ROLE['combat-2'],
  'etage-1-combat-3': LORE_BY_ROLE['combat-3'],
  'etage-1-boss': LORE_BY_ROLE.boss,
};

export function getEnemyLore(enemyId: string, fallbackName: string): EnemyLore {
  const exact = EXACT_LORE[enemyId];
  if (exact) {
    return exact;
  }

  const role = /^etage-\d+-(combat-[1-3]|boss)$/.exec(enemyId)?.[1];
  if (role) {
    return LORE_BY_ROLE[role];
  }

  return {
    name: fallbackName.trim() || 'Adversaire inconnu',
    quote: 'Une page de plus… et toujours pas de reçu pour cette rencontre !',
    lore: 'Cet adversaire n’a pas encore de fiche dans le carnet. Son histoire reste à découvrir dans les prochains étages.',
  };
}
