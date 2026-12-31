# Tech Tree — Opti Core

Arbre des dépendances techniques et fonctionnelles du prototype. Les issues décrivent les fonctionnalités ; les branches et les PR portent leur implémentation.

**État actuel :** le socle, les formules de combat, les modifications d’équipement, le stockage et les labels d’armure sont intégrés dans `main`. Une fonctionnalité intégrée n’est pas nécessairement terminée : son interface, ses effets ou sa boucle complète peuvent rester à construire.

## Socle intégré dans `main`

```mermaid
flowchart TB
    M["main<br/>socle stable et testé"]
    C["Combat<br/>formules et Hâte — #19"]
    E["Équipement<br/>gemmes et enchantements — #16"]
    S["Stockage<br/>contenants et storageSize — #18"]
    A["Labels d’armure — #17"]
    D["80 contenus rééquilibrés — #19"]

    M --> C
    M --> E
    M --> S
    M --> A
    M --> D

    classDef integrated fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    class M,C,E,S,A,D integrated
```

- **#19** : types partagés, registre, contenus, formules configurables et paliers de Hâte.
- **#16** : sertissage, retrait des gemmes, application/retrait des enchantements et stocks limités.
- **#18** : contenants spécialisés et capacité calculée avec `storageSize × quantité`.
- **#17** : labels français optionnels des dix emplacements d’armure.

## Arbre fonctionnel et travail restant

| Domaine | Déjà intégré dans `main` | Travail restant | Suivi |
|---|---|---|---|
| Dégâts et stats | Formules pures, critiques, mitigation, PV et Esprit | Équilibrage avec de vrais combats ; intégration sur la branche de #6 | #4 |
| Combat | Formules et attaques de Hâte dans `main` | Moteur de rencontres à nombre variable et journal implémentés sur branche ; interface, récompenses et effets spéciaux restants | #6 — branche `vibe/combat-0d0f92` |
| Inventaire | Contenants, ajout/retrait et capacité en emplacements | Interface et persistance entre les étages | #3 — branche `vibe/inventaire-0d0f92` |
| Équipement | Instances, gemmes et enchantements | Interface d’équipement et effets spéciaux en combat | #5, #7, #8 — branche `vibe/equipement-0d0f92` |
| Comparaison | Stats et calculs de base | Comparateur de builds et bonus d’ensemble | #12 |
| Talents et sorts | Emplacements de contenu à définir | Arbre de talents, sorts actifs et synergies | #9 |
| Progression | Structure 3 combats + boss et stat check intégrés dans `main` | Profils à nombre variable implémentés sur branche ; intégration moteur, loot et record persistant | #10, #11 |
| Interface | Modules métier séparés de l’UI | Écran de préparation du build | #14 |
| Tests | Vitest et 68 tests dans `main` | 86 tests sur la branche de #6 ; étendre la couverture et réévaluer le périmètre initial | #13 |

### Idées futures sans issue dédiée

- Gemmes combinables, rares/légendaires et synthèse.
- Enchantements élémentaires, uniques et arbre dédié.
- Respec/réspécialisation.
- Monnaie, économie et records de méta-progression.

## Organisation des branches

```mermaid
flowchart LR
    M["main<br/>branche stable"]
    C["vibe/combat-0d0f92<br/>rounds — #6"]
    F["vibe/etages-0d0f92<br/>étages et boss — #11"]
    I["vibe/inventaire-0d0f92<br/>UI et persistance — #3"]
    E["vibe/equipement-0d0f92<br/>UI et effets — #5/#7/#8"]

    M --> C
    M --> F
    M --> I
    M --> E
    C --> M
    F --> M
    I --> M
    E --> M

    classDef stable fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    classDef todo fill:#0e8a16,stroke:#333,stroke-width:2px,color:#fff
    class M stable
    class C,F,I,E todo
```

- Chaque branche part directement de `main` et sa PR cible `main`.
- **Aucune branche empilée** : une fonctionnalité ne dépend pas de la branche d’une autre fonctionnalité.
- Les branches de talents et d’UI générale seront créées lorsque leur travail commencera.
- Les issues GitHub restent la source de vérité pour les statuts ; `main` est la source de vérité pour le code intégré.

## Ordre de construction recommandé

1. **#6 — valider le moteur de rencontres configurables** et son journal, puis ajouter son interface.
2. **#11 — brancher les étages à nombre variable de combats** au moteur de #6.
3. **#3 et #5** — inventaire persistant et interface d’équipement, une branche à la fois.
4. **#10 → #14** — récompenses puis écran de build ; record persistant dans #11.
5. **#7/#8 → #9 → #12** — finaliser les effets, talents et comparaison.
6. **#13** en continu — étendre les tests et réévaluer son label initial maintenant que Vitest existe.

## Lecture des statuts

- **Bleu** : intégré dans `main`.
- **Vert** : travail priorisé à venir.
- **Gris** : backlog à prioriser.
- **Saumon pointillé** : idée future sans issue dédiée.

Ce document est un instantané à actualiser lors des prochaines fusions et changements de périmètre.
