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

La PR #16, empilée sur ce socle, porte les modifications d’équipement ; la PR #17 ne conserve que les emplacements d’armure et la PR #18 le stockage. La [structure et la répartition des PR](docs/architecture.md) détaillent ces responsabilités.

## Modifications d’équipement

Le module pur `src/domain/equipment/modifications.ts` réutilise les `EquipmentInstance` et les contenus de `src/data`. Il permet de sertir ou retirer des gemmes sur les armes et armures, d’appliquer ou retirer un enchantement compatible et de gérer des stocks limités. Chaque opération retourne une nouvelle instance sans muter la précédente.

Le calcul des bonus reste centralisé dans `src/domain/shared/equipment.ts`, y compris `all_stats` et les unités `flat` ou `percent`. Les effets spéciaux restent des définitions de contenu et ne sont pas encore appliqués au combat. L’interface graphique et l’inventaire général restent des modules séparés.
