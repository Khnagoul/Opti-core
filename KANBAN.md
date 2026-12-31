# Kanban — Opti Core

Le suivi des tâches repose sur les **issues GitHub** et leurs labels `status/*`. Ce fichier est un instantané : **les issues restent la source de vérité pour les statuts**, et `main` pour le code intégré.

## Colonnes

| Colonne | Label | Signification |
|---|---|---|
| ⚪ Backlog | `status/backlog` | Idées et fonctionnalités à trier/prioriser |
| 🔵 À faire | `status/todo` | Priorisé, prêt à être pris en travail |
| 🟡 En cours | `status/in-progress` | Travail en cours |
| 🟠 Review | `status/review` | Terminé côté dev, en test/validation |
| 🟢 Terminé | `status/done` | Validé et fusionné ; fermer l’issue |

Labels de type en complément : `feature`, `ui`, `tech`, `bug`, `equilibrage`.

## Organisation des branches

`main` est la branche stable. Les nouvelles branches partent directement de `main` et leurs PR ciblen `main`, sans empilement.

| Branche | Périmètre | Issues |
|---|---|---|
| `vibe/combat-0d0f92` | Moteur de rencontres fusionné via #22 | #6 |
| `vibe/etages-0d0f92` | Structure des étages fusionnée via #23 | #11 |
| `vibe/runfloor-0d0f92` | Orchestrateur `runFloor` fusionné via #25 | #6, #11 |
| `vibe/inventaire-0d0f92` | Interface et persistance de l’inventaire | #3 |
| `vibe/equipement-0d0f92` | Interface d’équipement et effets en combat | #5, #7, #8 |

Les branches de talents et d’UI générale seront créées lorsque leur travail commencera. Une PR est ouverte uniquement lorsqu’elle contient des commits prêts à être relus et testés.

## 📋 Backlog (`status/backlog`)

- [ ] [#7 — Premier set de gemmes (force/défense)](https://github.com/Khnagoul/Opti-core/issues/7)
- [ ] [#8 — Système d'enchantements basiques](https://github.com/Khnagoul/Opti-core/issues/8)
- [ ] [#9 — Arbre de talents + sorts actifs](https://github.com/Khnagoul/Opti-core/issues/9)
- [ ] [#10 — Récompenses de fin de combat & loot](https://github.com/Khnagoul/Opti-core/issues/10)
- [ ] [#12 — Système de comparaison de stuff](https://github.com/Khnagoul/Opti-core/issues/12)
- [ ] [#14 — Écran de préparation de build avant le run](https://github.com/Khnagoul/Opti-core/issues/14)

## 📝 À faire (`status/todo`)

- [ ] [#3 — Système de base d'inventaire](https://github.com/Khnagoul/Opti-core/issues/3)
- [ ] [#4 — Équation de dégâts simple](https://github.com/Khnagoul/Opti-core/issues/4)
- [ ] [#5 — Interface d'équipement (arme/armure)](https://github.com/Khnagoul/Opti-core/issues/5)
- [ ] [#13 — Setup tests unitaires (Vitest) sur les calculs](https://github.com/Khnagoul/Opti-core/issues/13)

## 🚧 En cours (`status/in-progress`)

- [ ] [#6 — Boucle de combat automatique](https://github.com/Khnagoul/Opti-core/issues/6) — moteur et `runFloor` intégrés dans `main` ; interface et récompenses restantes.
- [ ] [#11 — Progression d'étages & difficulté croissante](https://github.com/Khnagoul/Opti-core/issues/11) — structure, profils variables et `runFloor` intégrés dans `main` ; affichage et record restants.

## 👀 Review / Test (`status/review`)

- _Aucune issue en review pour le moment._

## ✅ Terminé (`status/done`)

- _Aucune issue fermée pour le moment._

## Synchronisation avec le code intégré

- **#3** : le domaine du stockage et `storageSize` sont dans `main` ; l’interface et la persistance restent à faire.
- **#4** : les formules configurables sont intégrées au moteur dans `main` ; leur équilibrage avec de vrais combats reste à faire.
- **#6** : le moteur de rencontres, `runFloor`, les événements et les scénarios calibrés sont intégrés dans `main` avec 94 tests au total ; l’interface, les récompenses et les effets spéciaux restent à faire.
- **#11** : la structure des étages, les profils variables, les stat checks et `runFloor` sont intégrés dans `main` ; l’affichage du journal, les récompenses et le record persistant restent à faire.
- **#7/#8** : les contenus et modifications de base sont dans `main` ; les interfaces et effets en combat restent à faire.
- **#13** : Vitest et les tests existent déjà dans `main` ; le label et le périmètre initial sont à réévaluer.
- **#20** : la structure a été simplifiée autour de `main` ; l’issue peut être fermée après validation de cette organisation.
