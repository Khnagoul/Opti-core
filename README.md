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

Le socle commun des contenus est défini dans `src/domain/shared` : types d’équipements, gemmes et enchantements, bonus `flat` ou `percent`, et registre avec identifiants uniques. La [structure cible et le plan de migration des PR](docs/architecture.md) précisent comment créer ensuite les sets par domaine sans multiplier les modèles incompatibles.
