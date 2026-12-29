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

## Premier set de gemmes

Le module pur `src/domain/gemming.ts` permet de créer des armes et armures avec un nombre variable de sockets, de sertir ou retirer une gemme et de calculer les stats résultantes. Le stock de gemmes est limité : le sertissage le décrémente et le retrait le restaure.

Le set initial dans `src/data/baseSet.ts` contient 12 gemmes couvrant les 23 stats de `src/domain/stats.ts`, ainsi que quatre objets avec 0 à 3 sockets. Les bonus de ce premier set sont des points plats ; `all_stats` augmente les cinq caractéristiques principales, et les effets en pourcentage seront traités avec les calculs avancés. L’interface graphique et l’inventaire général restent des modules séparés.
