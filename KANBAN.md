# Kanban — Opti Core

Le suivi des tâches repose sur les **issues GitHub** et les **labels `status/*`**, qui jouent le rôle des colonnes du Kanban.

## Comment ça marche

| Colonne | Label | Signification |
|---------|-------|---------------|
| ⚪ Backlog | `status/backlog` | Idées et fonctionnalités à trier/prioriser |
| 🔵 À faire | `status/todo` | Priorisé, prêt à être pris en travail |
| 🟡 En cours | `status/in-progress` | Travail en cours |
| 🟠 Review | `status/review` | Terminé côté dev, en test/validation |
| 🟢 Terminé | `status/done` | Validé (en plus : fermer l'issue) |

**Pour voir une colonne** : page [Issues](https://github.com/Khnagoul/Opti-core/issues) → filtrer par label, ex. `label:status/todo`.

**Pour déplacer une tâche** : remplacer le label `status/*` de l'issue. **Pour la terminer** : mettre `status/done` et fermer l'issue.

Labels de type en complément : `feature`, `ui`, `tech`, `bug`, `equilibrage`.

## 📋 Backlog (`status/backlog`)

- [ ] [#7 — Premier set de gemmes (force/défense)](https://github.com/Khnagoul/Opti-core/issues/7)
- [ ] [#8 — Système d'enchantements basiques](https://github.com/Khnagoul/Opti-core/issues/8)
- [ ] [#9 — Arbre de talents + sorts actifs](https://github.com/Khnagoul/Opti-core/issues/9)
- [ ] [#10 — Récompenses de fin de combat & loot](https://github.com/Khnagoul/Opti-core/issues/10)
- [ ] [#11 — Progression d'étages & difficulté croissante](https://github.com/Khnagoul/Opti-core/issues/11)
- [ ] [#12 — Système de comparaison de stuff](https://github.com/Khnagoul/Opti-core/issues/12)
- [ ] [#14 — Écran de préparation de build avant le run](https://github.com/Khnagoul/Opti-core/issues/14)

## 📝 À faire (`status/todo`)

- [ ] [#3 — Système de base d'inventaire](https://github.com/Khnagoul/Opti-core/issues/3)
- [ ] [#4 — Équation de dégâts simple](https://github.com/Khnagoul/Opti-core/issues/4)
- [ ] [#5 — Interface d'équipement (arme/armure)](https://github.com/Khnagoul/Opti-core/issues/5)
- [ ] [#6 — Boucle de combat automatique](https://github.com/Khnagoul/Opti-core/issues/6)
- [ ] [#13 — Setup tests unitaires (Vitest) sur les calculs](https://github.com/Khnagoul/Opti-core/issues/13)

## 🚧 En cours (`status/in-progress`)

- _(vide)_

## 👀 Review / Test (`status/review`)

- _(vide)_

## ✅ Terminé (`status/done`)

- _(vide)_

---

> Ce fichier est un instantané : **la source de vérité reste les issues GitHub** (labels + état ouvert/fermé). Pensez à le mettre à jour quand les colonnes changent.
