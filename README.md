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

La PR #16, empilée sur ce socle, porte les modifications d’équipement ; la PR #17 ajoute des labels optionnels alignés sur ses slots et la PR #18 aligne le stockage sur ses types partagés. La [structure et la répartition des PR](docs/architecture.md) détaillent ces responsabilités.

## Stockage spécialisé

Le module pur `src/domain/storage/storage.ts` réutilise `StorageCategory` et `STORAGE_CATEGORIES` depuis `src/domain/shared/types`. Les quatre contenants sont définis dans `src/data/storages.ts` et exportés par `src/data/index.ts`, sans entrer dans `ALL_CONTENT` ni `CONTENT_REGISTRY` : le **Râtelier d’armes**, le **Coffre d’armures**, la **Bibliothèque de parchemins** et le **Sac de gemmes**.

Chaque contenant accepte uniquement sa catégorie et possède une capacité initiale de **10 emplacements**, modifiable dans les définitions. Chaque contenu possède une `storageSize` entière positive : les armes à une main occupent 2 emplacements, les armes à deux mains et à distance 3, les plastrons et jambières 3, les casques et épaulières 2, les autres armures 1, et les gemmes comme les enchantements 1 par défaut. `toStoredItem` convertit ces définitions en objets stockables.

L’ajout consomme **taille × quantité** emplacements et le retrait les libère. Les fonctions refusent tout dépassement et toute taille invalide. Une gemme exceptionnelle peut ainsi occuper 2 emplacements, sans qu’aucune ne soit encore ajoutée aux contenus de base. L’interface et la persistance entre les étages restent à implémenter dans le suivi de l’issue #3.
