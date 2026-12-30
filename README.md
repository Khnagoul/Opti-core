# Opti Core

Prototype de roguelite en cell shading où chaque run est un problème d’optimisation : équipement, gemmes, enchantements, talents et sorts doivent être combinés avec des ressources limitées pour survivre à des étages de difficulté croissante.

## Stack

- TypeScript
- Vite
- Three.js
- Vitest

## Commandes

```bash
npm install
npm run dev
npm test
npm run build
```

## Objectif du prototype

Construire une boucle jouable complète : préparer son build, lancer un combat automatique, obtenir des récompenses selon le résultat, débloquer de nouvelles possibilités et repousser son record d’étage.

## Architecture

Le socle commun est défini dans `src/domain/shared` : types d’équipements, gemmes et enchantements, bonus `flat` ou `percent`, calcul des stats et registre avec identifiants uniques. Le dossier `src/data` contient **20 armes, 20 armures, 20 gemmes et 20 enchantements**, soit 80 définitions uniques.

La PR #16, empilée sur ce socle, portera les modifications d’équipement ; la PR #17 ne conserve que les emplacements d’armure et la PR #18 le stockage. La [structure et la répartition des PR](docs/architecture.md) détaillent ces responsabilités.

## Combat et stats dérivées

Le module pur `src/domain/combat/combat.ts` centralise les formules avec des coefficients remplaçables dans `DEFAULT_COMBAT_COEFFICIENTS` :

- mêlée : `baseDamage + Force × 0,5` ; distance : `baseDamage + Agilité × 0,5` ; magie : `baseDamage + Intelligence × 0,5` ;
- bonus génériques `damage_bonus` et bonus du type (`melee_damage`, `ranged_damage` ou `spell_power`) en valeur plate et en pourcentage ;
- critique : 5 % de base, +0,5 % par Agilité et +0,1 % par point de `critical_strike_rating` ; multiplicateur de ×1,5, +1 % par Force ;
- PV : `min(10 000, 100 + Endurance effective × 20)` ;
- Esprit : +0,5 régénération par point, +1 % de soins et +1 % de bouclier par point, en plus de `mana_per_5_seconds` ;
- mitigation : `défense / (défense + K)`, avec `K = 100` et pénétration soustraite avant le calcul.

`calculateDamage` expose les dégâts bruts, la critique moyenne et les dégâts moyens par round en tenant compte des attaques accordées par la Hâte. `applyMitigation`, `calculateMaxHealth` et `calculateSpiritBonuses` sont des fonctions pures séparées. **Aucune progression naturelle n’est appliquée** : seuls les équipements et leurs optimisations modifient ces valeurs.

Les 20 armes possèdent maintenant `baseDamage` et `damageType`. Les armures portent de l’armure et de l’Endurance, et les bonus des 80 contenus ont été migrés : `attack_power` est conservé uniquement comme ID legacy et n’est plus utilisé.

## Hâte et attaques par round

La stat `haste_rating` utilise une Hâte effective calculée avec `score plat × (1 + bonus %)`. Dans le combat au tour par tour, chaque palier franchi accorde une attaque supplémentaire par round :

| Hâte effective | Attaques bonus | Total avec une attaque de base |
|---:|---:|---:|
| 0 à <20 | +0 | 1 |
| 20 à <50 | +1 | 2 |
| 50 à <100 | +2 | 3 |
| 100 à <200 | +3 | 4 |
| 200 ou plus | +4 | 5 |

Le bonus est plafonné à **+4 attaques** à partir de 200. `getHasteAttackProfile` expose la Hâte effective, les attaques de base, bonus et totales, ainsi que le prochain palier pour l’interface.
