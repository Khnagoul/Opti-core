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

## Stockage spécialisé

Le module pur `src/domain/storage.ts` gère quatre contenants définis dans `src/data/storages.ts` : le **Râtelier d’armes** pour les armes, le **Coffre d’armures** pour les armures, la **Bibliothèque de parchemins** pour les enchantements et le **Sac de gemmes** pour les gemmes.

Chaque contenant accepte uniquement sa catégorie et possède une capacité initiale de **10 objets**, modifiable dans les définitions. Les fonctions d’ajout et de retrait gèrent les quantités, calculent la place restante et refusent tout dépassement. L’interface et la persistance entre les étages restent à implémenter dans le suivi de l’issue #3.
